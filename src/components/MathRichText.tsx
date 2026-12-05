import React, { useEffect, useRef } from 'react';
import { ensureKatexLoaded } from '../utils/docxLoader';

interface MathRichTextProps {
  content: string;
  images?: Record<string, string>;
  className?: string;
}

const HAS_MATH_RE = /(\$[^$]+\$|\\\([\s\S]+?\\\)|\\\[[\s\S]+?\\\])/;

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function toRichHtml(s: string, images: Record<string, string>): string {
  const imgTag = (id: string, cls: string) =>
    images[id]
      ? `<img class="qimg${cls}" src="${images[id]}" alt="Minh họa câu hỏi" />`
      : `<span class="inline-block rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-500">[hình minh họa]</span>`;

  const figs: string[] = [];
  const body = escapeHtml(s)
    .replace(/(^|\n)[ \t]*((?:\[\[img:\w+\]\][ \t]*)+)(?=\n|$)/g, (_, nl: string, toks: string) => {
      (toks.match(/\w+(?=\]\])/g) || []).forEach((id) => figs.push(imgTag(id, ' fig')));
      return nl;
    })
    .replace(/\[\[img:(\w+)\]\]/g, (_, id: string) => imgTag(id, ''))
    .replace(
      /`([^`\n]+)`/g,
      '<span class="rounded bg-slate-100 px-1.5 py-0.5 font-extrabold text-teal-950">$1</span>',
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
}) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.innerHTML = toRichHtml(content || '', images);
    if (!HAS_MATH_RE.test(content || '')) return;

    let cancelled = false;
    void ensureKatexLoaded().then((ok) => {
      if (cancelled || !ok || !ref.current) return;
      const w = window as unknown as {
        renderMathInElement?: (node: HTMLElement, opts: Record<string, unknown>) => void;
      };
      w.renderMathInElement?.(ref.current, {
        delimiters: [
          { left: '$$', right: '$$', display: true },
          { left: '\\[', right: '\\]', display: true },
          { left: '$', right: '$', display: false },
          { left: '\\(', right: '\\)', display: false },
        ],
        throwOnError: false,
        strict: 'ignore',
      });
    });
    return () => {
      cancelled = true;
    };
  }, [content, images]);

  return <div ref={ref} className={`whitespace-pre-line ${className}`} />;
};
