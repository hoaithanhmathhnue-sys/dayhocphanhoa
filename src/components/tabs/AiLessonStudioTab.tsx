import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  FileText,
  FileUp,
  Loader2,
  Plus,
  Send,
  ShieldAlert,
  Sparkles,
  Wand2,
  X,
} from 'lucide-react';
import type {
  AiProvider,
  DifferentiatedLesson,
  Question,
  StationLevelQuestion,
  StationTier,
} from '../../types/education';
import {
  generateCustomMcqAI,
  generateDifferentiatedLessonAI,
  generateLeveledStationQuestionsAI,
  getFriendlyErrorMessage,
} from '../../services/geminiService';
import { importDocxQuestionsFile } from '../../utils/docxLoader';
import {
  formatFileSizeVi,
  loadLessonPlanFile,
  type LessonPlanAttachment,
} from '../../utils/lessonPlanFileLoader';
import { STATION_META } from '../../utils/scoring';
import { StationAuthoringPanel } from '../StationAuthoringPanel';

interface AiLessonStudioTabProps {
  activeLesson: DifferentiatedLesson;
  hasApiKey: boolean;
  provider: AiProvider;
  onOpenApiModal: () => void;
  onAddGeneratedLesson: (lesson: DifferentiatedLesson) => void;
  onUpdateActiveLesson: (updated: DifferentiatedLesson) => void;
  onApproveAndLaunch: () => void;
}

const QUICK_TOAN5_PRESETS = [
  {
    lessonCode: 'Bài 24',
    title: 'Phép nhân số thập phân với số tự nhiên',
    objectives:
      'Thực hiện được phép nhân số thập phân với số tự nhiên; giải bài toán thực tế tính chu vi mảnh vườn hoặc khối lượng các túi gạo.',
    contextIdea:
      'Mỗi can mật ong rừng U Minh chứa 1,25 lít. Tính lượng mật ong trong 3 can, 4 can.',
  },
  {
    lessonCode: 'Bài 26',
    title: 'Hình thang. Diện tích hình thang',
    objectives:
      'Nhận biết đặc điểm hình thang và tính được diện tích hình thang biết độ dài hai đáy và chiều cao.',
    contextIdea:
      'So sánh diện tích 3 thửa ruộng bậc thang hình thang ở Tây Bắc để chọn thửa ruộng thu hoạch được nhiều lúa nhất.',
  },
  {
    lessonCode: 'Bài 40',
    title: 'Tìm tỉ số phần trăm của hai số',
    objectives:
      'Biết cách tìm tỉ số phần trăm của hai số và vận dụng tính tỉ lệ cây trồng sống tốt hoặc tỉ lệ hoàn thành kế hoạch nhỏ.',
    contextIdea:
      'Phong trào Kế hoạch nhỏ của 3 tổ lớp 5A thu gom giấy vụn so với chỉ tiêu đề ra.',
  },
];

