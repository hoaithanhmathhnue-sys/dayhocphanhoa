// Đọc và trích xuất thông tin từ file giáo án Word (.docx) hoặc PDF (.pdf)
// để gửi vào Gemini AI thiết kế kịch bản dạy học phân hóa 3 trạm (Bước 2).
import { importDocxQuestionsFile } from './docxLoader';

export const MAX_LESSON_PLAN_PDF_BYTES = 15 * 1024 * 1024; // 15 MB an toàn cho inlineData Gemini
export const MAX_LESSON_PLAN_DOCX_BYTES = 20 * 1024 * 1024; // 20 MB
export const MAX_EXTRACTED_PLAN_CHARS = 28_000;

export interface LessonPlanAttachment {
  fileName: string;
  fileType: 'docx' | 'pdf';
  fileSizeBytes: number;
  /** Nội dung văn bản trích xuất từ .docx (giữ công thức toán dạng LaTeX). */
  extractedText?: string;
  /** Dữ liệu base64 thuần (không kèm prefix data:...) của file .pdf gửi multimodal cho Gemini. */
  pdfBase64?: string;
  /** Các hình ảnh bài tập SGK trích xuất từ file .docx (data URLs). */
  extractedImages: string[];
  stats: {
    charCount: number;
    imageCount: number;
    mathtype: number;
    omml: number;
  };
  /** Gợi ý thông tin bài học rút tự động từ tên file hoặc nội dung giáo án. */
  detectedMeta: {
    lessonCode?: string;
    title?: string;
    objectives?: string;
    contextIdea?: string;
  };
}

