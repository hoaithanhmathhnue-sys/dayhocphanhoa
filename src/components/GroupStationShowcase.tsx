import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Dices,
  Loader2,
  MessageSquareHeart,
  Monitor,
  Pin,
  SearchCheck,
  Sparkles,
  Star,
  Users,
  X,
} from 'lucide-react';
import type {
  AiErrorAndReviewReport,
  AiProvider,
  AiStudentFeedbackSuggestion,
  DifferentiatedLesson,
  GroupLevelCheck,
  GroupStationResult,
  SolutionPost,
  StationTier,
  Student,
} from '../types/education';
import {
  analyzeAnswersAndReviewNeedsAI,
  generatePersonalizedFeedbackAI,
  getFriendlyErrorMessage,
} from '../services/geminiService';
import { compressImage } from '../services/lessonStore';
import { MathRichText } from './MathRichText';
import { createEmptyGroupResult, getDistinctGroupNames, inferAbilityLevel } from '../utils/classroomWorkflow';
import { STATION_META } from '../utils/scoring';

interface GroupStationShowcaseProps {
  lesson: DifferentiatedLesson;
  station: StationTier;
  students: Student[];
  results: Record<string, GroupStationResult>;
  onUpdateResult: (groupName: string, patch: Partial<GroupStationResult>) => void;
  onPinToBoard: (post: SolutionPost) => void;
  onAwardGroupStars?: (groupName: string, stars: number) => void;
  hasApiKey: boolean;
  provider: AiProvider;
  onOpenApiModal: () => void;
  tvMode: boolean;
}

const CHECK_CYCLE: Record<GroupLevelCheck, GroupLevelCheck> = {
  pending: 'correct',
  correct: 'needs-fix',
  'needs-fix': 'pending',
};

const CHECK_META: Record<GroupLevelCheck, { label: string; cls: string }> = {
  pending: { label: '⏳ Chưa chốt', cls: 'border-slate-300 bg-slate-50 text-slate-600' },
  correct: { label: '✓ Đạt', cls: 'border-emerald-400 bg-emerald-100 text-emerald-900' },
  'needs-fix': { label: '✗ Có lỗi', cls: 'border-rose-400 bg-rose-100 text-rose-900' },
};

