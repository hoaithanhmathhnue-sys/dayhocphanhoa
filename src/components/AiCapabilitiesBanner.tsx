import React, { useState } from 'react';
import {
  Brain,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  MessageSquareHeart,
  SearchCheck,
  Sparkles,
  Target,
  Users,
  Wand2,
} from 'lucide-react';

interface AiCapabilitiesBannerProps {
  onJumpToTab: (tab: 'step-1' | 'step-2' | 'step-3' | 'step-4' | 'step-5') => void;
  hasApiKey: boolean;
  onOpenApiModal: () => void;
}

export const AiCapabilitiesBanner: React.FC<AiCapabilitiesBannerProps> = ({
  onJumpToTab,
  hasApiKey,
  onOpenApiModal,
}) => {
  const [expanded, setExpanded] = useState(false);

  const capabilities: {
    num: string;
    title: string;
    desc: string;
    where: string;
    icon: React.ReactNode;
    onClick: () => void;
  }[] = [
    {
      num: 'AI 1',
      title: 'Tự tạo câu hỏi theo yêu cầu',
      desc: 'Sinh 3 mức câu hỏi/trạm (SGK → MR1 → MR2) & câu trắc nghiệm theo đề bài GV yêu cầu.',
      where: 'Bước 2 · Giao bài online',
      icon: <Wand2 className="h-4 w-4 text-teal-700" />,
      onClick: () => onJumpToTab('step-2'),
    },
    {
      num: 'AI 2',
      title: 'Phân tích dữ liệu & đề xuất nhóm',
      desc: 'Ẩn danh dữ liệu HS, phân tích nhu cầu học tập và đề xuất nhóm hỗn hợp Giỏi – Khá – TB hoặc 3 trạm.',
      where: 'Bước 1',
      icon: <Users className="h-4 w-4 text-sky-700" />,
      onClick: () => onJumpToTab('step-1'),
    },
    {
      num: 'AI 3',
      title: 'Phân tích câu trả lời, nhận diện lỗi sai',
      desc: 'Đọc câu trả lời của nhóm/HS, gom cụm lỗi sai phổ biến (bỏ số 0, đổi đơn vị, giá trị hàng...).',
      where: 'Bước 3 · BTVN (BP 4)',
      icon: <SearchCheck className="h-4 w-4 text-rose-700" />,
      onClick: () => onJumpToTab('step-3'),
    },
    {
      num: 'AI 4',
      title: 'Đề xuất nội dung cần ôn tập',
      desc: 'Từ lỗ hổng kiến thức của lớp, đề xuất trọng tâm cần chốt lại và kế hoạch ôn tập tiết sau.',
      where: 'Bước 3 · Bước 5 · BTVN',
      icon: <ClipboardCheck className="h-4 w-4 text-amber-700" />,
      onClick: () => onJumpToTab('step-5'),
    },
    {
      num: 'AI 5',
      title: 'Giải thích & phản hồi theo lỗi từng HS',
      desc: 'Sinh lời giải thích trực quan đánh đúng chỗ hiểu nhầm và nhận xét khích lệ cho từng em.',
      where: 'Bước 3 · Bước 5 · BTVN',
      icon: <MessageSquareHeart className="h-4 w-4 text-emerald-700" />,
      onClick: () => onJumpToTab('step-5'),
    },
    {
      num: 'AI 6',
      title: 'Đề xuất bài tập tiếp theo theo kết quả',
      desc: 'Tự động thiết kế bộ bài tập tiếp nối phân hóa 3 trạm đánh đúng lỗi sai để luyện ngay hoặc giao về nhà.',
      where: 'Bước 5 · Giao bài online',
      icon: <Target className="h-4 w-4 text-indigo-700" />,
      onClick: () => onJumpToTab('step-5'),
    },
  ];

  return (
    <section
      aria-label="6 năng lực trí tuệ nhân tạo sư phạm"
      className="mx-auto mt-3 max-w-7xl px-4 md:px-6"
    >
      <div className="rounded-2xl border border-indigo-200/80 bg-gradient-to-r from-indigo-50/90 via-white to-teal-50/90 px-4 py-2.5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-600 text-white shadow-2xs">
              <Brain className="h-4 w-4" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-slate-900 md:text-sm">
                Trung tâm 6 năng lực AI sư phạm (nổi bật bản chất trí tuệ nhân tạo — Biện pháp 3)
              </p>
              <p className="text-[11px] text-slate-600">
                AI phân tích ẩn danh và đề xuất sư phạm · giáo viên thẩm định và quyết định — không chỉ là trình chiếu công nghệ.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!hasApiKey && (
              <button
                type="button"
                onClick={onOpenApiModal}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1.5 text-[11px] font-extrabold text-white hover:bg-rose-700"
              >
                <Sparkles className="h-3.5 w-3.5" /> Nhập API Key để bật 6 AI
              </button>
            )}
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-bold text-indigo-900 transition hover:bg-indigo-50"
            >
              {expanded ? (
                <>
                  Thu gọn <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Xem nhanh 6 chức năng AI <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {expanded && (
          <div className="mt-3 grid grid-cols-1 gap-2.5 border-t border-indigo-100 pt-3 sm:grid-cols-2 lg:grid-cols-3 animate-fade-slide">
            {capabilities.map((c) => (
              <button
                key={c.num}
                type="button"
                onClick={() => {
                  c.onClick();
                  setExpanded(false);
                }}
                className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-3 text-left transition hover:border-indigo-400 hover:shadow-xs"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                      {c.icon}
                      <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-extrabold text-indigo-900">
                        {c.num}
                      </span>
                      {c.title}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600">{c.desc}</p>
                </div>
                <span className="mt-2 text-[10px] font-bold text-teal-700">
                  → Mở tại: {c.where}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};