export const AiLessonStudioTab: React.FC<AiLessonStudioTabProps> = ({
  activeLesson,
  hasApiKey,
  provider,
  onOpenApiModal,
  onAddGeneratedLesson,
  onUpdateActiveLesson,
  onApproveAndLaunch,
}) => {
  const [lessonCode, setLessonCode] = useState('Bài 24');
  const [title, setTitle] = useState('Phép nhân số thập phân với số tự nhiên');
  const [objectivesInput, setObjectivesInput] = useState(
    'Thực hiện được phép nhân một số thập phân với một số tự nhiên; vận dụng giải bài toán thực tiễn.',
  );
  const [contextIdea, setContextIdea] = useState(
    'Ba thùng sữa tươi học đường có dung tích mỗi hộp khác nhau (0,25 lít; 0,5 lít; 1,25 lít) để chuẩn bị cho buổi dã ngoại lớp 5A.',
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [genNotice, setGenNotice] = useState<string | null>(null);

  // Tải lên file giáo án Word (.docx) hoặc PDF (.pdf) để AI đọc & phân tích trực tiếp
  const planFileRef = useRef<HTMLInputElement>(null);
  const [lessonPlanDoc, setLessonPlanDoc] = useState<LessonPlanAttachment | null>(null);
  const [planLoading, setPlanLoading] = useState(false);
  const [isDraggingPlan, setIsDraggingPlan] = useState(false);

  // AI 1: Tự tạo câu hỏi theo yêu cầu (cho từng Trạm 3 mức hoặc Quiz trắc nghiệm)
  const [customReq, setCustomReq] = useState(
    'Tạo câu hỏi về viết số thập phân có chữ số 0 giữ chỗ ở phần thập phân và phát hiện lỗi sai khi bỏ chữ số 0.',
  );
  const [customTargetStation, setCustomTargetStation] = useState<StationTier>('khoi-hanh');
  const [customMode, setCustomMode] = useState<'leveled-3' | 'mcq'>('leveled-3');
  const [customBusy, setCustomBusy] = useState(false);
  const [customNotice, setCustomNotice] = useState<string | null>(null);
  const [draftLeveled, setDraftLeveled] = useState<StationLevelQuestion[] | null>(null);
  const [draftMcqs, setDraftMcqs] = useState<
    { text: string; options: string[]; correct: string; explanation: string; hint?: string }[] | null
  >(null);

  // Nhập câu hỏi từ file Word (.docx) chuẩn MathType/OMML
  const docxRef = useRef<HTMLInputElement>(null);
  const [docxNotice, setDocxNotice] = useState<string | null>(null);

  const handleSelectLessonPlanFile = async (file?: File) => {
    if (!file) return;
    setPlanLoading(true);
    setErrorMsg(null);
    setGenNotice(null);
    try {
      const loaded = await loadLessonPlanFile(file);
      setLessonPlanDoc(loaded);
      // Tự điền sẵn thông tin bài học nếu phát hiện từ file giáo án (GV vẫn chỉnh sửa được)
      if (loaded.detectedMeta.lessonCode) setLessonCode(loaded.detectedMeta.lessonCode);
      if (loaded.detectedMeta.title) setTitle(loaded.detectedMeta.title);
      if (loaded.detectedMeta.objectives) {
        setObjectivesInput(loaded.detectedMeta.objectives);
      } else if (loaded.fileType === 'pdf') {
        setObjectivesInput('');
      }
      if (loaded.detectedMeta.contextIdea) {
        setContextIdea(loaded.detectedMeta.contextIdea);
      } else if (loaded.fileType === 'pdf') {
        setContextIdea('');
      }
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Không đọc được tệp giáo án.');
    } finally {
      setPlanLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!hasApiKey) {
      onOpenApiModal();
      return;
    }
    if (!lessonPlanDoc && (!title.trim() || !objectivesInput.trim())) {
      setErrorMsg('Vui lòng tải file giáo án (.docx / .pdf) hoặc nhập tên bài học và yêu cầu cần đạt trước khi gọi AI.');
      return;
    }

    setIsGenerating(true);
    setErrorMsg(null);
    setGenNotice(null);
    try {
      const newLesson = await generateDifferentiatedLessonAI({
        lessonCode: lessonCode.trim(),
        title: title.trim(),
        objectivesInput: objectivesInput.trim(),
        contextIdea: contextIdea.trim(),
        lessonPlanDoc,
      });
      onAddGeneratedLesson(newLesson);
      setLessonCode(newLesson.lessonCode);
      setTitle(newLesson.title);
      if (newLesson.objectives.length > 0) {
        setObjectivesInput(newLesson.objectives.join('\n'));
      }
      setGenNotice(
        lessonPlanDoc
          ? `✅ AI đã đọc xong giáo án "${lessonPlanDoc.fileName}" và tạo kịch bản "${newLesson.lessonCode}: ${newLesson.title}" với đủ 3 trạm phân hóa (Câu 1 SGK bắt buộc + Câu 2, Câu 3 mở rộng). Thầy/cô rà soát bên cột phải rồi bấm duyệt nhé!`
          : `✅ AI đã thiết kế xong kịch bản "${newLesson.lessonCode}: ${newLesson.title}" với đủ 3 trạm phân hóa. Thầy/cô kiểm duyệt bên cột phải nhé!`,
      );
    } catch (err) {
      if (err instanceof Error && err.message === 'MISSING_API_KEY') {
        onOpenApiModal();
      } else {
        setErrorMsg(getFriendlyErrorMessage(err, provider));
      }
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCustomQuestionGenerate = async () => {
    if (!hasApiKey) {
      onOpenApiModal();
      return;
    }
    if (!customReq.trim()) {
      setErrorMsg('Vui lòng nhập yêu cầu tạo câu hỏi cho AI.');
      return;
    }
    setCustomBusy(true);
    setErrorMsg(null);
    setCustomNotice(null);
    setDraftLeveled(null);
    setDraftMcqs(null);
    try {
      if (customMode === 'leveled-3') {
        const res = await generateLeveledStationQuestionsAI({
          lessonTitle: `${activeLesson.lessonCode}: ${activeLesson.title}`,
          stationName: STATION_META[customTargetStation].name,
          customRequirement: customReq.trim(),
        });
        if (res.length === 0) throw new Error('AI chưa trả về bộ 3 câu hỏi hợp lệ. Hãy bấm thử lại.');
        setDraftLeveled(res);
      } else {
        const res = await generateCustomMcqAI({
          lessonTitle: `${activeLesson.lessonCode}: ${activeLesson.title}`,
          customRequirement: customReq.trim(),
          station: customTargetStation,
          count: 3,
        });
        if (res.length === 0) throw new Error('AI chưa trả về câu hỏi trắc nghiệm hợp lệ. Hãy bấm thử lại.');
        setDraftMcqs(res);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error && err.message.startsWith('AI')
          ? err.message
          : getFriendlyErrorMessage(err, provider),
      );
    } finally {
      setCustomBusy(false);
    }
  };

  const handleApplyDraftLeveled = () => {
    if (!draftLeveled) return;
    onUpdateActiveLesson({
      ...activeLesson,
      stationTasks: {
        ...activeLesson.stationTasks,
        [customTargetStation]: {
          ...activeLesson.stationTasks[customTargetStation],
          leveledQuestions: draftLeveled,
        },
      },
    });
    setCustomNotice(
      `✅ Đã duyệt và gắn bộ 3 câu hỏi phân hóa (SGK → MR1 → MR2) vào ${STATION_META[customTargetStation].name} của bài "${activeLesson.lessonCode}"!`,
    );
    setDraftLeveled(null);
  };

  const handleApplyDraftMcqs = () => {
    if (!draftMcqs) return;
    const diff: 1 | 2 | 3 =
      customTargetStation === 'khoi-hanh' ? 1 : customTargetStation === 'tang-toc' ? 2 : 3;
    const added: Question[] = draftMcqs.map((q, idx) => ({
      id: `ai-custom-${Date.now()}-${idx}`,
      station: customTargetStation,
      text: q.text,
      type: 'multiple-choice',
      options: q.options,
      correctAnswer: q.correct,
      explanation: q.explanation,
      hint: q.hint,
      difficulty: diff,
    }));
    onUpdateActiveLesson({
      ...activeLesson,
      practiceQuestions: [...activeLesson.practiceQuestions, ...added],
    });
    setCustomNotice(
      `✅ Đã duyệt và thêm ${added.length} câu hỏi trắc nghiệm vào ${STATION_META[customTargetStation].name} (hiển thị ngay ở Bước 5 & Giao bài online)!`,
    );
    setDraftMcqs(null);
  };

  const handleImportDocx = async (file?: File) => {
    if (!file) return;
    setErrorMsg(null);
    setDocxNotice(null);
    try {
      const parsed = await importDocxQuestionsFile(file);
      const diff: 1 | 2 | 3 =
        customTargetStation === 'khoi-hanh' ? 1 : customTargetStation === 'tang-toc' ? 2 : 3;
      const mcQuestions: Question[] = [];
      for (const q of parsed.questions) {
        if (q.type === 'mc' && q.opts && q.opts.length >= 2) {
          const ansIdx = typeof q.ans === 'number' && q.ans >= 0 && q.ans < q.opts.length ? q.ans : 0;
          mcQuestions.push({
            id: `docx-${Date.now()}-${mcQuestions.length}`,
            station: customTargetStation,
            text: q.stem,
            type: 'multiple-choice',
            options: q.opts,
            correctAnswer: q.opts[ansIdx],
            explanation: q.exp || 'Giáo viên hướng dẫn chữa bài trực tiếp trên lớp.',
            difficulty: diff,
          });
        } else if (q.type === 'tf' && q.st && q.truth) {
          q.st.forEach((stmt, si) => {
            mcQuestions.push({
              id: `docx-tf-${Date.now()}-${mcQuestions.length}`,
              station: customTargetStation,
              text: `${q.stem}\n${String.fromCharCode(97 + si)}) ${stmt}`,
              type: 'true-false',
              options: ['Đúng', 'Sai'],
              correctAnswer: q.truth?.[si] ? 'Đúng' : 'Sai',
              explanation: q.exp || 'Kiểm tra lại quy tắc toán học đã học.',
              difficulty: diff,
            });
          });
        }
      }

      if (mcQuestions.length === 0) {
        setDocxNotice(
          `Đã đọc tệp "${file.name}" (${parsed.stats.mathtype} MathType, ${parsed.stats.omml} OMML) nhưng chưa nhận diện được câu trắc nghiệm A/B/C/D. Hãy kiểm tra định dạng Câu 1: ... A. ... B. ...`,
        );
        return;
      }

      onUpdateActiveLesson({
        ...activeLesson,
        practiceQuestions: [...activeLesson.practiceQuestions, ...mcQuestions],
      });
      setDocxNotice(
        `✅ Đã nhập ${mcQuestions.length} câu hỏi từ file Word "${file.name}" (${parsed.stats.mathtype} công thức MathType, ${parsed.stats.omml} OMML) vào ${STATION_META[customTargetStation].name}!`,
      );
    } catch (e) {
      setErrorMsg(e instanceof Error ? e.message : 'Không đọc được file Word (.docx).');
    }
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Cột trái: Form tạo mới bằng Gemini AI + AI 1 Tạo câu hỏi theo yêu cầu */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-600 to-emerald-500 text-white">
                <Wand2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Bước 2: Xưởng AI thiết kế bài dạy phân hóa
                </h2>
                <p className="text-xs text-slate-600">
                  Đẩy file giáo án (.docx, .pdf) hoặc nhập yêu cầu → Gemini phân tích & tạo 3 trạm phân hóa
                </p>
              </div>
            </div>

            {/* Khung đẩy file giáo án Word (.docx) hoặc PDF (.pdf) để AI đọc và phân tích trực tiếp */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDraggingPlan(true);
              }}
              onDragLeave={() => setIsDraggingPlan(false)}
              onDrop={(e) => {
                e.preventDefault();
                setIsDraggingPlan(false);
                void handleSelectLessonPlanFile(e.dataTransfer.files?.[0]);
              }}
              className={`mt-4 rounded-2xl border-2 border-dashed p-3.5 transition ${
                isDraggingPlan
                  ? 'border-teal-600 bg-teal-50'
                  : lessonPlanDoc
                    ? 'border-emerald-400 bg-emerald-50/60'
                    : 'border-teal-300 bg-teal-50/40'
              }`}
            >
              <input
                ref={planFileRef}
                type="file"
                accept=".docx,.pdf,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  void handleSelectLessonPlanFile(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />

              {!lessonPlanDoc ? (
                <div className="flex flex-col items-start justify-between gap-2.5 sm:flex-row sm:items-center">
                  <div className="space-y-0.5">
                    <p className="flex items-center gap-1.5 text-xs font-extrabold text-teal-950">
                      <FileText className="h-4 w-4 text-teal-700" />
                      Đẩy file giáo án (.docx, .pdf) để AI đọc & phân tích luôn
                    </p>
                    <p className="text-[11px] leading-relaxed text-slate-600">
                      Hỗ trợ giáo án Word (giữ công thức MathType/OMML & ảnh SGK) và giáo án PDF (kể cả bản scan). Kéo thả tệp vào đây hoặc bấm chọn tệp.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={planLoading}
                    onClick={() => planFileRef.current?.click()}
                    className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-xl bg-teal-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:bg-teal-700 disabled:opacity-60"
                  >
                    {planLoading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <FileUp className="h-3.5 w-3.5" />
                    )}
                    {planLoading ? 'Đang đọc tệp...' : 'Chọn giáo án (.docx, .pdf)'}
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-md bg-emerald-700 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                          {lessonPlanDoc.fileType === 'pdf' ? 'PDF' : 'Word .docx'}
                        </span>
                        <span className="truncate text-xs font-extrabold text-emerald-950">
                          {lessonPlanDoc.fileName}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500">
                          ({formatFileSizeVi(lessonPlanDoc.fileSizeBytes)})
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-emerald-900">
                        {lessonPlanDoc.fileType === 'pdf'
                          ? '✅ Đã sẵn sàng gửi file PDF trực tiếp cho Gemini AI đọc chữ, công thức & hình vẽ (kể cả trang scan). Có thể bấm nút phân tích ngay!'
                          : `✅ Đã đọc ${lessonPlanDoc.stats.charCount.toLocaleString('vi-VN')} ký tự · ${lessonPlanDoc.stats.imageCount} ảnh SGK · ${lessonPlanDoc.stats.mathtype + lessonPlanDoc.stats.omml} công thức toán.`}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => planFileRef.current?.click()}
                        className="rounded-lg border border-emerald-300 bg-white px-2 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-50"
                      >
                        Đổi tệp
                      </button>
                      <button
                        type="button"
                        onClick={() => setLessonPlanDoc(null)}
                        aria-label="Bỏ file giáo án"
                        className="rounded-lg border border-rose-200 bg-white p-1 text-rose-700 hover:bg-rose-50"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {lessonPlanDoc.extractedText && (
                    <details className="rounded-xl border border-emerald-200 bg-white/90 px-3 py-2">
                      <summary className="cursor-pointer text-[11px] font-bold text-slate-700">
                        Xem trước nội dung giáo án đã trích xuất
                      </summary>
                      <pre className="mt-1.5 max-h-36 overflow-y-auto whitespace-pre-wrap font-sans text-[11px] leading-relaxed text-slate-600">
                        {lessonPlanDoc.extractedText.slice(0, 1800)}
                        {lessonPlanDoc.extractedText.length > 1800 ? '\n...' : ''}
                      </pre>
                    </details>
                  )}
                </div>
              )}
            </div>

            {/* Gợi ý nhanh các bài Toán 5 KNTT */}
            <div className="mt-4">
              <span className="mb-1.5 block text-xs font-bold text-slate-600">
                ⚡ Chọn mẫu gợi ý nhanh (Toán 5 — Kết nối tri thức):
              </span>
              <div className="flex flex-wrap gap-1.5">
                {QUICK_TOAN5_PRESETS.map((p) => (
                  <button
                    key={p.lessonCode}
                    type="button"
                    onClick={() => {
                      setLessonCode(p.lessonCode);
                      setTitle(p.title);
                      setObjectivesInput(p.objectives);
                      setContextIdea(p.contextIdea);
                    }}
                    className="rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-xs font-semibold text-teal-900 transition hover:bg-teal-100"
                  >
                    {p.lessonCode}: {p.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 space-y-3.5">
              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Số hiệu bài
                  </label>
                  <input
                    type="text"
                    value={lessonCode}
                    onChange={(e) => setLessonCode(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div className="col-span-2">
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    Tên bài học Toán 5
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="min-h-[44px] w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-semibold focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Yêu cầu cần đạt cốt lõi của tiết học {lessonPlanDoc ? '(tùy chọn — AI tự đọc từ giáo án)' : ''}
                </label>
                <textarea
                  rows={3}
                  value={objectivesInput}
                  onChange={(e) => setObjectivesInput(e.target.value)}
                  placeholder={
                    lessonPlanDoc
                      ? 'Để trống để AI tự rút yêu cầu cần đạt từ file giáo án, hoặc ghi thêm nhấn mạnh riêng của thầy/cô...'
                      : 'Nhập yêu cầu cần đạt cốt lõi của tiết học...'
                  }
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Ý tưởng tình huống thực tế (để trống nếu muốn AI bám theo giáo án / tự sáng tạo)
                </label>
                <textarea
                  rows={2}
                  value={contextIdea}
                  onChange={(e) => setContextIdea(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-3 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-medium text-rose-900"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {genNotice && (
                <p className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs font-semibold text-emerald-950">
                  {genNotice}
                </p>
              )}

              <button
                type="button"
                disabled={isGenerating || planLoading}
                onClick={handleGenerate}
                className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-emerald-600 px-5 py-3 text-sm font-extrabold text-white shadow-md transition hover:from-teal-700 hover:to-emerald-700 disabled:opacity-60"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    {lessonPlanDoc
                      ? 'AI đang đọc giáo án & thiết kế 3 trạm phân hóa...'
                      : 'Đang thiết kế tình huống & câu hỏi 3 trạm...'}
                  </>
                ) : (
                  <>
                    <Sparkles className="h-5 w-5" />
                    {lessonPlanDoc
                      ? 'AI phân tích giáo án & tạo kịch bản 3 trạm phân hóa'
                      : 'Gemini AI thiết kế kịch bản phân hóa 3 trạm'}
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Thẻ AI 1: Tự tạo câu hỏi theo yêu cầu & nhập file Word (.docx) */}
          <div className="rounded-2xl border-2 border-indigo-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="flex items-center gap-1.5 text-base font-extrabold text-indigo-950">
                  <Sparkles className="h-4 w-4 text-amber-500" /> AI 1: Tự tạo câu hỏi theo yêu cầu
                </h3>
                <p className="text-xs text-slate-600">
                  Áp dụng trực tiếp cho bài đang mở: <strong>{activeLesson.lessonCode}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => docxRef.current?.click()}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-extrabold text-emerald-900 hover:bg-emerald-100"
              >
                <FileUp className="h-3.5 w-3.5" /> Nhập file Word (.docx)
              </button>
              <input
                ref={docxRef}
                type="file"
                accept=".docx"
                className="hidden"
                onChange={(e) => {
                  void handleImportDocx(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>

            {docxNotice && (
              <p className="mt-2.5 rounded-xl bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900">
                {docxNotice}
              </p>
            )}

            <div className="mt-3 space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <label className="text-xs font-bold text-slate-700">
                  Trạm mục tiêu:
                  <select
                    value={customTargetStation}
                    onChange={(e) => setCustomTargetStation(e.target.value as StationTier)}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold"
                  >
                    <option value="khoi-hanh">🌱 Trạm Khởi hành</option>
                    <option value="tang-toc">🚀 Trạm Tăng tốc</option>
                    <option value="but-pha">🌟 Trạm Bứt phá</option>
                  </select>
                </label>

                <label className="text-xs font-bold text-slate-700">
                  Kiểu câu hỏi cần AI tạo:
                  <select
                    value={customMode}
                    onChange={(e) => setCustomMode(e.target.value as 'leveled-3' | 'mcq')}
                    className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-bold"
                  >
                    <option value="leveled-3">3 câu 3 mức (SGK → MR1 → MR2)</option>
                    <option value="mcq">3 câu trắc nghiệm + giải thích</option>
                  </select>
                </label>
              </div>

              <textarea
                rows={3}
                value={customReq}
                onChange={(e) => setCustomReq(e.target.value)}
                placeholder="Nhập yêu cầu cụ thể cho AI (VD: Tạo 3 câu hỏi về đổi đơn vị đo khối lượng có số 0 giữ chỗ, gồm 1 câu cơ bản và 2 câu mở rộng...)"
                className="w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-indigo-500 focus:outline-none"
              />

              <button
                type="button"
                disabled={customBusy}
                onClick={() => void handleCustomQuestionGenerate()}
                className="flex min-h-[42px] w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                {customBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="h-4 w-4 text-amber-300" />
                )}
                {customBusy ? 'AI đang soạn câu hỏi theo yêu cầu...' : 'AI tạo câu hỏi theo yêu cầu của GV'}
              </button>

              {customNotice && (
                <p className="rounded-xl bg-emerald-50 p-2.5 text-xs font-bold text-emerald-900">
                  {customNotice}
                </p>
              )}

              {draftLeveled && (
                <div className="space-y-2 rounded-xl border-2 border-amber-300 bg-amber-50/70 p-3 text-xs animate-fade-slide">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-amber-950">
                      ✨ Bản nháp 3 câu hỏi AI tạo (GV kiểm tra trước khi gắn):
                    </span>
                    <button
                      type="button"
                      onClick={handleApplyDraftLeveled}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                    >
                      <Plus className="h-3.5 w-3.5" /> Duyệt & gắn vào {STATION_META[customTargetStation].name}
                    </button>
                  </div>
                  {draftLeveled.map((q) => (
                    <div key={q.id} className="rounded-lg border border-amber-200 bg-white p-2.5">
                      <p className="font-extrabold text-indigo-900">{q.label}</p>
                      <p className="mt-1 text-slate-800">{q.prompt}</p>
                      <p className="mt-1 text-[11px] text-emerald-800">
                        <strong>Đáp án:</strong> {q.expectedAnswer}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {draftMcqs && (
                <div className="space-y-2 rounded-xl border-2 border-amber-300 bg-amber-50/70 p-3 text-xs animate-fade-slide">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-extrabold text-amber-950">
                      ✨ Bản nháp {draftMcqs.length} câu trắc nghiệm AI tạo:
                    </span>
                    <button
                      type="button"
                      onClick={handleApplyDraftMcqs}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                    >
                      <Plus className="h-3.5 w-3.5" /> Duyệt & thêm vào bài học
                    </button>
                  </div>
                  {draftMcqs.map((q, idx) => (
                    <div key={idx} className="rounded-lg border border-amber-200 bg-white p-2.5">
                      <p className="font-bold text-slate-900">
                        Câu {idx + 1}: {q.text}
                      </p>
                      <p className="mt-1 text-[11px] text-emerald-800">
                        <strong>Đáp án đúng:</strong> {q.correct}
                      </p>
                      <p className="text-[11px] text-slate-600">{q.explanation}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Cột phải: Bàn Kiểm Duyệt Sư Phạm của Giáo Viên */}
        <div className="space-y-5 lg:col-span-7">
          <div className="rounded-2xl border-2 border-amber-300/80 bg-white p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-2.5">
                <Edit3 className="h-5 w-5 text-amber-600" />
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 md:text-lg">
                    Bàn thẩm định & điều chỉnh của giáo viên: {activeLesson.lessonCode} — {activeLesson.title}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Giáo viên giữ vai trò chủ đạo kiểm tra nội dung AI trước khi chiếu lên màn hình Tivi lớp học.
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                  activeLesson.isApprovedByTeacher
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-amber-100 text-amber-900'
                }`}
              >
                {activeLesson.isApprovedByTeacher ? (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Đã thẩm định sư phạm
                  </>
                ) : (
                  <>
                    <ShieldAlert className="h-4 w-4" /> Bản nháp AI — chờ GV duyệt
                  </>
                )}
              </span>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  📺 Câu hỏi tình huống trung tâm (chiếu chung cho cả lớp):
                </label>
                <textarea
                  rows={2}
                  value={activeLesson.centralQuestion}
                  onChange={(e) =>
                    onUpdateActiveLesson({
                      ...activeLesson,
                      centralQuestion: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3 text-sm font-bold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                />
              </div>

              {/* Khung soạn & đẩy file Word (.docx) chia mỗi bài SGK vào 1 trạm + mở rộng cho HS khá, giỏi */}
              <StationAuthoringPanel
                lesson={activeLesson}
                onChangeLesson={onUpdateActiveLesson}
                hasApiKey={hasApiKey}
                provider={provider}
                onOpenApiModal={onOpenApiModal}
              />

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={onApproveAndLaunch}
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-6 py-3 text-sm font-extrabold text-white shadow-md transition hover:from-amber-600 hover:to-orange-700"
                >
                  <Send className="h-4 w-4" />
                  Duyệt kịch bản & phát nhiệm vụ lên màn hình Tivi (sang Bước 3)
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