export function formatFileSizeVi(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1).replace('.', ',')} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2).replace('.', ',')} MB`;
}

function cleanLine(s: string): string {
  return s.replace(/\[\[img:[^\]]+\]\]/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Rút nhanh thông tin nhận diện (số hiệu bài, tên bài, yêu cầu cần đạt, ý tưởng khởi động)
 * từ nội dung văn bản giáo án (.docx) hoặc từ tên tệp (.pdf/.docx).
 */
export function extractLessonMetadataFromText(
  rawText: string,
  fileName = '',
): LessonPlanAttachment['detectedMeta'] {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map(cleanLine)
    .filter(Boolean);

  let lessonCode: string | undefined;
  let title: string | undefined;

  // 1. Tìm dòng "Bài XX: Tên bài" trong 25 dòng đầu giáo án
  for (const line of lines.slice(0, 25)) {
    const m = line.match(
      /^(?:[IVX\d.\-*#•]+\s*)?(?:Tên\s*bài\s*[:\-–—]\s*)?(Bài\s*\d+(?:\s*\([^)]+\))?)\s*[:.\-–—]\s*(.{3,140})$/i,
    );
    if (m) {
      lessonCode = m[1].replace(/\s+/g, ' ').trim();
      title = m[2].replace(/\s*\(Tiết\s*\d+\)\s*$/i, (t) => ` ${t.trim()}`).trim();
      break;
    }
    const mOnlyCode = line.match(/^(Bài\s*\d+(?:\s*\(Tiết\s*\d+\))?)$/i);
    if (mOnlyCode && !lessonCode) {
      lessonCode = mOnlyCode[1].trim();
    }
  }

  // Fallback lấy từ tên tệp (hữu ích đặc biệt khi đẩy file PDF!)
  if (!lessonCode || !title) {
    const stem = fileName
      .replace(/\.(docx|pdf)$/i, '')
      .replace(/[_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
    const mFile = stem.match(/(Bài\s*\d+|Bai\s*\d+)(?:\s*[:.\-–—]?\s*(.+))?/i);
    if (mFile) {
      if (!lessonCode) {
        lessonCode = mFile[1].replace(/^bai/i, 'Bài').replace(/\s+/g, ' ').trim();
      }
      if (!title && mFile[2]?.trim()) {
        title = mFile[2].trim();
      }
    } else if (!title && stem.length >= 4) {
      title = stem;
    }
  }

  // 2. Rút gọn phần Yêu cầu cần đạt / Mục tiêu
  let objectives: string | undefined;
  const objIdx = lines.findIndex((l) =>
    /^(?:[IVX\d.]+\s*)?(?:Yêu\s*cầu\s*cần\s*đạt|Mục\s*tiêu)\b/i.test(l),
  );
  if (objIdx >= 0) {
    const collected: string[] = [];
    for (let i = objIdx + 1; i < Math.min(lines.length, objIdx + 12); i++) {
      const l = lines[i];
      if (/^(?:II|III|IV|2|3|B)\s*[.)]\s*(?:Đồ\s*dùng|Chuẩn\s*bị|Thiết\s*bị|Các\s*hoạt\s*động|Tiến\s*trình)/i.test(l)) {
        break;
      }
      if (/^(?:2\.\s*Năng\s*lực|3\.\s*Phẩm\s*chất)/i.test(l) && collected.length >= 2) {
        break;
      }
      collected.push(l);
      if (collected.join(' ').length > 420) break;
    }
    if (collected.length > 0) {
      objectives = collected.join('\n').slice(0, 500).trim();
    }
  }

  // 3. Rút gọn ý tưởng Khởi động / Khám phá (nếu có)
  let contextIdea: string | undefined;
  const startIdx = lines.findIndex((l) =>
    /(?:Hoạt\s*động\s*1|Khởi\s*động|Khám\s*phá|Tình\s*huống\s*xuất\s*phát)/i.test(l),
  );
  if (startIdx >= 0) {
    const collected: string[] = [];
    for (let i = startIdx + 1; i < Math.min(lines.length, startIdx + 6); i++) {
      const l = lines[i];
      if (/^(?:Hoạt\s*động\s*2|Luyện\s*tập|Thực\s*hành)/i.test(l)) break;
      collected.push(l);
      if (collected.join(' ').length > 260) break;
    }
    if (collected.length > 0) {
      contextIdea = collected.join(' ').slice(0, 320).trim();
    }
  }

  return { lessonCode, title, objectives, contextIdea };
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function readFileAsBase64(file: File): Promise<string> {
  if (typeof file.arrayBuffer === 'function') {
    return file.arrayBuffer().then(arrayBufferToBase64);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const res = String(reader.result || '');
      const comma = res.indexOf(',');
      resolve(comma >= 0 ? res.slice(comma + 1) : res);
    };
    reader.onerror = () => reject(new Error('Không đọc được nội dung tệp PDF.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Đọc file giáo án .docx hoặc .pdf trực tiếp trên trình duyệt.
 * - .docx: giải nén đọc chữ, bảng biểu, MathType/OMML (sang LaTeX) và hình ảnh minh họa SGK.
 * - .pdf: mã hóa base64 an toàn để gửi multimodal cho Gemini AI đọc trực tiếp (kể cả bản scan).
 */
export async function loadLessonPlanFile(file: File): Promise<LessonPlanAttachment> {
  const lowerName = file.name.toLowerCase();
  const isPdf = lowerName.endsWith('.pdf') || file.type === 'application/pdf';
  const isDocx =
    lowerName.endsWith('.docx') ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

  if (!isPdf && !isDocx) {
    throw new Error(
      'Định dạng tệp chưa được hỗ trợ. Thầy/cô vui lòng chọn file giáo án Word (.docx) hoặc PDF (.pdf).',
    );
  }

  if (isPdf) {
    if (file.size === 0) {
      throw new Error('File PDF đang trống. Thầy/cô vui lòng kiểm tra lại tệp giáo án.');
    }
    if (file.size > MAX_LESSON_PLAN_PDF_BYTES) {
      throw new Error(
        `File PDF vượt quá giới hạn 15 MB (hiện tại ${formatFileSizeVi(file.size)}). Hãy nén nhẹ file PDF hoặc tách riêng tiết dạy trước khi tải lên.`,
      );
    }
    const pdfBase64 = await readFileAsBase64(file);
    const detectedMeta = extractLessonMetadataFromText('', file.name);
    return {
      fileName: file.name,
      fileType: 'pdf',
      fileSizeBytes: file.size,
      pdfBase64,
      extractedImages: [],
      stats: {
        charCount: 0,
        imageCount: 0,
        mathtype: 0,
        omml: 0,
      },
      detectedMeta,
    };
  }

  // File Word (.docx)
  if (file.size > MAX_LESSON_PLAN_DOCX_BYTES) {
    throw new Error(
      `File Word vượt quá giới hạn 20 MB (hiện tại ${formatFileSizeVi(file.size)}). Hãy tách riêng tiết dạy rồi tải lên nhé.`,
    );
  }

  const parsed = await importDocxQuestionsFile(file);
  const rawText = (parsed.text || '').trim();
  if (!rawText) {
    throw new Error(
      'Không trích xuất được nội dung chữ trong file Word này. Nếu giáo án chỉ chứa ảnh chụp, thầy/cô hãy xuất sang PDF rồi tải lên để AI đọc trực tiếp hình ảnh nhé.',
    );
  }

  const trimmedText =
    rawText.length > MAX_EXTRACTED_PLAN_CHARS
      ? `${rawText.slice(0, MAX_EXTRACTED_PLAN_CHARS)}\n\n[... Đã lược bớt phần cuối do giáo án quá dài ...]`
      : rawText;

  // Giữ tối đa 6 ảnh nhỏ gọn (<= 600KB mỗi ảnh) để có thể tự gắn vào 3 trạm SGK
  const extractedImages = Object.values(parsed.images ?? {})
    .filter((u) => typeof u === 'string' && u.startsWith('data:image/') && u.length <= 600_000)
    .slice(0, 6);

  const detectedMeta = extractLessonMetadataFromText(rawText, file.name);

  return {
    fileName: file.name,
    fileType: 'docx',
    fileSizeBytes: file.size,
    extractedText: trimmedText,
    extractedImages,
    stats: {
      charCount: rawText.length,
      imageCount: extractedImages.length,
      mathtype: parsed.stats.mathtype,
      omml: parsed.stats.omml,
    },
    detectedMeta,
  };
}
