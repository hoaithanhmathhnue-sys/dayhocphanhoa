import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Download,
  FileUp,
  ImagePlus,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type {
  AiProvider,
  DifferentiatedLesson,
  StationLevelQuestion,
  StationTier,
} from '../types/education';
import { compressImage } from '../services/lessonStore';
import {
  generateExtensionsFromCoreQuestionAI,
  getFriendlyErrorMessage,
} from '../services/geminiService';
import { resolveStationLeveledQuestions } from '../utils/classroomWorkflow';
import { STATION_META } from '../utils/scoring';
import {
  downloadThreeStationWordTemplate,
  importThreeStationsFromDocxFile,
} from '../utils/stationDocxParser';

interface StationAuthoringPanelProps {
  lesson: DifferentiatedLesson;
  onChangeLesson: (updated: DifferentiatedLesson) => void;
  hasApiKey?: boolean;
  provider?: AiProvider;
  onOpenApiModal?: () => void;
}

const TIERS: StationTier[] = ['khoi-hanh', 'tang-toc', 'but-pha'];

const TAB_TITLES: Record<StationTier, string> = {
  'khoi-hanh': 'Trạm 1 · Khởi hành (Bài 1 SGK)',
  'tang-toc': 'Trạm 2 · Tăng tốc (Bài 2 SGK)',
  'but-pha': 'Trạm 3 · Bứt phá (Bài 3 SGK)',
};

