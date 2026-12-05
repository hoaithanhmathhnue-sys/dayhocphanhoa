import React, { useEffect, useRef } from 'react';
import { ensureKatexLoaded } from '../utils/docxLoader';

interface MathRichTextProps {
  content: string;
  images?: Record<string, string>;
  className?: string;
  inline?: boolean;
}

const HAS_MATH_RE = /(\$[^$]+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/;
const MATH_SEGMENT_RE = /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\\\([\s\S]+?\\\)|\$[^$\n]+?\$)/g;

const KATEX_RENDER_OPTIONS = {
  delimiters: [
    { left: '$$', right: '$$', display: true },
    { left: '\\[', right: '\\]', display: true },
    { left: '$', right: '$', display: false },
    { left: '\\(', right: '\\)', display: false },
  ],
  throwOnError: false,
  strict: 'ignore',
};

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Chuẩn hóa chuỗi công thức toán trước khi đưa qua KaTeX để hiển thị đẹp chuẩn SGK Toán 5:
 * - Gộp hỗn số viết tách kiểu `3 $\frac{2}{10}$` thành `$3\dfrac{2}{10}$` (kể cả dữ liệu đã lưu trước đó).
 * - Nâng `\frac{...}{...}` trong inline math lên `\dfrac{...}{...}` để tử số & mẫu số to rõ, không bị co nhỏ li ti.
 * - Thêm khoảng thoáng cho danh sách phân số ngăn cách bằng `;\ ` và định dạng số 1 000 chuẩn tiếng Việt (`1\,000`).
 */
export function normalizeMathMarkup(raw: string): string {
  if (!raw) return '';
  let text = raw
    // Chuẩn hóa lỗi gõ thừa dấu gạch chéo kép (ví dụ \\frac) thành \frac
    .replace(/\\\\(d?frac|times|div|cdot|le|ge|neq)\b/g, '\\$1')
    // Gộp hỗn số dạng: 3 $\frac{2}{10}$ -> $3\frac{2}{10}$
    .replace(/(\b\d+)\s+\$(\\d?frac\{[^{}]+\}\{[^{}]+\})\$/g, (_, whole: string, frac: string) => `$${whole}${frac}$`);

  // Nâng \frac -> \dfrac và tinh chỉnh khoảng cách bên trong từng đoạn công thức KaTeX
  text = text.replace(MATH_SEGMENT_RE, (seg) =>
    seg
      .replace(/(^|[^a-zA-Z\\])\\frac\{/g, '$1\\dfrac{')
      .replace(/;\\\s+/g, ';\\; ')
      .replace(/\{1000\}/g, '{1\\,000}')
      .replace(/\{1 000\}/g, '{1\\,000}')
      .replace(/\{1675\}/g, '{1\\,675}'),
  );

  return text;
}

function toRichHtml(s: string, images: Record<string, string>): string {
  const imgTag = (id: string, cls: string) =>
    images[id]
      ? `<img class="qimg${cls}" src="${images[id]}" alt="Minh họa câu hỏi" />`
      : `<span class="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">[hình minh họa]</span>`;

  const figs: string[] = [];
  const normalized = normalizeMathMarkup(s);
  const body = escapeHtml(normalized)
    .replace(/(^|\n)[ \t]*((?:\[\[img:\w+\]\][ \t]*)+)(?=\n|$)/g, (_, nl: string, toks: string) => {
      (toks.match(/\w+(?=\]\])/g) || []).forEach((id) => figs.push(imgTag(id, ' fig')));
      return nl;
    })
    .replace(/\[\[img:(\w+)\]\]/g, (_, id: string) => imgTag(id, ''))
    .replace(
      /`([^`\n]+)`/g,
      '<span class="inline-block rounded-md border border-teal-200/80 bg-teal-50/80 px-1.5 py-0.5 font-extrabold text-teal-950">$1</span>',
    )
    .replace(/\n{2,}/g, '\n')
    .replace(/^\n+|\n+$/g, '');

  return figs.join('') + body;
}

/**
 * Hiển thị văn bản có công thức toán KaTeX ($...$, $$...$$, \(...\), \[...\])
 * và ảnh minh họa [[img:id]] an toàn (chống XSS).
 */
export const MathRichText: React.FC<MathRichTextProps> = ({
  content,
  images = {},
  className = '',
  inline = false,
}) => {
  const divRef = useRef<HTMLDivElement>(null);
  const spanRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = inline ? spanRef.current : divRef.current;
    if (!el) return;
    const normalized = normalizeMathMarkup(content || '');
    el.innerHTML = toRichHtml(content || '', images);
    if (!HAS_MATH_RE.test(normalized)) return;

    const w = window as unknown as {
      katex?: unknown;
      renderMathInElement?: (node: HTMLElement, opts: Record<string, unknown>) => void;
    };
    // Render đồng bộ ngay lập tức nếu KaTeX đã sẵn sàng (không nháy chữ thô)
    if (w.katex && w.renderMathInElement) {
      w.renderMathInElement(el, KATEX_RENDER_OPTIONS);
      return;
    }

    let cancelled = false;
    void ensureKatexLoaded().then((ok) => {
      const target = inline ? spanRef.current : divRef.current;
      if (cancelled || !ok || !target) return;
      w.renderMathInElement?.(target, KATEX_RENDER_OPTIONS);
    });
    return () => {
      cancelled = true;
    };
  }, [content, images, inline]);

  if (inline) {
    return <span ref={spanRef} className={`math-rich-root whitespace-pre-line ${className}`} />;
  }
  return <div ref={divRef} className={`math-rich-root whitespace-pre-line ${className}`} />;
};
