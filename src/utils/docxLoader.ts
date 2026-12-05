// Tích hợp bộ lõi đọc file Word (.docx) 100% client-side offline (hỗ trợ MathType, Equation 3.0, OMML, ảnh, đáp án gạch chân/tô đỏ).
// Nguồn thư viện nằm tại public/lib/ (đóng gói từ skill docx-katex-edu-game).

export interface ImportedDocxQuestion {
  type: 'mc' | 'tf' | 'short';
  stem: string;
  opts?: string[];
  ans?: number;
  st?: string[];
  truth?: boolean[];
  answer?: string;
  exp: string;
}

export interface DocxImportResult {
  questions: ImportedDocxQuestion[];
  images: Record<string, string>;
  text: string;
  stats: {
    mathtype: number;
    omml: number;
    mathFail: number;
    images: number;
    imgSkipped: number;
    warnings: string[];
  };
}

interface DocxWindow extends Window {
  JSZip?: unknown;
  CFB?: unknown;
  MTEF2TeX?: unknown;
  DocxImport?: {
    importDocx: (
      buf: ArrayBuffer,
      deps: {
        JSZip: unknown;
        CFB: unknown;
        MTEF2TeX: unknown;
        DOMParser: typeof DOMParser;
      },
    ) => Promise<DocxImportResult>;
  };
  katex?: unknown;
  renderMathInElement?: (el: HTMLElement, options: Record<string, unknown>) => void;
}

const loadedScripts = new Map<string, Promise<void>>();

export function loadPublicScript(src: string, isReady?: () => boolean): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  if (isReady?.()) return Promise.resolve();
  const existing = loadedScripts.get(src);
  if (existing) return existing;

  const p = new Promise<void>((resolve, reject) => {
    const domScript = document.querySelector<HTMLScriptElement>(`script[src="${src}"]`);
    if (domScript) {
      if (isReady?.() || domScript.dataset.loaded === '1') {
        resolve();
        return;
      }
      domScript.addEventListener(
        'load',
        () => {
          domScript.dataset.loaded = '1';
          resolve();
        },
        { once: true },
      );
      domScript.addEventListener(
        'error',
        () => {
          loadedScripts.delete(src);
          reject(new Error(`Không tải được thư viện ${src}`));
        },
        { once: true },
      );
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.onload = () => {
      s.dataset.loaded = '1';
      resolve();
    };
    s.onerror = () => {
      loadedScripts.delete(src);
      reject(new Error(`Không tải được thư viện ${src}`));
    };
    document.head.appendChild(s);
  });
  loadedScripts.set(src, p);
  return p;
}

export async function ensureKatexLoaded(): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  const w = window as unknown as DocxWindow;
  if (w.katex && w.renderMathInElement) return true;
  try {
    await loadPublicScript('/katex/katex.min.js', () => Boolean(w.katex));
    await loadPublicScript('/katex/auto-render.min.js', () => Boolean(w.renderMathInElement));
    return Boolean(w.katex && w.renderMathInElement);
  } catch {
    return false;
  }
}

export async function importDocxQuestionsFile(file: File): Promise<DocxImportResult> {
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.doc') && !lower.endsWith('.docx')) {
    throw new Error('File định dạng .doc cũ chưa được hỗ trợ. Thầy/cô mở bằng Word → Lưu thành (.docx) rồi tải lại nhé.');
  }
  if (!lower.endsWith('.docx')) {
    throw new Error('Vui lòng chọn tệp bài tập Word định dạng .docx.');
  }
  const w = window as unknown as DocxWindow;
  if (!w.JSZip) await loadPublicScript('/lib/jszip.min.js');
  if (!w.CFB) await loadPublicScript('/lib/cfb.min.js');
  if (!w.MTEF2TeX) await loadPublicScript('/lib/mtef2tex.js');
  if (!w.DocxImport) await loadPublicScript('/lib/docx-import.js');

  if (!w.DocxImport) {
    throw new Error('Không khởi tạo được bộ đọc bài tập Word (.docx).');
  }
  const buf = await file.arrayBuffer();
  return w.DocxImport.importDocx(buf, {
    JSZip: w.JSZip,
    CFB: w.CFB,
    MTEF2TeX: w.MTEF2TeX,
    DOMParser: window.DOMParser,
  });
}