export const StationAuthoringPanel: React.FC<StationAuthoringPanelProps> = ({
  lesson,
  onChangeLesson,
  hasApiKey = false,
  provider = 'gemini',
  onOpenApiModal,
}) => {
  const [activeTier, setActiveTier] = useState<StationTier>('khoi-hanh');
  const [notice, setNotice] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [aiExtBusy, setAiExtBusy] = useState(false);
  const wordInputRef = useRef<HTMLInputElement>(null);

  const task = lesson.stationTasks[activeTier];
  const meta = STATION_META[activeTier];
  const leveled = resolveStationLeveledQuestions(task);
  const q1 = leveled.find((q) => q.level === 1) ?? leveled[0];
  const q2 = leveled.find((q) => q.level === 2) ?? leveled[1];
  const q3 = leveled.find((q) => q.level === 3) ?? leveled[2];

  const updateTask = (tier: StationTier, patch: Partial<typeof task>) => {
    onChangeLesson({
      ...lesson,
      stationTasks: {
        ...lesson.stationTasks,
        [tier]: {
          ...lesson.stationTasks[tier],
          ...patch,
        },
      },
    });
  };

  const updateLevelQ = (level: 1 | 2 | 3, patch: Partial<StationLevelQuestion>) => {
    const base = resolveStationLeveledQuestions(lesson.stationTasks[activeTier]);
    const next = base.map((item) => (item.level === level ? { ...item, ...patch } : item));
    const corePatch = level === 1 && patch.prompt !== undefined ? { corePrompt: patch.prompt } : {};
    updateTask(activeTier, { ...corePatch, leveledQuestions: next });
  };

  const handleUploadSgkImage = async (file?: File) => {
    if (!file) return;
    setErr(null);
    try {
      const dataUrl = await compressImage(file, 960, 0.85);
      updateTask(activeTier, {
        sgkImageUrl: dataUrl,
        sgkImageCaption: task.sgkImageCaption || `Bài tập SGK — ${meta.name}`,
      });
      setNotice(`Đã gắn ảnh bài tập SGK cho ${meta.name}.`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không tải được ảnh bài tập SGK.');
    }
  };

  const handleImportThreeStationWord = async (file?: File) => {
    if (!file) return;
    setErr(null);
    setNotice(null);
    try {
      const parsed = await importThreeStationsFromDocxFile(file);
      const nextStationTasks = { ...lesson.stationTasks };
      for (const tier of TIERS) {
        const block = parsed.stations[tier];
        if (!block) continue;
        const coreQ = block.questions.find((q) => q.level === 1);
        nextStationTasks[tier] = {
          ...nextStationTasks[tier],
          subtitle: block.heading || nextStationTasks[tier].subtitle,
          corePrompt: coreQ?.prompt || nextStationTasks[tier].corePrompt,
          sgkImageUrl: block.sgkImageUrl ?? nextStationTasks[tier].sgkImageUrl,
          sgkImageCaption: block.sgkImageCaption ?? nextStationTasks[tier].sgkImageCaption,
          leveledQuestions: block.questions,
        };
      }
      onChangeLesson({
        ...lesson,
        stationTasks: nextStationTasks,
      });
      const warnText = parsed.warnings.length > 0 ? ` Lưu ý: ${parsed.warnings.join(' ')}` : '';
      setNotice(
        `✅ Đã đẩy file "${file.name}" vào ${parsed.stationCount} trạm (${parsed.questionCount} câu hỏi, ${parsed.imageCount} ảnh SGK, ${parsed.stats.mathtype} MathType, ${parsed.stats.omml} OMML).${warnText}`,
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không đọc được tệp Word (.docx).');
    }
  };

  const handleDownloadTemplate = async () => {
    setErr(null);
    try {
      await downloadThreeStationWordTemplate();
      setNotice(
        '📥 Đã tải tệp mẫu "Mau_soan_3_tram_MathDiff5.docx". Thầy/cô dán bài tập SGK + câu mở rộng vào 3 trạm trong Word rồi đẩy ngược lại lên đây nhé!',
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không tạo được tệp Word mẫu.');
    }
  };

  const handleGenerateExtensionsAI = async () => {
    if (!hasApiKey) {
      if (onOpenApiModal) {
        onOpenApiModal();
      } else {
        setErr('Chưa cấu hình API Key Gemini. Hãy vào trang chủ → "Cấu hình API Key" trước khi dùng AI.');
      }
      return;
    }
    const coreText = (q1?.prompt || task.corePrompt || '').trim();
    if (!coreText) {
      setErr('Vui lòng nhập nội dung Câu 1 (bài tập SGK) trước khi nhờ AI tạo câu mở rộng.');
      return;
    }
    setAiExtBusy(true);
    setErr(null);
    setNotice(null);
    try {
      const extQs = await generateExtensionsFromCoreQuestionAI({
        lessonTitle: `${lesson.lessonCode}: ${lesson.title}`,
        stationName: meta.name,
        coreQuestionText: coreText,
      });
      if (extQs.length === 0) {
        throw new Error('AI chưa trả về câu mở rộng hợp lệ. Thầy/cô thử lại nhé.');
      }
      const nextLeveled: StationLevelQuestion[] = [
        q1,
        extQs.find((x) => x.level === 2) ?? q2,
        extQs.find((x) => x.level === 3) ?? q3,
      ];
      updateTask(activeTier, { leveledQuestions: nextLeveled });
      setNotice(
        `✨ AI 1 đã tạo xong Câu 2 (mở rộng 1) và Câu 3 (mở rộng 2) bám sát bài tập SGK của ${meta.name}. Thầy/cô rà soát và chỉnh sửa nếu cần nhé!`,
      );
    } catch (e) {
      setErr(
        e instanceof Error && e.message.startsWith('AI')
          ? e.message
          : getFriendlyErrorMessage(e, provider),
      );
    } finally {
      setAiExtBusy(false);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border-2 border-teal-200 bg-teal-50/30 p-4">
      {/* Đầu khung: giải thích mô hình 100% HS qua 3 trạm + 2 nút Word mẫu / Đẩy Word 3 trạm */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-teal-200/80 pb-3">
        <div>
          <h4 className="text-sm font-extrabold text-teal-950 md:text-base">
            📚 Chia mỗi bài tập SGK vào 1 trạm (100% HS qua đủ 3 trạm + mở rộng cho HS khá, giỏi)
          </h4>
          <p className="mt-0.5 text-xs text-slate-600">
            Trong mỗi trạm: <strong>Câu 1 (bài tập SGK) là bắt buộc</strong> để 100% HS (kể cả HS yếu) hoàn thành rồi sang trạm tiếp; <strong>Câu 2 & Câu 3 là mở rộng tự chọn</strong> cho HS làm nhanh xong trước.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleDownloadTemplate()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-100"
          >
            <Download className="h-3.5 w-3.5 text-teal-700" /> Tải file Word mẫu 3 trạm
          </button>

          <button
            type="button"
            onClick={() => wordInputRef.current?.click()}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs transition hover:bg-emerald-700"
          >
            <FileUp className="h-3.5 w-3.5" /> Đẩy file Word (.docx) vào 3 trạm
          </button>
          <input
            ref={wordInputRef}
            type="file"
            accept=".docx"
            className="hidden"
            onChange={(e) => {
              void handleImportThreeStationWord(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {err && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-900"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{err}</span>
        </div>
      )}
      {notice && (
        <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-950">
          {notice}
        </p>
      )}

      {/* 3 thẻ chọn trạm rộng rãi, không bị bóp hẹp */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="tablist">
        {TIERS.map((tier) => {
          const m = STATION_META[tier];
          const isCurrent = activeTier === tier;
          const hasImg = Boolean(lesson.stationTasks[tier].sgkImageUrl);
          return (
            <button
              key={tier}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => setActiveTier(tier)}
              className={`flex min-h-[46px] items-center justify-between rounded-xl border-2 px-3.5 py-2 text-left text-xs font-extrabold transition ${
                isCurrent
                  ? `${m.cardBorder} bg-gradient-to-r ${m.headerGradient} text-white shadow-sm`
                  : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
              }`}
            >
              <span>
                {m.emoji} {TAB_TITLES[tier]}
              </span>
              {hasImg && (
                <span
                  className={`rounded-md px-1.5 py-0.5 text-[10px] ${
                    isCurrent ? 'bg-white/25 text-white' : 'bg-teal-100 text-teal-800'
                  }`}
                >
                  Có ảnh SGK
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Nội dung trạm đang chọn */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4">
        {/* Khu vực A: CÂU 1 BẮT BUỘC (BÀI TẬP SGK — 100% HS HOÀN THÀNH) */}
        <div className="space-y-3 rounded-2xl border-2 border-emerald-300 bg-emerald-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-emerald-700 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                ★ Bắt buộc · 100% HS hoàn thành để chuyển trạm
              </span>
              <h5 className="mt-1 text-sm font-extrabold text-emerald-950">
                Câu 1 — Bài tập trong SGK tại {meta.name}
              </h5>
            </div>

            <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50">
              <ImagePlus className="h-3.5 w-3.5" />
              {task.sgkImageUrl ? 'Đổi ảnh đề bài SGK' : 'Tải ảnh đề bài SGK'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  void handleUploadSgkImage(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </label>
          </div>

          {task.sgkImageUrl && (
            <div className="relative rounded-xl border border-emerald-200 bg-white p-2">
              <img
                src={task.sgkImageUrl}
                alt={task.sgkImageCaption || `Đề bài SGK ${meta.name}`}
                className="mx-auto max-h-44 rounded-lg object-contain"
              />
              <button
                type="button"
                onClick={() => updateTask(activeTier, { sgkImageUrl: undefined })}
                className="absolute top-2 right-2 rounded-lg bg-white/90 px-2 py-0.5 text-[11px] font-bold text-rose-700 shadow"
              >
                Bỏ ảnh
              </button>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              Nội dung bài tập SGK (hỗ trợ công thức KaTeX như $\frac&#123;3&#125;&#123;10&#125;$):
            </label>
            <textarea
              rows={3}
              value={q1.prompt}
              onChange={(e) => updateLevelQ(1, { prompt: e.target.value })}
              placeholder="Nhập hoặc dán đề bài tập trong SGK cho trạm này..."
              className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-medium text-slate-900 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <input
              type="text"
              value={q1.hint ?? ''}
              onChange={(e) => updateLevelQ(1, { hint: e.target.value })}
              placeholder="Gợi ý dẫn dắt cho HS yếu/TB (không lộ đáp án)"
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs focus:border-emerald-600 focus:outline-none"
            />
            <input
              type="text"
              value={q1.expectedAnswer}
              onChange={(e) => updateLevelQ(1, { expectedAnswer: e.target.value })}
              placeholder="Đáp án / hướng dẫn chữa bài Câu 1"
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-xs focus:border-emerald-600 focus:outline-none"
            />
          </div>
        </div>

        {/* Khu vực B: CÂU MỞ RỘNG TỰ CHỌN CHO HS KHÁ, GIỎI LÀM XONG SỚM */}
        <div className="space-y-3 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-block rounded-full bg-amber-200 px-2.5 py-0.5 text-[11px] font-extrabold text-amber-950">
                + Mở rộng tự chọn · Dành cho HS làm nhanh xong trước (HS yếu không bắt buộc)
              </span>
              <h5 className="mt-1 text-sm font-extrabold text-slate-900">
                Câu 2 & Câu 3 — Mở rộng tư duy bám sát bài SGK ở trên
              </h5>
            </div>

            <button
              type="button"
              disabled={aiExtBusy}
              onClick={() => void handleGenerateExtensionsAI()}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-2xs transition hover:from-indigo-700 hover:to-teal-700 disabled:opacity-60"
            >
              {aiExtBusy ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              )}
              {aiExtBusy ? 'AI đang sinh câu mở rộng...' : 'AI 1: Tự tạo câu mở rộng 1 & 2 từ Câu 1 SGK'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {(
              [
                { q: q2, lv: 2 as const, title: 'Câu 2 — Mở rộng mức 1 (tự chọn)', cls: 'border-sky-200' },
                { q: q3, lv: 3 as const, title: 'Câu 3 — Mở rộng mức 2 (thử thách HS giỏi)', cls: 'border-amber-200' },
              ] as const
            ).map(({ q, lv, title, cls }) => (
              <div key={lv} className={`space-y-2 rounded-xl border ${cls} bg-white p-3`}>
                <p className="text-xs font-extrabold text-slate-900">{title}</p>
                <textarea
                  rows={3}
                  value={q.prompt}
                  onChange={(e) => updateLevelQ(lv, { prompt: e.target.value })}
                  placeholder={`Nội dung ${title}...`}
                  className="w-full rounded-lg border border-slate-300 p-2 text-xs text-slate-900 focus:border-indigo-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={q.hint ?? ''}
                  onChange={(e) => updateLevelQ(lv, { hint: e.target.value })}
                  placeholder="Gợi ý nhẹ (tùy chọn)"
                  className="min-h-[36px] w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
                <input
                  type="text"
                  value={q.expectedAnswer}
                  onChange={(e) => updateLevelQ(lv, { expectedAnswer: e.target.value })}
                  placeholder="Đáp án / hướng dẫn chữa bài"
                  className="min-h-[36px] w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs focus:border-indigo-500 focus:bg-white focus:outline-none"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Tùy chọn mở rộng cho trạm (phụ đề, gợi ý mở khóa từng bước trên Tivi, sản phẩm mong đợi) */}
        <details className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
          <summary className="cursor-pointer text-xs font-bold text-slate-700">
            Tùy chọn thêm cho {meta.name} (phụ đề, gợi ý mở khóa từng bước trên Tivi, lưu ý cho GV)
          </summary>
          <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">
                Phụ đề ngắn của trạm:
              </label>
              <input
                type="text"
                value={task.subtitle}
                onChange={(e) => updateTask(activeTier, { subtitle: e.target.value })}
                placeholder="Ví dụ: Bài tập 1 SGK — Đọc, viết số thập phân"
                className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-600">
                Sản phẩm mong đợi của nhóm:
              </label>
              <input
                type="text"
                value={task.expectedProduct}
                onChange={(e) => updateTask(activeTier, { expectedProduct: e.target.value })}
                placeholder="Ví dụ: Bảng nhóm hoàn thành Câu 1 SGK và trình bày cách làm"
                className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-[11px] font-bold text-slate-600">
                Gợi ý mở khóa từng bước trên Tivi (mỗi dòng 1 bước — không ghi sẵn đáp án cuối):
              </label>
              <textarea
                rows={2}
                value={task.progressiveHints.join('\n')}
                onChange={(e) =>
                  updateTask(activeTier, {
                    progressiveHints: e.target.value.split('\n'),
                  })
                }
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs text-slate-700 focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="mb-1 block text-[11px] font-bold text-slate-600">
                Lưu ý sư phạm cho giáo viên:
              </label>
              <input
                type="text"
                value={task.teacherGuidance}
                onChange={(e) => updateTask(activeTier, { teacherGuidance: e.target.value })}
                placeholder="Ví dụ: Cho HS yếu làm xong Câu 1 là sẵn sàng chuyển trạm; gọi HS khá, giỏi chia sẻ thêm Câu 2, 3"
                className="min-h-[38px] w-full rounded-lg border border-slate-300 bg-white px-2.5 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>
        </details>
      </div>
    </div>
  );
};