export const GroupStationShowcase: React.FC<GroupStationShowcaseProps> = ({
  lesson,
  station,
  students,
  results,
  onUpdateResult,
  onPinToBoard,
  onAwardGroupStars,
  hasApiKey,
  provider,
  onOpenApiModal,
  tvMode,
}) => {
  const groupNames = useMemo(() => getDistinctGroupNames(students), [students]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [reviewGroup, setReviewGroup] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState<string | null>(null);
  const [aiReport, setAiReport] = useState<AiErrorAndReviewReport | null>(null);
  const [groupFeedback, setGroupFeedback] = useState<AiStudentFeedbackSuggestion | null>(null);
  const [feedbackBusy, setFeedbackBusy] = useState(false);

  const meta = STATION_META[station];

  const getRes = (groupName: string): GroupStationResult =>
    results[`${station}::${groupName}`] ?? createEmptyGroupResult(groupName, station);

  const membersOf = (groupName: string) =>
    students.filter(
      (s) => s.mixedGroup === groupName || (!s.mixedGroup && s.groupTable === groupName),
    );

  const handleUploadPhoto = async (groupName: string, file?: File) => {
    if (!file) return;
    try {
      const dataUrl = await compressImage(file, 900, 0.82);
      onUpdateResult(groupName, { photoDataUrl: dataUrl });
    } catch (e) {
      setAiErr(e instanceof Error ? e.message : 'Không tải được ảnh phiếu nhóm.');
    }
  };

  const handleRandomPickReview = () => {
    if (groupNames.length === 0) return;
    const chosen = groupNames[Math.floor(Math.random() * groupNames.length)];
    setReviewGroup(chosen);
    setGroupFeedback(null);
  };

  const handleAnalyzeStationGroups = async () => {
    if (!hasApiKey) {
      onOpenApiModal();
      return;
    }
    setAiBusy(true);
    setAiErr(null);
    try {
      const items = groupNames.map((g, idx) => {
        const r = getRes(g);
        const wrongDetails: string[] = [];
        if (r.q1Status === 'needs-fix') wrongDetails.push('Câu 1 (BT SGK): Nhóm còn nhầm lẫn');
        if (r.q2Status === 'needs-fix') wrongDetails.push('Câu 2 (Mở rộng 1): Nhóm còn nhầm lẫn');
        if (r.q3Status === 'needs-fix') wrongDetails.push('Câu 3 (Mở rộng 2): Nhóm còn vướng mắc');
        if (r.errorNote.trim()) wrongDetails.push(`Lỗi GV ghi nhận: ${r.errorNote.trim()}`);
        const doneCount = [r.q1Status, r.q2Status, r.q3Status].filter((x) => x === 'correct').length;
        return {
          code: `Nhom${idx + 1}`,
          realLabel: g,
          station,
          scorePercent: Math.round((doneCount / 3) * 100),
          wrongDetails: wrongDetails.length > 0 ? wrongDetails : ['Nhóm làm đúng hoặc chưa ghi nhận lỗi sai'],
          essaySnippets: r.summaryAnswer.trim() ? [r.summaryAnswer.trim()] : [],
        };
      });

      const report = await analyzeAnswersAndReviewNeedsAI({
        contextTitle: `Kết quả các nhóm tại ${meta.name}`,
        lessonTitle: `${lesson.lessonCode}: ${lesson.title}`,
        items,
      });
      setAiReport(report);
    } catch (e) {
      setAiErr(getFriendlyErrorMessage(e, provider));
    } finally {
      setAiBusy(false);
    }
  };

  const handleFeedbackForReviewGroup = async (groupName: string) => {
    if (!hasApiKey) {
      onOpenApiModal();
      return;
    }
    const r = getRes(groupName);
    setFeedbackBusy(true);
    setAiErr(null);
    try {
      const wrongQuestions: { question: string; chosen: string; correct: string }[] = [];
      const leveled = lesson.stationTasks[station].leveledQuestions ?? [];
      if (r.q1Status === 'needs-fix') {
        wrongQuestions.push({
          question: leveled[0]?.prompt || 'Câu 1 — Bài tập SGK',
          chosen: r.summaryAnswer || r.errorNote || 'Nhóm còn nhầm ở Câu 1',
          correct: leveled[0]?.expectedAnswer || 'Theo đáp án SGK',
        });
      }
      if (r.q2Status === 'needs-fix') {
        wrongQuestions.push({
          question: leveled[1]?.prompt || 'Câu 2 — Mở rộng mức 1',
          chosen: r.summaryAnswer || r.errorNote || 'Nhóm còn nhầm ở Câu 2',
          correct: leveled[1]?.expectedAnswer || 'Theo hướng dẫn mở rộng 1',
        });
      }
      if (r.q3Status === 'needs-fix') {
        wrongQuestions.push({
          question: leveled[2]?.prompt || 'Câu 3 — Mở rộng mức 2',
          chosen: r.summaryAnswer || r.errorNote || 'Nhóm còn vướng ở Câu 3',
          correct: leveled[2]?.expectedAnswer || 'Theo hướng dẫn mở rộng 2',
        });
      }
      const doneCount = [r.q1Status, r.q2Status, r.q3Status].filter((x) => x === 'correct').length;
      const fb = await generatePersonalizedFeedbackAI({
        lessonTitle: `${lesson.lessonCode}: ${lesson.title} (${meta.name})`,
        studentCode: groupName,
        realLabel: groupName,
        station,
        scorePercent: Math.round((doneCount / 3) * 100),
        wrongQuestions,
        essayAnswers: r.summaryAnswer.trim()
          ? [{ prompt: `Bài làm của ${groupName} tại ${meta.name}`, answer: r.summaryAnswer.trim() }]
          : [],
      });
      setGroupFeedback(fb);
    } catch (e) {
      setAiErr(getFriendlyErrorMessage(e, provider));
    } finally {
      setFeedbackBusy(false);
    }
  };

  const handlePinGroupToStep4 = (groupName: string) => {
    const r = getRes(groupName);
    const hasErr = r.q1Status === 'needs-fix' || r.q2Status === 'needs-fix' || r.q3Status === 'needs-fix';
    onPinToBoard({
      id: `grp-post-${Date.now()}`,
      authorName: `${groupName} (${meta.name})`,
      station,
      methodTitle: hasErr
        ? `Tình huống chữa bài của ${groupName} tại ${meta.name}`
        : `Cách giải tiêu biểu của ${groupName} tại ${meta.name}`,
      content:
        r.summaryAnswer.trim() ||
        `Kết quả ${groupName}: Câu 1 (${CHECK_META[r.q1Status].label}) · Câu 2 (${CHECK_META[r.q2Status].label}) · Câu 3 (${CHECK_META[r.q3Status].label}). ${r.errorNote ? `Lưu ý: ${r.errorNote}` : ''}`,
      stars: Math.max(2, r.starsAwarded),
      isMisconception: hasErr,
      teacherComment: groupFeedback?.encouragingFeedback || undefined,
      createdAt: `Chữa bài ${meta.name}`,
    });
  };

  const reviewRes = reviewGroup ? getRes(reviewGroup) : null;

  return (
    <div className="rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 p-4 md:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-200/80 pb-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
            <Users className="h-5 w-5" />
          </span>
          <div>
            <h4 className="text-base font-extrabold text-slate-900">
              Bảng kết quả các nhóm hỗn hợp tại {meta.emoji} {meta.name} ({groupNames.length} nhóm)
            </h4>
            <p className="text-xs text-slate-600">
              Phù hợp lớp chưa đủ máy cho từng HS: ghi nhận nhanh hoặc chụp ảnh phiếu bài làm nhóm → chiếu toàn bộ lên Tivi → chọn 1 nhóm chữa bài trước khi sang trạm tiếp theo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Monitor className="h-4 w-4" /> Hiển thị kết quả tất cả các nhóm (Tivi)
          </button>

          <button
            type="button"
            onClick={handleRandomPickReview}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-950 transition hover:bg-amber-100"
          >
            <Dices className="h-4 w-4 text-amber-700" /> Chọn ngẫu nhiên 1 nhóm chữa bài
          </button>

          <button
            type="button"
            disabled={aiBusy}
            onClick={handleAnalyzeStationGroups}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-teal-400 bg-teal-50 px-3.5 py-2 text-xs font-extrabold text-teal-950 transition hover:bg-teal-100 disabled:opacity-60"
          >
            {aiBusy ? (
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" />
            ) : (
              <SearchCheck className="h-4 w-4 text-teal-700" />
            )}
            AI phân tích lỗi sai & cần chốt (AI 3 & 4)
          </button>
        </div>
      </div>

      {aiErr && (
        <div role="alert" className="mt-3 flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-900">
          <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
          <span>{aiErr}</span>
        </div>
      )}

      {/* Lưới nhập & theo dõi nhanh từng nhóm */}
      <div className="mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {groupNames.map((gName) => {
          const r = getRes(gName);
          const members = membersOf(gName);
          const mentor =
            members.find((m) => m.isPeerMentor) ??
            members.find((m) => inferAbilityLevel(m) === 'gioi');
          const corePassed = r.q1Status === 'correct';
          const extDoneCount = [r.q2Status, r.q3Status].filter((s) => s === 'correct').length;

          return (
            <div
              key={gName}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h5 className="text-sm font-extrabold text-slate-900">
                        {gName}{' '}
                        <span className="text-xs font-semibold text-slate-500">
                          ({members.length} HS)
                        </span>
                      </h5>
                      {corePassed && (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-900">
                          ✅ Đạt chuẩn trạm (xong SGK)
                        </span>
                      )}
                      {extDoneCount > 0 && (
                        <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                          ⭐ +{extDoneCount} mở rộng
                        </span>
                      )}
                    </div>
                    {mentor && (
                      <p className="text-[11px] font-bold text-amber-800">
                        ⭐ HSG hỗ trợ: {mentor.name}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewGroup(gName);
                        setGroupFeedback(null);
                      }}
                      className="rounded-lg border border-indigo-300 bg-indigo-50 px-2.5 py-1 text-[11px] font-extrabold text-indigo-900 hover:bg-indigo-100"
                    >
                      🎤 Chữa bài nhóm này
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100">
                      <Camera className="h-3.5 w-3.5" /> Ảnh phiếu
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          void handleUploadPhoto(gName, e.target.files?.[0]);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>

                {/* Chấm nhanh 3 mức độ: Câu 1 SGK bắt buộc, Câu 2 & 3 mở rộng tự chọn */}
                <div className="mt-2.5 grid grid-cols-3 gap-1.5">
                  {(
                    [
                      ['q1Status', 'Câu 1 SGK · Bắt buộc'],
                      ['q2Status', 'Câu 2 MR1 · Tự chọn'],
                      ['q3Status', 'Câu 3 MR2 · Tự chọn'],
                    ] as const
                  ).map(([field, lbl]) => {
                    const st = r[field];
                    return (
                      <button
                        key={field}
                        type="button"
                        onClick={() => onUpdateResult(gName, { [field]: CHECK_CYCLE[st] })}
                        title="Chạm để đổi trạng thái: Chưa chốt → Đạt → Có lỗi"
                        className={`rounded-xl border px-2 py-1.5 text-center text-[11px] font-bold transition ${CHECK_META[st].cls}`}
                      >
                        <span className="block text-[10px] opacity-80">{lbl}</span>
                        <span>{CHECK_META[st].label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Tóm tắt câu trả lời & Lỗi sai của nhóm */}
                <div className="mt-2.5 space-y-1.5">
                  <textarea
                    rows={2}
                    value={r.summaryAnswer}
                    onChange={(e) => onUpdateResult(gName, { summaryAnswer: e.target.value })}
                    placeholder={`Ghi nhanh kết quả/cách giải của ${gName} (VD: Câu 1 đúng 0,4; 0,5; Câu 2 nhầm 0,04 gần 0,4)...`}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-2 text-xs text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none"
                  />
                  {!tvMode && (
                    <input
                      type="text"
                      value={r.errorNote}
                      onChange={(e) => onUpdateResult(gName, { errorNote: e.target.value })}
                      placeholder="Ghi chú lỗi sai / vướng mắc (nếu có) để AI phân tích..."
                      className="w-full rounded-lg border border-rose-200/80 bg-rose-50/40 px-2.5 py-1.5 text-[11px] text-slate-800 focus:border-rose-400 focus:bg-white focus:outline-none"
                    />
                  )}
                </div>

                {r.photoDataUrl && (
                  <div className="relative mt-2">
                    <img
                      src={r.photoDataUrl}
                      alt={`Phiếu bài làm của ${gName}`}
                      className="max-h-36 w-full rounded-xl border border-slate-200 object-contain bg-slate-50"
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateResult(gName, { photoDataUrl: undefined })}
                      className="absolute top-1.5 right-1.5 rounded-lg bg-white/90 px-2 py-0.5 text-[10px] font-bold text-rose-700 shadow"
                    >
                      Bỏ ảnh
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Kết quả AI 3 & AI 4: Phân tích lỗi sai các nhóm & Đề xuất nội dung cần chốt */}
      {aiReport && (
        <div className="mt-4 space-y-3 rounded-2xl border-2 border-teal-400 bg-white p-4 shadow-sm animate-fade-slide">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-700 px-3 py-1 text-xs font-extrabold text-white">
              <Sparkles className="h-3.5 w-3.5" /> Báo cáo AI 3 & AI 4: Phân tích lỗi sai & trọng tâm cần chốt ({meta.name})
            </span>
            <button
              type="button"
              onClick={() => setAiReport(null)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Đóng báo cáo
            </button>
          </div>
          <MathRichText content={aiReport.summary} className="text-sm font-semibold text-slate-800" />

          {aiReport.errorClusters.length > 0 && (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              {aiReport.errorClusters.map((c, idx) => (
                <div key={idx} className="rounded-xl border border-rose-200 bg-rose-50/60 p-3 text-xs">
                  <p className="font-extrabold text-rose-950">
                    🔍 Lỗi #{idx + 1}: {c.errorType} ({c.affectedLabels.join(', ') || `${c.affectedCount} nhóm`})
                  </p>
                  <div className="mt-1 text-slate-700">
                    <strong>Biểu hiện:</strong> <MathRichText inline content={c.evidence} />
                  </div>
                  <div className="mt-0.5 text-slate-700">
                    <strong>Nguyên nhân:</strong> <MathRichText inline content={c.rootCause} />
                  </div>
                </div>
              ))}
            </div>
          )}

          {aiReport.reviewTopics.length > 0 && (
            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs">
              <p className="font-extrabold text-amber-950">📌 Nội dung AI đề xuất GV chốt / ôn tập ngay trước khi sang trạm tiếp theo:</p>
              <ul className="mt-1.5 space-y-1">
                {aiReport.reviewTopics.map((t, i) => (
                  <li key={i} className="text-slate-800">
                    • <strong>{t.topic}</strong> ({t.targetGroup}):{' '}
                    <MathRichText inline content={t.suggestedAction} />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: SHOW KẾT QUẢ TẤT CẢ CÁC NHÓM SONG SONG LÊN TIVI */}
      {showCompareModal &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm md:p-6"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowCompareModal(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border-2 border-indigo-400 bg-white shadow-2xl animate-fade-slide"
            >
              <div className={`flex items-center justify-between bg-gradient-to-r ${meta.headerGradient} px-6 py-4 text-white`}>
                <div>
                  <span className="text-xs font-bold tracking-wider opacity-90">
                    📺 Chế độ trình chiếu kết quả các nhóm — {lesson.lessonCode}
                  </span>
                  <h3 className="text-xl font-extrabold md:text-2xl">
                    Tổng hợp kết quả tại {meta.emoji} {meta.name}
                  </h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCompareModal(false);
                      handleRandomPickReview();
                    }}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                  >
                    <Dices className="h-4 w-4" /> Chọn ngẫu nhiên 1 nhóm chữa bài
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCompareModal(false)}
                    aria-label="Đóng"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto bg-slate-50 p-5 md:grid-cols-2">
                {groupNames.map((gName) => {
                  const r = getRes(gName);
                  const members = membersOf(gName);
                  const mentor = members.find((m) => m.isPeerMentor);
                  const corePassed = r.q1Status === 'correct';
                  const extDoneCount = [r.q2Status, r.q3Status].filter((s) => s === 'correct').length;
                  return (
                    <div
                      key={gName}
                      className="flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-sm"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h4 className="text-lg font-extrabold text-slate-900">{gName}</h4>
                              {corePassed && (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                                  ✅ Đạt chuẩn trạm (SGK)
                                </span>
                              )}
                              {extDoneCount > 0 && (
                                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-extrabold text-amber-900">
                                  ⭐ +{extDoneCount} mở rộng
                                </span>
                              )}
                            </div>
                            {mentor && (
                              <p className="text-xs font-bold text-amber-800">
                                ⭐ Hỗ trợ nhóm: {mentor.name}
                              </p>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setShowCompareModal(false);
                              setReviewGroup(gName);
                              setGroupFeedback(null);
                            }}
                            className="min-h-[38px] rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700"
                          >
                            🎤 Chọn chữa bài
                          </button>
                        </div>

                        <div className="mt-3 grid grid-cols-3 gap-2">
                          {(
                            [
                              ['Câu 1 SGK · Bắt buộc', r.q1Status],
                              ['Câu 2 MR1 · Tự chọn', r.q2Status],
                              ['Câu 3 MR2 · Tự chọn', r.q3Status],
                            ] as const
                          ).map(([lbl, st]) => (
                            <div
                              key={lbl}
                              className={`rounded-xl border px-2 py-2 text-center text-xs font-extrabold ${CHECK_META[st].cls}`}
                            >
                              <div className="text-[11px] opacity-80">{lbl}</div>
                              <div>{CHECK_META[st].label}</div>
                            </div>
                          ))}
                        </div>

                        {r.photoDataUrl && (
                          <img
                            src={r.photoDataUrl}
                            alt={`Bài làm ${gName}`}
                            className="mt-3 max-h-56 w-full rounded-xl border border-slate-200 bg-slate-50 object-contain"
                          />
                        )}

                        <div className="mt-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-semibold text-slate-900">
                          {r.summaryAnswer.trim() ? (
                            <MathRichText content={r.summaryAnswer} />
                          ) : (
                            <span className="italic text-slate-400">(Chưa nhập tóm tắt kết quả của nhóm này)</span>
                          )}
                        </div>
                        {r.errorNote.trim() && (
                          <div className="mt-2 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-900">
                            ⚠️ Lỗi cần lưu ý: <MathRichText inline content={r.errorNote} />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* MODAL 2: CHỮA BÀI TẬP TRUNG CHO 1 NHÓM ĐƯỢC CHỌN */}
      {reviewGroup &&
        reviewRes &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm md:p-6"
            role="dialog"
            aria-modal="true"
            onClick={() => setReviewGroup(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-amber-400 bg-white shadow-2xl animate-fade-slide"
            >
              <div className="flex items-center justify-between bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-4 text-white">
                <div>
                  <span className="text-xs font-bold tracking-wider text-amber-100">
                    🎤 Chữa bài đại diện trước lớp — {meta.emoji} {meta.name}
                  </span>
                  <h3 className="text-2xl font-extrabold">
                    Bài làm của {reviewGroup}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setReviewGroup(null)}
                  aria-label="Đóng"
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                <div className="grid grid-cols-3 gap-3">
                  {(
                    [
                      ['q1Status', 'Câu 1 — Bài tập SGK'],
                      ['q2Status', 'Câu 2 — Mở rộng 1'],
                      ['q3Status', 'Câu 3 — Mở rộng 2'],
                    ] as const
                  ).map(([field, lbl]) => {
                    const st = reviewRes[field];
                    return (
                      <button
                        key={field}
                        type="button"
                        onClick={() => onUpdateResult(reviewGroup, { [field]: CHECK_CYCLE[st] })}
                        className={`rounded-2xl border-2 p-3 text-center text-sm font-extrabold ${CHECK_META[st].cls}`}
                      >
                        <div className="text-xs opacity-80">{lbl}</div>
                        <div className="mt-1">{CHECK_META[st].label}</div>
                      </button>
                    );
                  })}
                </div>

                {reviewRes.photoDataUrl && (
                  <img
                    src={reviewRes.photoDataUrl}
                    alt={`Ảnh bài làm ${reviewGroup}`}
                    className="max-h-80 w-full rounded-2xl border border-slate-200 bg-slate-50 object-contain"
                  />
                )}

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-base font-bold text-slate-900">
                  <MathRichText
                    content={
                      reviewRes.summaryAnswer.trim() ||
                      'Mời đại diện nhóm trình bày kết quả Câu 1, Câu 2, Câu 3 trước lớp và giải thích cách làm!'
                    }
                  />
                </div>

                {reviewRes.errorNote.trim() && (
                  <div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm font-bold text-rose-900">
                    ⚠️ Vướng mắc / lỗi cần cùng lớp mổ xẻ: <MathRichText inline content={reviewRes.errorNote} />
                  </div>
                )}

                {/* Nút AI 5: Đề xuất lời giải thích & phản hồi phù hợp đúng lỗi của nhóm */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={feedbackBusy}
                    onClick={() => void handleFeedbackForReviewGroup(reviewGroup)}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-teal-700 disabled:opacity-60"
                  >
                    {feedbackBusy ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <MessageSquareHeart className="h-4 w-4" />
                    )}
                    AI 5: Đề xuất lời giải thích & phản hồi đúng lỗi nhóm này
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      handlePinGroupToStep4(reviewGroup);
                      setReviewGroup(null);
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-4 py-2 text-xs font-extrabold text-indigo-900 hover:bg-indigo-100"
                  >
                    <Pin className="h-4 w-4" /> Ghim sang Bước 4 (đa cách giải)
                  </button>

                  {onAwardGroupStars && (
                    <button
                      type="button"
                      onClick={() => {
                        onAwardGroupStars(reviewGroup, 2);
                        onUpdateResult(reviewGroup, { starsAwarded: reviewRes.starsAwarded + 2 });
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                    >
                      <Star className="h-4 w-4 fill-slate-950" /> Thưởng +2⭐ cho cả {reviewGroup}
                    </button>
                  )}
                </div>

                {groupFeedback && (
                  <div className="space-y-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50/70 p-4 text-sm animate-fade-slide">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                      <CheckCircle2 className="h-4 w-4" /> Đề xuất của AI 5 — giáo viên thẩm định trước khi nói với HS:
                    </p>
                    <div className="text-slate-800">
                      <strong>🌟 Điểm tốt:</strong> <MathRichText inline content={groupFeedback.strengths} />
                    </div>
                    {groupFeedback.tailoredExplanation && (
                      <div className="rounded-xl bg-white p-3 text-slate-900">
                        <strong>💡 Lời giải thích sát lỗi sai:</strong>{' '}
                        <MathRichText inline content={groupFeedback.tailoredExplanation} />
                      </div>
                    )}
                    <div className="text-emerald-950">
                      <strong>💬 Gợi ý nhận xét khích lệ:</strong>{' '}
                      <MathRichText inline content={groupFeedback.encouragingFeedback} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};
