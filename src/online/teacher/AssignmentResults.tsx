import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import type { User } from 'firebase/auth';
import {
  ArrowLeft,
  Brain,
  CalendarClock,
  CheckCircle2,
  ClipboardCopy,
  CloudUpload,
  Dices,
  Download,
  Loader2,
  Lock,
  MessageSquareHeart,
  Monitor,
  RotateCcw,
  Save,
  SearchCheck,
  Send,
  Target,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import type {
  AiErrorAndReviewReport,
  AiNextExerciseProposal,
  AiStudentFeedbackSuggestion,
  StationTier,
} from '../../types/education';
import { apiKeyManager } from '../../services/apiKeyManager';
import {
  analyzeAnswersAndReviewNeedsAI,
  generatePersonalizedFeedbackAI,
  getFriendlyErrorMessage,
  proposeNextExercisesAI,
} from '../../services/geminiService';
import {
  AI_NEXT_ASSIGNMENT_KEY,
  GOOGLE_APPS_SCRIPT_TEMPLATE,
  SHEETS_WEBHOOK_STORAGE_KEY,
  buildGoogleSheetsTsv,
  pushRowsToGoogleSheetsWebhook,
  type SheetsExportRow,
} from '../../utils/classroomWorkflow';
import {
  allowRetry,
  deleteAssignment,
  getAnswerKey,
  gradeSubmission,
  listStudents,
  listSubmissionsForAssignment,
  setAssignmentDue,
  setAssignmentOpen,
  type AssignmentDoc,
  type StudentDoc,
  type SubmissionDoc,
} from '../api';
import {
  ALL_FLOW_KEY,
  STATION_EMOJI,
  STATION_LABEL,
  evaluateAllStationsFlow,
  formatStudentNumber,
  formatViDateTime,
  gradeMcq,
  isPassed,
  resultsToCsv,
  type AnswerKey,
  type ResultRow,
  type StationFlowSummary,
} from '../model';
import { ErrorBox, Spinner, btn, friendlyError, inputCls } from '../ui';

interface Props {
  user: User;
  assignment: AssignmentDoc;
  onBack: () => void;
  onChanged: () => Promise<void>;
  onCreateFollowUp?: () => void;
}

function toLocalInput(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

export const AssignmentResults: React.FC<Props> = ({
  user,
  assignment: a,
  onBack,
  onChanged,
  onCreateFollowUp,
}) => {
  const [students, setStudents] = useState<StudentDoc[] | null>(null);
  const [subs, setSubs] = useState<SubmissionDoc[]>([]);
  const [key, setKey] = useState<AnswerKey>({});
  const [err, setErr] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [openNo, setOpenNo] = useState<number | null>(null);
  const [due, setDue] = useState(toLocalInput(a.dueAt));
  const [isOpen, setIsOpen] = useState(a.isOpen);

  // Chế độ Show toàn bộ kết quả các nhóm/HS lên Tivi & Chọn 1 nhóm chữa bài
  const [showTvBoard, setShowTvBoard] = useState(false);
  const [spotlightNo, setSpotlightNo] = useState<number | null>(null);

  // AI Biện pháp 4: AI 3 & 4 (Lỗi sai + Ôn tập) và AI 6 (Đề xuất bài tiếp theo)
  const [aiBusy, setAiBusy] = useState<'analyze' | 'next' | null>(null);
  const [aiReport, setAiReport] = useState<AiErrorAndReviewReport | null>(null);
  const [aiNext, setAiNext] = useState<AiNextExerciseProposal | null>(null);

  // Tích hợp Google Sheets (Biện pháp 4)
  const [showSheetsPanel, setShowSheetsPanel] = useState(false);
  const [sheetsUrl, setSheetsUrl] = useState(
    () => localStorage.getItem(SHEETS_WEBHOOK_STORAGE_KEY) ?? '',
  );
  const [sheetsBusy, setSheetsBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [st, sb, k] = await Promise.all([
        listStudents(a.classId, user.uid),
        listSubmissionsForAssignment(a.id, user.uid),
        getAnswerKey(a.id),
      ]);
      setStudents(st);
      setSubs(sb);
      setKey(k);
    } catch (e) {
      setErr(friendlyError(e));
      setStudents([]);
    }
  }, [a.classId, a.id, user.uid]);

  useEffect(() => {
    void load();
  }, [load]);

  const latestByNumber = useMemo(() => {
    const m = new Map<number, SubmissionDoc>();
    for (const s of subs) {
      const cur = m.get(s.number);
      if (!cur || (s.submittedAt?.getTime() ?? 0) > (cur.submittedAt?.getTime() ?? 0)) m.set(s.number, s);
    }
    return m;
  }, [subs]);

  const essayMax = a.essays.reduce((n, e) => n + e.maxScore, 0);
  const isAllFlow = a.mode === 'all-stations-core-plus-ext' && Boolean(a.allStationFlow?.length);

  const flowSummaryByNumber = useMemo(() => {
    const m = new Map<number, StationFlowSummary>();
    if (!isAllFlow || !a.allStationFlow) return m;
    for (const [num, sub] of latestByNumber.entries()) {
      m.set(num, evaluateAllStationsFlow(a.allStationFlow, sub.answers ?? {}, key));
    }
    return m;
  }, [isAllFlow, a.allStationFlow, latestByNumber, key]);

  const rows: ResultRow[] = useMemo(() => {
    const list = students ?? [];
    const numbers = new Set(list.map((s) => s.number));
    const extra = [...latestByNumber.values()].filter((s) => !numbers.has(s.number));
    const base = [
      ...list.map((s) => ({ number: s.number, name: s.name, station: s.station })),
      ...extra.map((s) => ({ number: s.number, name: `${s.studentName} (đã rời lớp)`, station: s.station })),
    ].sort((x, y) => x.number - y.number);
    return base.map((b) => {
      const sub = latestByNumber.get(b.number);
      if (!sub) return { ...b, submitted: false };
      let mcq = undefined;
      if (isAllFlow) {
        const fs = flowSummaryByNumber.get(b.number);
        if (fs) {
          const coreScore = fs.coreMcqTotal === fs.coreTotal ? fs.coreMcqCorrect : fs.coreCompleted;
          mcq = {
            correct: coreScore,
            total: fs.coreTotal,
            percent: fs.corePercent,
            perQuestion: {},
          };
        }
      } else {
        const qs = a.stations[sub.station] ?? [];
        mcq = qs.length ? gradeMcq(sub.station, qs, sub.answers ?? {}, key) : undefined;
      }
      const essayTotal = sub.essayScores
        ? Object.values(sub.essayScores).reduce((n, v) => n + (Number(v) || 0), 0)
        : undefined;
      return {
        ...b,
        station: sub.station,
        submitted: true,
        submittedAt: sub.submittedAt,
        mcq,
        passed: mcq ? isPassed(mcq.percent, a.passingScore) : undefined,
        essayTotal,
        essayMax: essayMax || undefined,
        feedback: sub.feedback,
      };
    });
  }, [students, latestByNumber, a, key, essayMax, isAllFlow, flowSummaryByNumber]);

  const submittedRows = useMemo(() => rows.filter((r) => r.submitted), [rows]);
  const submittedCount = submittedRows.length;
  const passedCount = rows.filter((r) => r.passed).length;

  // Chuẩn bị dữ liệu chi tiết câu sai cho AI 3/4 và Google Sheets
  const sheetsRows: SheetsExportRow[] = useMemo(() => {
    const fk = key[ALL_FLOW_KEY] ?? {};
    return rows.map((r) => {
      const sub = latestByNumber.get(r.number);
      const wrongList: string[] = [];
      let scoreText = r.mcq ? `${r.mcq.correct}/${r.mcq.total}` : '';
      if (sub && isAllFlow && a.allStationFlow) {
        const fs = flowSummaryByNumber.get(r.number);
        if (fs) {
          scoreText = `SGK ${fs.coreCompleted}/${fs.coreTotal} trạm${fs.extAttempted > 0 ? ` (+${fs.extAttempted} MR)` : ''}`;
        }
        a.allStationFlow.forEach((st, idx) => {
          const cq = st.coreQuestion;
          const ans = (sub.answers?.[cq.id] ?? '').trim();
          if (!ans) {
            wrongList.push(`T${idx + 1}-SGK: chưa làm`);
          } else if (cq.kind === 'mcq' && ans !== fk[cq.id]?.correct) {
            wrongList.push(`T${idx + 1}-SGK(chọn:${ans}/đúng:${fk[cq.id]?.correct ?? '?'})`);
          }
          st.extensionQuestions.forEach((eq, ei) => {
            const eAns = (sub.answers?.[eq.id] ?? '').trim();
            if (eAns && eq.kind === 'mcq' && eAns !== fk[eq.id]?.correct) {
              wrongList.push(`T${idx + 1}-MR${ei + 1}(chọn:${eAns}/đúng:${fk[eq.id]?.correct ?? '?'})`);
            }
          });
        });
      } else if (sub) {
        const qs = a.stations[sub.station] ?? [];
        const k = key[sub.station] ?? {};
        qs.forEach((q, idx) => {
          const ans = sub.answers?.[q.id];
          if (ans !== k[q.id]?.correct) {
            wrongList.push(`C${idx + 1}(chọn:${ans ?? 'trống'}/đúng:${k[q.id]?.correct ?? '?'})`);
          }
        });
      }
      return {
        code: `HS${formatStudentNumber(r.number)}`,
        name: r.name,
        stationLabel: isAllFlow ? 'Đủ 3 trạm' : STATION_LABEL[r.station],
        submitted: r.submitted ? 'Đã nộp' : 'Chưa nộp',
        scoreText,
        percent: r.mcq ? String(r.mcq.percent) : '',
        passedText: r.passed === undefined ? '' : r.passed ? 'Đạt' : 'Cần ôn thêm',
        wrongDetails: wrongList.join('; '),
        essayScore: r.essayMax ? `${r.essayTotal ?? ''}/${r.essayMax}` : '',
        feedback: r.feedback ?? '',
      };
    });
  }, [rows, latestByNumber, a.stations, a.allStationFlow, isAllFlow, flowSummaryByNumber, key]);

  const exportCsv = () => {
    const blob = new Blob([resultsToCsv(rows, a.passingScore)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ket-qua-${a.className}-${a.title}`.replace(/[^\p{L}\p{N}-]+/gu, '-').slice(0, 80) + '.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  const copyForGoogleSheets = async (anonymizedOnly: boolean) => {
    const tsv = buildGoogleSheetsTsv(sheetsRows, anonymizedOnly);
    try {
      await navigator.clipboard.writeText(tsv);
      setInfo(
        anonymizedOnly
          ? '📋 Đã sao chép bảng dữ liệu đã mã hóa (HS01, HS02...) chuẩn Biện pháp 4! Mở Google Sheets và bấm Ctrl+V vào ô A1.'
          : '📋 Đã sao chép toàn bộ bảng kết quả kèm chi tiết câu sai! Mở Google Sheets và bấm Ctrl+V vào ô A1.',
      );
    } catch {
      setErr('Trình duyệt không cho phép sao chép tự động. Hãy dùng nút "Xuất CSV" rồi mở bằng Google Sheets.');
    }
  };

  const pushToGoogleSheets = async () => {
    if (!sheetsUrl.trim()) {
      setErr('Vui lòng dán đường dẫn Google Apps Script Web App trước khi đồng bộ.');
      return;
    }
    localStorage.setItem(SHEETS_WEBHOOK_STORAGE_KEY, sheetsUrl.trim());
    setSheetsBusy(true);
    setErr(null);
    try {
      const header = [
        'Mã HS',
        'Họ và tên',
        'Trạm',
        'Trạng thái',
        'Trắc nghiệm',
        'Tỉ lệ (%)',
        'Đạt chuẩn',
        'Câu sai chi tiết',
        'Điểm tự luận',
        'Nhận xét GV/AI',
      ];
      const matrix = [
        header,
        ...sheetsRows.map((r) => [
          r.code,
          r.name,
          r.stationLabel,
          r.submitted,
          r.scoreText,
          r.percent,
          r.passedText,
          r.wrongDetails,
          r.essayScore,
          r.feedback,
        ]),
      ];
      await pushRowsToGoogleSheetsWebhook(sheetsUrl.trim(), `${a.className}_${a.title}`, matrix);
      setInfo('☁️ Đã gửi dữ liệu bảng điểm & lỗi sai sang Google Sheets thành công! Hãy mở trang tính để kiểm tra.');
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Chưa gửi được dữ liệu sang Google Sheets.');
    } finally {
      setSheetsBusy(false);
    }
  };

  // AI 3 & AI 4: Phân tích lỗi sai phổ biến & Đề xuất nội dung cần ôn tập (Ẩn danh HS01..)
  const handleRunAiClassAnalysis = async () => {
    if (!apiKeyManager.hasAnyConfiguredKey()) {
      setErr('Chưa có API Key Gemini. Hãy vào "Về trang dạy trên lớp" → "Cấu hình API Key" rồi quay lại.');
      return;
    }
    if (submittedRows.length === 0) {
      setErr('Chưa có học sinh/nhóm nào nộp bài để AI phân tích.');
      return;
    }
    setAiBusy('analyze');
    setErr(null);
    try {
      const fk = key[ALL_FLOW_KEY] ?? {};
      const items = submittedRows.map((r) => {
        const sub = latestByNumber.get(r.number)!;
        const wrongDetails: string[] = [];
        const flowTextSnippets: string[] = [];
        if (isAllFlow && a.allStationFlow) {
          a.allStationFlow.forEach((st, idx) => {
            const cq = st.coreQuestion;
            const cAns = (sub.answers?.[cq.id] ?? '').trim();
            if (!cAns) {
              wrongDetails.push(`Trạm ${idx + 1} - Bài SGK ("${cq.text}"): HS bỏ trống chưa làm`);
            } else if (cq.kind === 'mcq' && cAns !== fk[cq.id]?.correct) {
              wrongDetails.push(`Trạm ${idx + 1} - Bài SGK ("${cq.text}"): chọn "${cAns}" (đúng: "${fk[cq.id]?.correct ?? '?'}")`);
            } else if (cq.kind === 'text') {
              flowTextSnippets.push(
                `Trạm ${idx + 1} SGK ("${cq.text}"): HS viết "${cAns.slice(0, 180)}" (đáp án mẫu: "${(fk[cq.id]?.correct ?? '').slice(0, 140)}")`,
              );
            }
            st.extensionQuestions.forEach((eq, ei) => {
              const eAns = (sub.answers?.[eq.id] ?? '').trim();
              if (!eAns) return;
              if (eq.kind === 'mcq' && eAns !== fk[eq.id]?.correct) {
                wrongDetails.push(`Trạm ${idx + 1} - Mở rộng ${ei + 1}: chọn "${eAns}" (đúng: "${fk[eq.id]?.correct ?? '?'}")`);
              } else if (eq.kind === 'text') {
                flowTextSnippets.push(
                  `Trạm ${idx + 1} Mở rộng ${ei + 1}: HS viết "${eAns.slice(0, 180)}" (đáp án mẫu: "${(fk[eq.id]?.correct ?? '').slice(0, 140)}")`,
                );
              }
            });
          });
        } else {
          const qs = a.stations[sub.station] ?? [];
          const k = key[sub.station] ?? {};
          qs.forEach((q, idx) => {
            const ans = sub.answers?.[q.id];
            if (ans !== k[q.id]?.correct) {
              wrongDetails.push(
                `Câu ${idx + 1} ("${q.text}"): chọn "${ans ?? 'bỏ trống'}" (đáp án đúng: "${k[q.id]?.correct ?? '?'}")`,
              );
            }
          });
        }
        const essaySnippets = [
          ...flowTextSnippets,
          ...a.essays
            .map((e, idx) =>
              sub.essays?.[e.id]?.trim()
                ? `Tự luận ${idx + 1} ("${e.prompt}"): "${sub.essays[e.id].trim().slice(0, 250)}"`
                : '',
            )
            .filter(Boolean),
        ];

        return {
          code: `HS${formatStudentNumber(r.number)}`,
          realLabel: `${r.name} (STT ${formatStudentNumber(r.number)})`,
          station: sub.station,
          scorePercent: r.mcq?.percent,
          wrongDetails: wrongDetails.length > 0 ? wrongDetails : ['Hoàn thành bài làm cơ bản'],
          essaySnippets,
        };
      });

      const report = await analyzeAnswersAndReviewNeedsAI({
        contextTitle: `Bài giao online: ${a.title} (Lớp ${a.className})`,
        lessonTitle: a.lessonTitle || a.title,
        items,
      });
      setAiReport(report);
    } catch (e) {
      setErr(getFriendlyErrorMessage(e, apiKeyManager.getProvider()));
    } finally {
      setAiBusy(null);
    }
  };

  // AI 6: Đề xuất bộ bài tập tiếp theo dựa trên kết quả học tập
  const handleRunAiNextExercises = async () => {
    if (!apiKeyManager.hasAnyConfiguredKey()) {
      setErr('Chưa có API Key Gemini. Hãy vào "Về trang dạy trên lớp" → "Cấu hình API Key" rồi quay lại.');
      return;
    }
    setAiBusy('next');
    setErr(null);
    try {
      const errorSummary = aiReport
        ? aiReport.errorClusters.map((c) => `${c.errorType} (${c.rootCause})`).join('; ') || aiReport.summary
        : sheetsRows
            .filter((r) => r.wrongDetails)
            .map((r) => `${r.code}: ${r.wrongDetails}`)
            .slice(0, 12)
            .join(' | ') || `Lớp ${a.className} đạt ${passedCount}/${submittedCount} bài trắc nghiệm.`;

      const reviewTopics = aiReport?.reviewTopics.map((t) => t.topic) ?? [
        `Củng cố lỗi sai và nâng cao kỹ năng bài ${a.lessonTitle || a.title}`,
      ];

      const prop = await proposeNextExercisesAI({
        lessonTitle: a.lessonTitle || a.title,
        errorSummary,
        reviewTopics,
      });
      setAiNext(prop);
    } catch (e) {
      setErr(getFriendlyErrorMessage(e, apiKeyManager.getProvider()));
    } finally {
      setAiBusy(null);
    }
  };

  const handleLaunchFollowUpAssignment = () => {
    if (!aiNext) return;
    sessionStorage.setItem(
      AI_NEXT_ASSIGNMENT_KEY,
      JSON.stringify({
        sourceTitle: a.title,
        classId: a.classId,
        proposal: aiNext,
      }),
    );
    onCreateFollowUp?.();
  };

  const toggleOpen = async () => {
    try {
      await setAssignmentOpen(a.id, !isOpen);
      setIsOpen(!isOpen);
      await onChanged();
    } catch (e) {
      setErr(friendlyError(e));
    }
  };

  const saveDue = async () => {
    const d = new Date(due);
    if (Number.isNaN(d.getTime())) return setErr('Hạn nộp không hợp lệ.');
    try {
      await setAssignmentDue(a.id, d);
      await onChanged();
      setErr(null);
      setInfo('Đã lưu hạn nộp mới.');
    } catch (e) {
      setErr(friendlyError(e));
    }
  };

  const remove = async () => {
    if (!window.confirm('Xóa bài giao này cùng toàn bộ bài nộp? Không thể hoàn tác.')) return;
    try {
      await deleteAssignment(a.id, user.uid);
      await onChanged();
      onBack();
    } catch (e) {
      setErr(friendlyError(e));
    }
  };

  const handleRandomSpotlight = () => {
    if (submittedRows.length === 0) return;
    const chosen = submittedRows[Math.floor(Math.random() * submittedRows.length)];
    setSpotlightNo(chosen.number);
  };

  const spotlightRow = spotlightNo !== null ? rows.find((r) => r.number === spotlightNo) : null;
  const spotlightSub = spotlightNo !== null ? latestByNumber.get(spotlightNo) : null;

  return (
    <div className="space-y-4">
      <button type="button" className={btn.secondary} onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Danh sách bài đã giao
      </button>
      <ErrorBox msg={err} onClose={() => setErr(null)} />
      {info && (
        <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-950">
          {info}
        </p>
      )}

      {/* Header kết quả + nút trình chiếu Tivi + xuất CSV / Google Sheets */}
      <div className="rounded-2xl border border-teal-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-slate-500">
              Lớp {a.className} · {a.lessonTitle}
            </p>
            <h2 className="text-lg font-extrabold text-slate-900">{a.title}</h2>
          </div>

          <button
            type="button"
            disabled={submittedCount === 0}
            onClick={() => setShowTvBoard(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Monitor className="h-4 w-4" /> Hiển thị kết quả tất cả các nhóm / HS (chế độ Tivi)
          </button>
        </div>

        <div className="mt-3 flex flex-wrap items-end gap-2">
          <label className="text-xs font-bold text-slate-600">
            Hạn nộp
            <input type="datetime-local" className={`${inputCls} mt-1`} value={due} onChange={(e) => setDue(e.target.value)} />
          </label>
          <button type="button" className={btn.small} onClick={saveDue}>
            <CalendarClock className="h-3.5 w-3.5" /> Lưu hạn mới
          </button>
          <button type="button" className={btn.small} onClick={toggleOpen}>
            {isOpen ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}{' '}
            {isOpen ? 'Khóa nhận bài' : 'Mở lại nhận bài'}
          </button>
          <button type="button" className={btn.small} onClick={exportCsv} disabled={!students}>
            <Download className="h-3.5 w-3.5" /> Xuất CSV
          </button>
          <button
            type="button"
            className={btn.small}
            onClick={() => void copyForGoogleSheets(false)}
            disabled={!students}
          >
            <ClipboardCopy className="h-3.5 w-3.5 text-emerald-700" /> Sao chép dán Google Sheets
          </button>
          <button
            type="button"
            className={btn.small}
            onClick={() => setShowSheetsPanel((v) => !v)}
          >
            <CloudUpload className="h-3.5 w-3.5 text-sky-700" /> Đồng bộ Google Sheets
          </button>
          <button type="button" className={btn.danger} onClick={remove}>
            <Trash2 className="h-3.5 w-3.5" /> Xóa bài giao
          </button>
        </div>

        <p className="mt-3 text-sm text-slate-700">
          Đã nộp <strong>{submittedCount}</strong>/{rows.length} ·{' '}
          {isAllFlow ? (
            <>
              Hoàn thành nhiệm vụ SGK 3 trạm (≥ {a.passingScore}%): <strong>{passedCount}</strong>
            </>
          ) : (
            <>
              Đạt phần trắc nghiệm (≥ {a.passingScore}%): <strong>{passedCount}</strong>
            </>
          )}
          {!isOpen && <span className="ml-2 rounded bg-slate-200 px-2 py-0.5 text-xs font-bold">Đã khóa nhận bài</span>}
        </p>

        {/* Bảng cấu hình kết nối Google Sheets (Biện pháp 4) */}
        {showSheetsPanel && (
          <div className="mt-4 space-y-3 rounded-xl border border-sky-200 bg-sky-50/70 p-4 text-xs animate-fade-slide">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-extrabold text-sky-950">
                📊 Tích hợp Google Sheets (chuẩn Biện pháp 4 — lưu và theo dõi tiến bộ qua nhiều đợt)
              </p>
              <button
                type="button"
                className={btn.small}
                onClick={() => void copyForGoogleSheets(true)}
              >
                <ClipboardCopy className="h-3.5 w-3.5" /> Sao chép bản mã hóa (HS01..) dán vào Sheets
              </button>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="url"
                value={sheetsUrl}
                onChange={(e) => setSheetsUrl(e.target.value)}
                placeholder="Dán URL Google Apps Script Web App (https://script.google.com/macros/s/.../exec)"
                className={`${inputCls} flex-1 bg-white text-xs`}
              />
              <button
                type="button"
                disabled={sheetsBusy}
                onClick={() => void pushToGoogleSheets()}
                className={btn.primary}
              >
                {sheetsBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <CloudUpload className="h-4 w-4" />}
                Đẩy thẳng sang Google Sheets
              </button>
            </div>
            <details className="rounded-lg border border-sky-200 bg-white p-2.5">
              <summary className="cursor-pointer font-bold text-sky-900">
                Hướng dẫn cài đặt đồng bộ Google Sheets trong 1 phút (mở xem mã Apps Script)
              </summary>
              <ol className="mt-2 ml-4 list-decimal space-y-1 text-slate-700">
                <li>Mở Google Sheets của thầy/cô → chọn <strong>Tiện ích mở rộng → Apps Script</strong>.</li>
                <li>Xóa mã cũ, dán đoạn mã bên dưới → bấm <strong>Triển khai (Deploy) → Tùy chọn triển khai mới → Ứng dụng web</strong> (Ai có quyền truy cập: <em>Bất kỳ ai</em>).</li>
                <li>Sao chép đường dẫn ứng dụng web dán vào ô phía trên và bấm <strong>Đẩy thẳng sang Google Sheets</strong>.</li>
              </ol>
              <pre className="mt-2 overflow-x-auto rounded-lg bg-slate-900 p-2.5 text-[11px] text-emerald-300">
                {GOOGLE_APPS_SCRIPT_TEMPLATE}
              </pre>
            </details>
          </div>
        )}
      </div>

      {/* Khối AI phân tích kết quả BTVN chuẩn Biện pháp 4 (AI 3 · AI 4 · AI 6) */}
      <div className="rounded-2xl border-2 border-indigo-200 bg-gradient-to-br from-indigo-50/70 via-white to-teal-50/70 p-4 shadow-xs md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-600 text-white shadow-xs">
              <Brain className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 md:text-base">
                🤖 Phân tích dữ liệu BTVN bằng AI (chuẩn Biện pháp 4 — tự động ẩn danh HS01..)
              </h3>
              <p className="text-xs text-slate-600">
                AI đọc toàn bộ câu sai và tự luận (đã mã hóa không gửi họ tên thật) → nhận diện lỗi sai phổ biến, đề xuất nội dung ôn tập và bài tập tiếp nối.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={Boolean(aiBusy) || submittedCount === 0}
              onClick={() => void handleRunAiClassAnalysis()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-teal-700 disabled:opacity-50"
            >
              {aiBusy === 'analyze' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <SearchCheck className="h-4 w-4" />
              )}
              AI 3 & 4: Phân tích lỗi sai & nội dung cần ôn
            </button>

            <button
              type="button"
              disabled={Boolean(aiBusy) || submittedCount === 0}
              onClick={() => void handleRunAiNextExercises()}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-indigo-700 disabled:opacity-50"
            >
              {aiBusy === 'next' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Target className="h-4 w-4" />
              )}
              AI 6: Đề xuất bài tập tiếp theo theo kết quả
            </button>
          </div>
        </div>

        {/* Kết quả AI 3 & AI 4 */}
        {aiReport && (
          <div className="mt-4 space-y-3 rounded-2xl border border-teal-300 bg-white p-4 text-xs animate-fade-slide">
            <p className="text-sm font-extrabold text-teal-950">📊 {aiReport.summary}</p>
            {aiReport.errorClusters.length > 0 && (
              <div className="space-y-2">
                <p className="font-extrabold text-rose-800">
                  🔍 AI 3 — Các cụm lỗi sai phổ biến học sinh hay gặp:
                </p>
                <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                  {aiReport.errorClusters.map((c, idx) => (
                    <div key={idx} className="rounded-xl border border-rose-200 bg-rose-50/50 p-3">
                      <p className="font-extrabold text-rose-950">
                        {idx + 1}. {c.errorType} ({c.affectedCount} HS/nhóm)
                      </p>
                      <p className="mt-1 text-[11px] font-semibold text-slate-700">
                        <strong>Gặp ở:</strong> {c.affectedLabels.join(', ')}
                      </p>
                      <p className="mt-0.5 text-slate-700">
                        <strong>Dẫn chứng:</strong> {c.evidence}
                      </p>
                      <p className="mt-0.5 text-slate-700">
                        <strong>Nguyên nhân:</strong> {c.rootCause}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {aiReport.reviewTopics.length > 0 && (
              <div className="space-y-1.5 rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                <p className="font-extrabold text-amber-950">
                  📌 AI 4 — Nội dung cần ôn tập trọng tâm ở tiết tiếp theo:
                </p>
                {aiReport.reviewTopics.map((t, idx) => (
                  <div key={idx} className="rounded-lg bg-white p-2.5 text-slate-800">
                    <span className="mr-1.5 rounded bg-amber-200 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-950">
                      Ưu tiên {t.priority}
                    </span>
                    <strong>{t.topic}</strong> ({t.targetGroup}) → {t.suggestedAction}
                  </div>
                ))}
              </div>
            )}

            {aiReport.stationAdjustments.length > 0 && (
              <div className="rounded-xl bg-teal-50 p-3 text-teal-950">
                <p className="font-extrabold">🔄 Gợi ý điều chỉnh nhóm / trạm linh hoạt:</p>
                <ul className="mt-1 ml-4 list-disc space-y-0.5">
                  {aiReport.stationAdjustments.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Kết quả AI 6: Đề xuất bài tập tiếp theo + 1-click tạo bài giao tiếp nối */}
        {aiNext && (
          <div className="mt-4 space-y-3 rounded-2xl border-2 border-indigo-300 bg-white p-4 text-xs animate-fade-slide">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-extrabold text-indigo-950">
                  🚀 AI 6 — Đề xuất bài tập tiếp theo: {aiNext.focusSummary}
                </p>
                <p className="text-slate-600">{aiNext.rationale}</p>
              </div>
              {onCreateFollowUp && (
                <button
                  type="button"
                  onClick={handleLaunchFollowUpAssignment}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-emerald-700"
                >
                  <Send className="h-3.5 w-3.5" /> Duyệt & tạo bài giao tiếp nối ngay
                </button>
              )}
            </div>
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
              {(['khoi-hanh', 'tang-toc', 'but-pha'] as StationTier[]).map((st) => (
                <div key={st} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="font-extrabold text-slate-900">
                    {STATION_EMOJI[st]} {STATION_LABEL[st]} ({aiNext.stations[st].length} câu)
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[11px] text-slate-700">
                    {aiNext.stations[st].map((q, idx) => (
                      <li key={idx}>• {q.text}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Bảng kết quả từng HS / nhóm */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        {students === null ? (
          <Spinner />
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-bold text-slate-600">
              <tr>
                <th className="px-3 py-2">STT</th>
                <th className="px-3 py-2">Họ và tên / nhóm</th>
                <th className="px-3 py-2">Trạm</th>
                <th className="px-3 py-2">Nộp lúc</th>
                <th className="px-3 py-2">{isAllFlow ? 'Kết quả 3 trạm (SGK + mở rộng)' : 'Trắc nghiệm'}</th>
                <th className="px-3 py-2">Tự luận</th>
                <th className="px-3 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => {
                const fs = flowSummaryByNumber.get(r.number);
                return (
                <React.Fragment key={r.number}>
                  <tr className="border-t border-slate-100">
                    <td className="px-3 py-2 font-mono font-bold">{formatStudentNumber(r.number)}</td>
                    <td className="px-3 py-2 font-semibold">{r.name}</td>
                    <td className="px-3 py-2 text-xs">
                      {STATION_EMOJI[r.station]} {STATION_LABEL[r.station]}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {r.submitted ? (
                        r.submittedAt ? (
                          formatViDateTime(r.submittedAt)
                        ) : (
                          'Đã nộp'
                        )
                      ) : (
                        <span className="text-slate-400">Chưa nộp</span>
                      )}
                    </td>
                    <td className="px-3 py-2">
                      {isAllFlow && fs ? (
                        <div className="flex flex-wrap items-center gap-1">
                          <span
                            className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                              fs.coreCompleted === fs.coreTotal
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            SGK: {fs.coreCompleted}/{fs.coreTotal} trạm
                          </span>
                          {fs.extAttempted > 0 && (
                            <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900">
                              ⭐ +{fs.extAttempted} MR
                            </span>
                          )}
                        </div>
                      ) : (
                        r.mcq && (
                          <span
                            className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                              r.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {r.mcq.correct}/{r.mcq.total} ({r.mcq.percent}%)
                          </span>
                        )
                      )}
                    </td>
                    <td className="px-3 py-2 text-xs">
                      {r.submitted && essayMax > 0
                        ? r.essayTotal !== undefined
                          ? `${r.essayTotal}/${essayMax}`
                          : 'Chưa chấm'
                        : ''}
                    </td>
                    <td className="px-3 py-2 text-right">
                      {r.submitted && (
                        <button
                          type="button"
                          className={btn.small}
                          onClick={() => setOpenNo(openNo === r.number ? null : r.number)}
                        >
                          {openNo === r.number ? 'Thu gọn' : 'Xem / chấm'}
                        </button>
                      )}
                    </td>
                  </tr>
                  {openNo === r.number && latestByNumber.get(r.number) && (
                    <tr>
                      <td colSpan={7} className="bg-slate-50/70 px-3 py-3">
                        <SubmissionDetail
                          a={a}
                          sub={latestByNumber.get(r.number)!}
                          answerKey={key}
                          onSaved={load}
                          onError={(m) => setErr(m)}
                        />
                      </td>
                    </tr>
                  )}
                </React.Fragment>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* MODAL SHOW KẾT QUẢ TẤT CẢ CÁC NHÓM / HỌC SINH LÊN TIVI */}
      {showTvBoard &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-3 backdrop-blur-sm md:p-6"
            role="dialog"
            aria-modal="true"
            onClick={() => setShowTvBoard(false)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-6xl flex-col overflow-hidden rounded-3xl border-2 border-indigo-400 bg-white shadow-2xl animate-fade-slide"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-indigo-700 to-teal-600 px-6 py-4 text-white">
                <div>
                  <span className="text-xs font-bold tracking-wider text-indigo-100">
                    📺 Trình chiếu Tivi • Lớp {a.className} • Đã nộp {submittedCount}/{rows.length}
                  </span>
                  <h3 className="text-xl font-extrabold">{a.title}</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRandomSpotlight}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 hover:bg-amber-300"
                  >
                    <Dices className="h-4 w-4" /> Chọn ngẫu nhiên 1 bài chữa
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowTvBoard(false)}
                    aria-label="Đóng"
                    className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
              </div>

              <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto bg-slate-50 p-5 sm:grid-cols-2 lg:grid-cols-3">
                {submittedRows.map((r) => {
                  const sub = latestByNumber.get(r.number)!;
                  const fs = flowSummaryByNumber.get(r.number);
                  const qs = a.stations[sub.station] ?? [];
                  const k = key[sub.station] ?? {};
                  return (
                    <div
                      key={r.number}
                      className="flex flex-col justify-between rounded-2xl border-2 border-slate-200 bg-white p-4 shadow-xs"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-base font-extrabold text-slate-900">{r.name}</p>
                            <p className="text-xs text-slate-500">
                              {isAllFlow ? '🏁 Đủ 3 trạm' : `${STATION_EMOJI[r.station]} ${STATION_LABEL[r.station]}`}
                            </p>
                          </div>
                          {isAllFlow && fs ? (
                            <div className="flex flex-col items-end gap-1">
                              <span
                                className={`rounded-xl px-2.5 py-0.5 text-xs font-extrabold ${
                                  fs.coreCompleted === fs.coreTotal
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                SGK: {fs.coreCompleted}/{fs.coreTotal} trạm
                              </span>
                              {fs.extAttempted > 0 && (
                                <span className="rounded-xl bg-amber-100 px-2 py-0.5 text-[11px] font-extrabold text-amber-900">
                                  ⭐ +{fs.extAttempted} mở rộng
                                </span>
                              )}
                            </div>
                          ) : (
                            r.mcq && (
                              <span
                                className={`rounded-xl px-2.5 py-1 text-xs font-extrabold ${
                                  r.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-900'
                                }`}
                              >
                                {r.mcq.correct}/{r.mcq.total} ({r.mcq.percent}%)
                              </span>
                            )
                          )}
                        </div>

                        {isAllFlow && a.allStationFlow ? (
                          <div className="mt-3 space-y-1.5">
                            {a.allStationFlow.map((st, idx) => {
                              const cInfo = fs?.perQuestion[st.coreQuestion.id];
                              const extDone = st.extensionQuestions.filter(
                                (eq) => fs?.perQuestion[eq.id]?.answered,
                              ).length;
                              return (
                                <div
                                  key={st.id}
                                  className="flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-xs"
                                >
                                  <span className="font-bold text-slate-700">
                                    Trạm {idx + 1} (SGK):
                                  </span>
                                  <div className="flex items-center gap-1.5">
                                    <span
                                      className={`rounded px-1.5 py-0.5 font-extrabold ${
                                        cInfo?.answered
                                          ? cInfo.correct === false
                                            ? 'bg-rose-100 text-rose-800'
                                            : 'bg-emerald-100 text-emerald-800'
                                          : 'bg-slate-200 text-slate-600'
                                      }`}
                                    >
                                      {cInfo?.answered ? (cInfo.correct === false ? '✗ Sai' : '✓ Xong') : '— Chưa làm'}
                                    </span>
                                    {extDone > 0 && (
                                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-extrabold text-amber-900">
                                        +{extDone} MR
                                      </span>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        ) : (
                          qs.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {qs.map((q, idx) => {
                                const ok = sub.answers?.[q.id] === k[q.id]?.correct;
                                return (
                                  <span
                                    key={q.id}
                                    className={`rounded-lg px-2 py-1 text-xs font-extrabold ${
                                      ok ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                                    }`}
                                  >
                                    C{idx + 1}: {ok ? '✓' : '✗'}
                                  </span>
                                );
                              })}
                            </div>
                          )
                        )}

                        {a.essays.length > 0 && (
                          <div className="mt-2.5 rounded-xl bg-slate-50 p-2.5 text-xs text-slate-700">
                            <p className="font-bold text-slate-500">Tự luận:</p>
                            <p className="mt-0.5 line-clamp-3 whitespace-pre-wrap">
                              {sub.essays?.[a.essays[0].id] || '(bỏ trống)'}
                            </p>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setSpotlightNo(r.number)}
                        className="mt-3 min-h-[38px] w-full rounded-xl bg-indigo-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-indigo-700"
                      >
                        🎤 Phóng to chữa bài này
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* MODAL PHÓNG TO CHỮA 1 BÀI ĐẠI DIỆN TRÊN TIVI */}
      {spotlightRow &&
        spotlightSub &&
        createPortal(
          <div
            className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/90 p-3 backdrop-blur-sm md:p-6"
            role="dialog"
            aria-modal="true"
            onClick={() => setSpotlightNo(null)}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-amber-400 bg-white shadow-2xl animate-fade-slide"
            >
              <div className="flex items-center justify-between bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-4 text-white">
                <div>
                  <span className="text-xs font-bold text-amber-100">
                    🎤 Chữa bài đại diện trước lớp • {STATION_LABEL[spotlightRow.station]}
                  </span>
                  <h3 className="text-2xl font-extrabold">{spotlightRow.name}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSpotlightNo(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white hover:bg-white/30"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <SubmissionDetail
                  a={a}
                  sub={spotlightSub}
                  answerKey={key}
                  onSaved={load}
                  onError={(m) => setErr(m)}
                />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
};

const SubmissionDetail: React.FC<{
  a: AssignmentDoc;
  sub: SubmissionDoc;
  answerKey: AnswerKey;
  onSaved: () => Promise<void>;
  onError: (m: string) => void;
}> = ({ a, sub, answerKey, onSaved, onError }) => {
  const [scores, setScores] = useState<Record<string, number>>(sub.essayScores ?? {});
  const [feedback, setFeedback] = useState(sub.feedback ?? '');
  const [teacherQuickNote, setTeacherQuickNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [aiFbBusy, setAiFbBusy] = useState(false);
  const [aiFb, setAiFb] = useState<AiStudentFeedbackSuggestion | null>(null);

  const isAllFlow = a.mode === 'all-stations-core-plus-ext' && Boolean(a.allStationFlow?.length);
  const flowKey = answerKey[ALL_FLOW_KEY] ?? {};
  const qs = a.stations[sub.station] ?? [];
  const k = answerKey[sub.station] ?? {};

  const autoMcqGrade = !isAllFlow && qs.length > 0 ? gradeMcq(sub.station, qs, sub.answers ?? {}, answerKey) : null;
  const autoFlowSummary =
    isAllFlow && a.allStationFlow ? evaluateAllStationsFlow(a.allStationFlow, sub.answers ?? {}, answerKey) : null;
  const essayMax = a.essays.reduce((n, e) => n + e.maxScore, 0);
  const gradedEssayCount = a.essays.filter((e) => scores[e.id] !== undefined && !Number.isNaN(scores[e.id])).length;
  const essayTotalNow = a.essays.reduce((n, e) => n + (Number(scores[e.id]) || 0), 0);

  const formatScoreVi = (v: number) => String(Number(v.toFixed(2))).replace('.', ',');

  const buildCombinedFeedbackText = (s: AiStudentFeedbackSuggestion) =>
    [
      s.encouragingFeedback,
      s.tailoredExplanation ? `Lưu ý sửa lỗi: ${s.tailoredExplanation}` : '',
      s.nextStepTip ? `Gợi ý luyện thêm: ${s.nextStepTip}` : '',
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 995);

  const handleAiSuggestFeedback = async () => {
    if (!apiKeyManager.hasAnyConfiguredKey()) {
      onError('Chưa có API Key Gemini. Hãy vào "Về trang dạy trên lớp" → "Cấu hình API Key" rồi quay lại.');
      return;
    }
    setAiFbBusy(true);
    setSavedNotice(null);
    try {
      let wrongQuestions: { question: string; chosen: string; correct: string }[] = [];
      let scorePercent: number | undefined;
      let mcqSummary = '';
      const extraEssays: { prompt: string; answer: string; teacherScore?: number; maxScore?: number }[] = [];

      if (isAllFlow && a.allStationFlow && autoFlowSummary) {
        scorePercent = autoFlowSummary.corePercent;
        mcqSummary = `Hoàn thành bài SGK bắt buộc: ${autoFlowSummary.coreCompleted}/${autoFlowSummary.coreTotal} trạm${
          autoFlowSummary.coreMcqTotal > 0
            ? ` (tự chấm trắc nghiệm đúng ${autoFlowSummary.coreMcqCorrect}/${autoFlowSummary.coreMcqTotal} câu)`
            : ''
        }; làm thêm ${autoFlowSummary.extAttempted}/${autoFlowSummary.extTotal} câu mở rộng tự chọn.`;

        a.allStationFlow.forEach((st, idx) => {
          const cq = st.coreQuestion;
          const cAns = (sub.answers?.[cq.id] ?? '').trim();
          if (!cAns || (cq.kind === 'mcq' && cAns !== flowKey[cq.id]?.correct)) {
            wrongQuestions.push({
              question: `Trạm ${idx + 1} SGK: ${cq.text}`,
              chosen: cAns || '(bỏ trống)',
              correct: flowKey[cq.id]?.correct ?? 'Theo hướng dẫn SGK',
            });
          } else if (cq.kind === 'text') {
            extraEssays.push({ prompt: `Trạm ${idx + 1} SGK: ${cq.text}`, answer: cAns });
          }
          st.extensionQuestions.forEach((eq, ei) => {
            const eAns = (sub.answers?.[eq.id] ?? '').trim();
            if (!eAns) return;
            if (eq.kind === 'mcq' && eAns !== flowKey[eq.id]?.correct) {
              wrongQuestions.push({
                question: `Trạm ${idx + 1} Mở rộng ${ei + 1}: ${eq.text}`,
                chosen: eAns,
                correct: flowKey[eq.id]?.correct ?? '?',
              });
            } else if (eq.kind === 'text') {
              extraEssays.push({ prompt: `Trạm ${idx + 1} Mở rộng ${ei + 1}: ${eq.text}`, answer: eAns });
            }
          });
        });
      } else {
        wrongQuestions = qs
          .filter((q) => sub.answers?.[q.id] !== k[q.id]?.correct)
          .map((q) => ({
            question: q.text,
            chosen: sub.answers?.[q.id] ?? '(bỏ trống)',
            correct: k[q.id]?.correct ?? '?',
          }));
        scorePercent = autoMcqGrade?.percent;
        mcqSummary = autoMcqGrade
          ? `Tự chấm trắc nghiệm: đúng ${autoMcqGrade.correct}/${autoMcqGrade.total} câu (${autoMcqGrade.percent}% — ${
              isPassed(autoMcqGrade.percent, a.passingScore) ? 'Đạt yêu cầu' : 'Chưa đạt ngưỡng chuẩn'
            })`
          : 'Bài không có phần trắc nghiệm';
      }

      const gradedEssays = a.essays.map((e) => ({
        prompt: e.prompt,
        answer: (sub.essays?.[e.id] ?? '').trim() || '(bỏ trống)',
        teacherScore: scores[e.id] !== undefined && !Number.isNaN(scores[e.id]) ? scores[e.id] : undefined,
        maxScore: e.maxScore,
      }));

      const essayAnswers = [...extraEssays, ...gradedEssays];
      const essayTotalSummary =
        a.essays.length > 0
          ? gradedEssayCount > 0
            ? `Giáo viên đã chấm tự luận: ${formatScoreVi(essayTotalNow)}/${formatScoreVi(essayMax)} điểm (${gradedEssayCount}/${a.essays.length} câu đã có điểm)`
            : `Bài có ${a.essays.length} câu tự luận (tối đa ${formatScoreVi(essayMax)} điểm, giáo viên chưa nhập điểm)`
          : undefined;

      const suggestion = await generatePersonalizedFeedbackAI({
        lessonTitle: a.lessonTitle || a.title,
        studentCode: `HS${formatStudentNumber(sub.number)}`,
        realLabel: sub.studentName,
        station: sub.station,
        scorePercent,
        mcqSummary,
        essayTotalSummary,
        teacherQuickNote: teacherQuickNote.trim() || undefined,
        wrongQuestions,
        essayAnswers,
      });
      setAiFb(suggestion);
      // Tự điền luôn vào ô nhận xét gửi học sinh để giáo viên xem/chỉnh nhanh rồi bấm Lưu gửi em
      setFeedback(buildCombinedFeedbackText(suggestion));
    } catch (e) {
      onError(getFriendlyErrorMessage(e, apiKeyManager.getProvider()));
    } finally {
      setAiFbBusy(false);
    }
  };

  const save = async () => {
    for (const e of a.essays) {
      const v = scores[e.id];
      if (v !== undefined && (v < 0 || v > e.maxScore)) return onError(`Điểm tự luận phải từ 0 đến ${e.maxScore}.`);
    }
    setSaving(true);
    setSavedNotice(null);
    try {
      await gradeSubmission(sub.id, scores, feedback);
      await onSaved();
      setSavedNotice(
        `✅ Đã lưu điểm và gửi nhận xét cho ${sub.studentName}. Học sinh mở trang Học sinh → Xem kết quả sẽ thấy ngay!`,
      );
    } catch (e) {
      onError(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  const retry = async () => {
    if (!window.confirm(`Xóa bài nộp của ${sub.studentName} để em làm lại?`)) return;
    try {
      await allowRetry(sub.id);
      await onSaved();
    } catch (e) {
      onError(friendlyError(e));
    }
  };

  return (
    <div className="space-y-3 text-sm">
      {/* Thanh quy trình 3 bước: Tự chấm trắc nghiệm -> GV chấm tự luận -> AI tạo nhận xét gửi HS */}
      <div className="grid grid-cols-1 gap-2 rounded-xl border border-teal-200 bg-teal-50/50 p-3 text-xs sm:grid-cols-3">
        <div className="rounded-lg bg-white px-3 py-2">
          <p className="font-bold text-slate-500">1. Trắc nghiệm (tự chấm)</p>
          <p className="mt-0.5 font-extrabold text-emerald-700">
            {isAllFlow && autoFlowSummary
              ? `✓ SGK: ${autoFlowSummary.coreCompleted}/${autoFlowSummary.coreTotal} trạm${
                  autoFlowSummary.extAttempted > 0 ? ` (+${autoFlowSummary.extAttempted} MR)` : ''
                }`
              : autoMcqGrade
                ? `✓ Đúng ${autoMcqGrade.correct}/${autoMcqGrade.total} (${autoMcqGrade.percent}%)`
                : 'Không có câu trắc nghiệm'}
          </p>
        </div>
        <div className="rounded-lg bg-white px-3 py-2">
          <p className="font-bold text-slate-500">2. Tự luận (GV chấm điểm)</p>
          <p className={`mt-0.5 font-extrabold ${gradedEssayCount > 0 ? 'text-indigo-700' : 'text-amber-700'}`}>
            {a.essays.length === 0
              ? 'Bài không có câu tự luận'
              : gradedEssayCount > 0
                ? `${formatScoreVi(essayTotalNow)}/${formatScoreVi(essayMax)} điểm (${gradedEssayCount}/${a.essays.length} câu)`
                : `Chưa nhập điểm (tối đa ${formatScoreVi(essayMax)})`}
          </p>
        </div>
        <div className="rounded-lg bg-white px-3 py-2">
          <p className="font-bold text-slate-500">3. AI tạo nhận xét & gửi HS</p>
          <p className={`mt-0.5 font-extrabold ${feedback.trim() ? 'text-teal-700' : 'text-slate-600'}`}>
            {feedback.trim() ? '✓ Đã có nội dung nhận xét' : 'Bấm nút AI bên dưới sau khi chấm'}
          </p>
        </div>
      </div>

      {isAllFlow && a.allStationFlow ? (
        <div className="space-y-2.5">
          {a.allStationFlow.map((st, idx) => {
            const cq = st.coreQuestion;
            const cAns = (sub.answers?.[cq.id] ?? '').trim();
            return (
              <div key={st.id} className="space-y-1.5 rounded-xl border border-teal-200 bg-white p-3">
                <p className="text-xs font-extrabold text-teal-900">
                  {STATION_EMOJI[st.tier]} Trạm {idx + 1}: {st.title}
                </p>
                <div className="rounded-lg border border-emerald-200 bg-emerald-50/40 p-2.5 text-xs">
                  <p className="font-bold text-emerald-950">★ Câu 1 SGK (bắt buộc): {cq.text}</p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-900">
                    <strong>HS làm:</strong> {cAns || <em className="text-slate-400">(chưa làm)</em>}
                  </p>
                  {flowKey[cq.id]?.correct && (
                    <p className="mt-0.5 text-emerald-800">
                      <strong>Đáp án mẫu:</strong> {flowKey[cq.id].correct}
                    </p>
                  )}
                </div>
                {st.extensionQuestions.map((eq, ei) => {
                  const eAns = (sub.answers?.[eq.id] ?? '').trim();
                  return (
                    <div key={eq.id} className="rounded-lg border border-dashed border-amber-300 bg-amber-50/40 p-2.5 text-xs">
                      <p className="font-bold text-amber-950">+ Câu mở rộng {ei + 1} (tự chọn): {eq.text}</p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-900">
                        <strong>HS làm:</strong>{' '}
                        {eAns || <em className="text-slate-400">(không làm — phần tự chọn)</em>}
                      </p>
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      ) : (
        qs.length > 0 && (
          <ol className="ml-5 list-decimal space-y-1">
            {qs.map((q) => {
              const ans = sub.answers?.[q.id];
              const ok = ans !== undefined && k[q.id]?.correct === ans;
              return (
                <li key={q.id}>
                  <span className="text-slate-800">{q.text}</span>{' '}
                  <span className={ok ? 'font-bold text-emerald-700' : 'font-bold text-rose-700'}>
                    — Em chọn: {ans ?? '(bỏ trống)'} {ok ? '✓' : `✗ (đúng: ${k[q.id]?.correct ?? '?'})`}
                  </span>
                </li>
              );
            })}
          </ol>
        )
      )}
      {a.essays.map((e, i) => (
        <div key={e.id} className="rounded-lg border border-slate-200 bg-white p-3">
          <p className="text-xs font-bold text-slate-600">
            Tự luận {i + 1}: {e.prompt}
          </p>
          <p className="mt-1 whitespace-pre-wrap text-slate-900">
            {sub.essays?.[e.id] || <em className="text-slate-400">(bỏ trống)</em>}
          </p>
          <label className="mt-2 inline-flex items-center gap-2 text-xs font-bold text-slate-600">
            Điểm giáo viên chấm (tối đa {e.maxScore}):
            <input
              type="number"
              min={0}
              max={e.maxScore}
              step={0.25}
              className="w-24 rounded-lg border border-slate-300 px-2 py-1"
              value={scores[e.id] ?? ''}
              onChange={(ev) => {
                const raw = ev.target.value;
                setScores((p) => {
                  const next = { ...p };
                  if (raw === '') {
                    delete next[e.id];
                  } else {
                    next[e.id] = Number(raw);
                  }
                  return next;
                });
              }}
            />
          </label>
        </div>
      ))}

      {/* Bước 3 — AI 5: Đọc kết quả tự chấm trắc nghiệm + điểm tự luận GV vừa chấm -> tạo nhận xét gửi HS */}
      <div className="space-y-2.5 rounded-xl border-2 border-emerald-200 bg-emerald-50/50 p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-extrabold text-emerald-950">
              ✨ AI 5: Tạo nhận xét gửi {sub.studentName} từ điểm trắc nghiệm tự chấm & điểm tự luận vừa chấm
            </span>
            <p className="text-[11px] text-slate-600">
              Sau khi nhập điểm tự luận ở trên, bấm nút bên phải — AI tự viết lời nhận xét khích lệ sát điểm số và điền sẵn vào ô bên dưới để thầy/cô sửa nếu cần rồi gửi cho HS.
            </p>
          </div>
          <button
            type="button"
            disabled={aiFbBusy}
            onClick={() => void handleAiSuggestFeedback()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs hover:bg-emerald-700 disabled:opacity-60"
          >
            {aiFbBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <MessageSquareHeart className="h-3.5 w-3.5" />}
            {aiFbBusy ? 'AI đang soạn nhận xét...' : 'Nhờ AI tạo nhận xét gửi HS'}
          </button>
        </div>

        <input
          type="text"
          value={teacherQuickNote}
          onChange={(e) => setTeacherQuickNote(e.target.value)}
          placeholder="Ghi chú nhanh thêm cho AI (tùy chọn, VD: chữ viết sạch đẹp nhưng quên ghi đơn vị đo)..."
          className="min-h-[36px] w-full rounded-lg border border-emerald-200 bg-white px-3 text-xs text-slate-800 focus:border-emerald-500 focus:outline-none"
        />

        {aiFb && (
          <div className="space-y-1.5 rounded-xl border border-emerald-300 bg-white p-3 text-xs animate-fade-slide">
            <p className="text-slate-700">
              <strong>🌟 Điểm mạnh:</strong> {aiFb.strengths}
            </p>
            {aiFb.tailoredExplanation && (
              <p className="rounded-lg bg-teal-50 p-2 text-slate-900">
                <strong>💡 Lời giải thích sát lỗi sai:</strong> {aiFb.tailoredExplanation}
              </p>
            )}
            <p className="text-emerald-950">
              <strong>💬 Bản nhận xét đã điền sẵn bên dưới:</strong> {aiFb.encouragingFeedback}
            </p>
            <button
              type="button"
              onClick={() => setFeedback(buildCombinedFeedbackText(aiFb))}
              className="mt-1 inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-900 hover:bg-teal-100"
            >
              <CheckCircle2 className="h-3.5 w-3.5" /> Điền lại bản nhận xét của AI vào ô dưới
            </button>
          </div>
        )}
      </div>

      <label className="block text-xs font-bold text-slate-600">
        Nhận xét gửi học sinh (học sinh nhìn thấy ngay tại trang Học sinh → Xem kết quả)
        <textarea
          className={`${inputCls} mt-1`}
          rows={4}
          value={feedback}
          onChange={(e) => setFeedback(e.target.value)}
          placeholder="Bấm nút 'Nhờ AI tạo nhận xét gửi HS' ở trên hoặc tự gõ lời nhận xét cho em..."
          maxLength={1000}
        />
      </label>

      {savedNotice && (
        <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-950">
          {savedNotice}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" className={btn.primary} onClick={save} disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? 'Đang lưu & gửi…' : 'Lưu điểm & gửi nhận xét cho học sinh'}
        </button>
        <button type="button" className={btn.secondary} onClick={retry}>
          <RotateCcw className="h-4 w-4" /> Cho làm lại
        </button>
      </div>
    </div>
  );
};
