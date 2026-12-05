// Bộ đọc file Word (.docx) theo cấu trúc 3 trạm (mỗi bài tập SGK = 1 trạm; mỗi trạm gồm Câu 1 SGK bắt buộc + Câu 2, Câu 3 mở rộng tự chọn)
// và công cụ xuất file Word mẫu 3 trạm chuẩn ngay trên trình duyệt.
import type { StationLevelQuestion, StationTier } from '../types/education';
import { importDocxQuestionsFile, loadPublicScript } from './docxLoader';

export interface ParsedStationBlock {
  tier: StationTier;
  heading: string;
  sgkImageUrl?: string;
  sgkImageCaption?: string;
  questions: StationLevelQuestion[];
}

export interface StationDocxImportResult {
  stations: Partial<Record<StationTier, ParsedStationBlock>>;
  stationCount: number;
  questionCount: number;
  imageCount: number;
  stats: {
    mathtype: number;
    omml: number;
  };
  warnings: string[];
}

const TIER_ORDER: StationTier[] = ['khoi-hanh', 'tang-toc', 'but-pha'];

const IMG_TOKEN_RE = /\[\[img:([^\]]+)\]\]/g;

function normalizeFold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function detectStationHeader(line: string): { tier: StationTier; heading: string } | null {
  const clean = line.replace(IMG_TOKEN_RE, '').trim();
  if (!clean || clean.length > 140) return null;
  const norm = normalizeFold(clean);

  // 1. Tiêu đề tường minh "Trạm 1 / Trạm 2 / Trạm 3" hoặc tên 3 trạm
  const mTramNum = norm.match(/^(?:[#*\-•]+\s*)?tram\s*(?:so\s*)?([123])(?:\b|[\s:.\-–—])/);
  if (mTramNum) {
    const idx = Number(mTramNum[1]) - 1;
    return { tier: TIER_ORDER[idx], heading: clean };
  }
  if (/^(?:[#*\-•]+\s*)?(?:tram\s*)?khoi\s*hanh(?:\b|[\s:.\-–—])/.test(norm)) {
    return { tier: 'khoi-hanh', heading: clean };
  }
  if (/^(?:[#*\-•]+\s*)?(?:tram\s*)?tang\s*toc(?:\b|[\s:.\-–—])/.test(norm)) {
    return { tier: 'tang-toc', heading: clean };
  }
  if (/^(?:[#*\-•]+\s*)?(?:tram\s*)?but\s*pha(?:\b|[\s:.\-–—])/.test(norm)) {
    return { tier: 'but-pha', heading: clean };
  }
  return null;
}

function detectExerciseAsStationHeader(line: string): { tier: StationTier; heading: string } | null {
  const clean = line.replace(IMG_TOKEN_RE, '').trim();
  if (!clean || clean.length > 140) return null;
  const norm = normalizeFold(clean);
  // Chỉ dùng fallback "Bài 1 / Bài 2 / Bài 3" nếu là dòng tiêu đề bài tập (không phải "Bài 10: Khái niệm...")
  const mBai = norm.match(/^(?:[#*\-•]+\s*)?bai\s*(?:tap\s*)?([123])(?:\s*[:.\-–—]|\s*\(sgk|\s*$)/);
  if (mBai) {
    const idx = Number(mBai[1]) - 1;
    return { tier: TIER_ORDER[idx], heading: clean };
  }
  return null;
}

function detectLevelStart(line: string): { level: 1 | 2 | 3; rest: string } | null {
  const clean = line.trim();
  const norm = normalizeFold(clean);

  // Câu 3 / Mở rộng 2 / Mở rộng mức 2 / Mức 3
  if (
    /^(?:[#*\-•]+\s*)?(?:cau\s*3|cau\s*mo\s*rong\s*(?:muc\s*)?2|mo\s*rong\s*(?:muc\s*)?2|muc\s*3|nang\s*cao\s*2)\b/.test(
      norm,
    )
  ) {
    const rest = clean
      .replace(
        /^(?:[#*\-•]+\s*)?(?:Câu\s*3|Câu\s*mở\s*rộng\s*(?:mức\s*)?2|Mở\s*rộng\s*(?:mức\s*)?2|Mức\s*3|Nâng\s*cao\s*2)(?:\s*\([^)]*\))?\s*[:.\-–—]?\s*/i,
        '',
      )
      .trim();
    return { level: 3, rest };
  }

  // Câu 2 / Mở rộng 1 / Mở rộng mức 1 / Mức 2 / Mở rộng (khi chưa ghi số)
  if (
    /^(?:[#*\-•]+\s*)?(?:cau\s*2|cau\s*mo\s*rong(?:\s*(?:muc\s*)?1)?|mo\s*rong(?:\s*(?:muc\s*)?1)?|muc\s*2|nang\s*cao(?:\s*1)?)\b/.test(
      norm,
    )
  ) {
    const rest = clean
      .replace(
        /^(?:[#*\-•]+\s*)?(?:Câu\s*2|Câu\s*mở\s*rộng(?:\s*(?:mức\s*)?1)?|Mở\s*rộng(?:\s*(?:mức\s*)?1)?|Mức\s*2|Nâng\s*cao(?:\s*1)?)(?:\s*\([^)]*\))?\s*[:.\-–—]?\s*/i,
        '',
      )
      .trim();
    return { level: 2, rest };
  }

  // Câu 1 / Bài tập SGK / Bắt buộc / Cơ bản / Mức 1
  if (
    /^(?:[#*\-•]+\s*)?(?:cau\s*1|bai\s*tap\s*(?:trong\s*)?sgk|bat\s*buoc|co\s*ban|muc\s*1)\b/.test(
      norm,
    )
  ) {
    const rest = clean
      .replace(
        /^(?:[#*\-•]+\s*)?(?:Câu\s*1|Bài\s*tập\s*(?:trong\s*)?SGK|Bắt\s*buộc|Cơ\s*bản|Mức\s*1)(?:\s*\([^)]*\))?\s*[:.\-–—]?\s*/i,
        '',
      )
      .trim();
    return { level: 1, rest };
  }

  return null;
}

function extractSubfield(
  line: string,
): { kind: 'hint' | 'answer' | 'peer'; text: string } | null {
  const norm = normalizeFold(line);
  if (/^(?:goi\s*y\s*hsg|hsg\s*ho\s*tro)\s*[:.\-–—]/.test(norm)) {
    return {
      kind: 'peer',
      text: line.replace(/^(?:Gợi\s*ý\s*HSG|HSG\s*hỗ\s*trợ)\s*[:.\-–—]\s*/i, '').trim(),
    };
  }
  if (/^(?:goi\s*y)\s*[:.\-–—]/.test(norm)) {
    return {
      kind: 'hint',
      text: line.replace(/^Gợi\s*ý\s*[:.\-–—]\s*/i, '').trim(),
    };
  }
  if (/^(?:dap\s*an|huong\s*dan|loi\s*giai|ket\s*qua)\s*[:.\-–—]/.test(norm)) {
    return {
      kind: 'answer',
      text: line.replace(/^(?:Đáp\s*án|Hướng\s*dẫn|Lời\s*giải|Kết\s*quả)\s*[:.\-–—]\s*/i, '').trim(),
    };
  }
  return null;
}

const DEFAULT_LABELS: Record<1 | 2 | 3, string> = {
  1: 'Câu 1 — Bài tập SGK (bắt buộc)',
  2: 'Câu 2 — Mở rộng mức 1 (tự chọn)',
  3: 'Câu 3 — Mở rộng mức 2 (tự chọn)',
};

const DEFAULT_PEER_TIPS: Record<1 | 2 | 3, string> = {
  1: 'HSG hỗ trợ bạn đọc kĩ đề SGK và hoàn thành chắc chắn Câu 1 để đủ điều kiện sang trạm tiếp theo.',
  2: 'Dành cho HS làm xong sớm Câu 1; HSG gợi ý cách giải thích rõ ràng (không làm hộ).',
  3: 'Thử thách tư duy cho HS khá, giỏi hoàn thành nhanh; nhóm thống nhất cách trình bày hay nhất.',
};

/**
 * Hàm thuần tách nội dung file Word đã đọc (gồm công thức LaTeX & ảnh [[img:...]]) thành tối đa 3 trạm phân hóa.
 * Mỗi trạm có: Câu 1 (bài tập SGK — bắt buộc 100% HS làm để qua trạm) + Câu 2, Câu 3 (mở rộng tự chọn cho HS khá, giỏi).
 */
export function parseStationsFromDocxText(
  rawText: string,
  images: Record<string, string> = {},
): StationDocxImportResult {
  const lines = rawText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // Kiểm tra xem tài liệu có dùng tiêu đề "Trạm 1 / Trạm 2 / Trạm 3" hay dùng "Bài 1 / Bài 2 / Bài 3"
  const hasExplicitStations = lines.some((l) => detectStationHeader(l) !== null);
  const headerDetector = hasExplicitStations ? detectStationHeader : detectExerciseAsStationHeader;

  const sections: { tier: StationTier; heading: string; lines: string[] }[] = [];
  let current: { tier: StationTier; heading: string; lines: string[] } | null = null;

  for (const line of lines) {
    const found = headerDetector(line);
    if (found) {
      // Nếu gặp lại cùng tier (ví dụ file chứa nhiều tiết), bỏ qua hoặc giữ phần đầu tiên nếu đã đủ 3 trạm
      if (sections.some((s) => s.tier === found.tier)) {
        if (sections.length >= 3) break;
      }
      current = { tier: found.tier, heading: found.heading, lines: [] };
      sections.push(current);
      continue;
    }
    if (current) {
      current.lines.push(line);
    }
  }

  const warnings: string[] = [];

  // Fallback nếu file không có tiêu đề Trạm 1/2/3 hay Bài 1/2/3 -> đưa toàn bộ vào Trạm 1 để GV chỉnh nhanh
  if (sections.length === 0 && lines.length > 0) {
    sections.push({
      tier: 'khoi-hanh',
      heading: 'Trạm 1 — Bài tập SGK',
      lines,
    });
    warnings.push(
      'File Word chưa có tiêu đề "Trạm 1 / Trạm 2 / Trạm 3" (hoặc "Bài 1 / Bài 2 / Bài 3"). Hệ thống tạm nạp vào Trạm 1 để thầy/cô điều chỉnh nhanh.',
    );
  }

  const stations: Partial<Record<StationTier, ParsedStationBlock>> = {};
  let totalQuestions = 0;
  let totalImages = 0;

  for (const sec of sections) {
    let stationImgUrl: string | undefined;
    const buckets: Record<
      1 | 2 | 3,
      { promptLines: string[]; hint?: string; answer?: string; peer?: string }
    > = {
      1: { promptLines: [] },
      2: { promptLines: [] },
      3: { promptLines: [] },
    };

    let activeLevel: 1 | 2 | 3 = 1;

    for (const rawLine of sec.lines) {
      // Trích ảnh đầu tiên trong trạm làm ảnh đề bài SGK của trạm
      let line = rawLine;
      const imgMatches = Array.from(rawLine.matchAll(IMG_TOKEN_RE));
      for (const m of imgMatches) {
        const imgId = m[1];
        if (!stationImgUrl && images[imgId]) {
          stationImgUrl = images[imgId];
          totalImages += 1;
        }
      }
      line = line.replace(IMG_TOKEN_RE, '').trim();
      if (!line) continue;

      const lvStart = detectLevelStart(line);
      if (lvStart) {
        activeLevel = lvStart.level;
        if (lvStart.rest) {
          buckets[activeLevel].promptLines.push(lvStart.rest);
        }
        continue;
      }

      const sub = extractSubfield(line);
      if (sub) {
        if (sub.kind === 'hint') {
          buckets[activeLevel].hint = [buckets[activeLevel].hint, sub.text].filter(Boolean).join(' ');
        } else if (sub.kind === 'answer') {
          buckets[activeLevel].answer = [buckets[activeLevel].answer, sub.text].filter(Boolean).join('\n');
        } else {
          buckets[activeLevel].peer = [buckets[activeLevel].peer, sub.text].filter(Boolean).join(' ');
        }
        continue;
      }

      buckets[activeLevel].promptLines.push(line);
    }

    const questions: StationLevelQuestion[] = ([1, 2, 3] as const).map((lv) => {
      const b = buckets[lv];
      const prompt = b.promptLines.join('\n').trim();
      if (prompt) totalQuestions += 1;
      return {
        id: `docx-${sec.tier}-lv${lv}-${Date.now()}`,
        level: lv,
        label: DEFAULT_LABELS[lv],
        prompt:
          prompt ||
          (lv === 1
            ? `Hoàn thành bài tập SGK của ${sec.heading}.`
            : lv === 2
              ? 'Giải thích cách làm của em ở Câu 1 và kiểm tra lỗi dễ nhầm.'
              : 'Nêu thêm một cách giải khác hoặc đặt bài toán tương tự trong thực tế.'),
        hint: b.hint,
        expectedAnswer: b.answer || 'Thầy/cô nhập đáp án hoặc hướng dẫn chữa bài tại đây.',
        peerSupportTip: b.peer || DEFAULT_PEER_TIPS[lv],
      };
    });

    stations[sec.tier] = {
      tier: sec.tier,
      heading: sec.heading,
      sgkImageUrl: stationImgUrl,
      sgkImageCaption: stationImgUrl ? `Đề bài SGK — ${sec.heading}` : undefined,
      questions,
    };
  }

  return {
    stations,
    stationCount: Object.keys(stations).length,
    questionCount: totalQuestions,
    imageCount: totalImages,
    stats: { mathtype: 0, omml: 0 },
    warnings,
  };
}

/**
 * Đọc trực tiếp file .docx từ máy giáo viên và tự chia vào 3 trạm (kèm ảnh SGK và công thức MathType/OMML).
 */
export async function importThreeStationsFromDocxFile(
  file: File,
): Promise<StationDocxImportResult> {
  const raw = await importDocxQuestionsFile(file);
  const parsed = parseStationsFromDocxText(raw.text, raw.images);
  return {
    ...parsed,
    stats: {
      mathtype: raw.stats.mathtype,
      omml: raw.stats.omml,
    },
  };
}

function escapeXml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function wordParagraphXml(text: string, bold = false, sizeHalfPt = 26, colorHex?: string): string {
  const rPr = [
    '<w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>',
    `<w:sz w:val="${sizeHalfPt}"/><w:szCs w:val="${sizeHalfPt}"/>`,
    bold ? '<w:b/>' : '',
    colorHex ? `<w:color w:val="${colorHex}"/>` : '',
  ]
    .filter(Boolean)
    .join('');
  return `<w:p><w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`;
}

/**
 * Tạo và tải về tệp Word mẫu (.docx) chuẩn cấu trúc 3 trạm (mỗi bài tập SGK = 1 trạm + 2 câu mở rộng tự chọn)
 * ngay trên trình duyệt, không cần máy chủ.
 */
export async function downloadThreeStationWordTemplate(): Promise<void> {
  const w = window as unknown as {
    JSZip?: new () => {
      file: (path: string, data: string) => void;
      generateAsync: (opts: { type: 'blob'; mimeType: string }) => Promise<Blob>;
    };
  };
  if (!w.JSZip) {
    await loadPublicScript('/lib/jszip.min.js');
  }
  if (!w.JSZip) {
    throw new Error('Không khởi tạo được trình tạo file Word mẫu.');
  }

  const bodyLines: [string, boolean, number, string?][] = [
    ['MẪU SOẠN BÀI TẬP 3 TRẠM PHÂN HÓA — MATHDIFF 5 AI', true, 30, '0F766E'],
    [
      'Hướng dẫn: Mỗi bài tập trong SGK chia vào 1 trạm. 100% học sinh hoàn thành Câu 1 (bài tập SGK — bắt buộc) là đủ điều kiện chuyển sang trạm tiếp theo; Câu 2 và Câu 3 là mở rộng tự chọn dành cho học sinh khá, giỏi làm xong trước. Thầy/cô có thể dán trực tiếp ảnh chụp bài tập SGK vào ngay dưới Câu 1 của từng trạm.',
      false,
      24,
      '334155',
    ],
    ['', false, 20],
    ['Trạm 1 — Bài 1 SGK', true, 28, '0F766E'],
    ['Câu 1 (bắt buộc — bài tập SGK): (Dán ảnh bài 1 SGK hoặc gõ đề bài 1 SGK tại đây)', true, 26],
    ['Gợi ý: Đọc kĩ yêu cầu đề bài và xác định đúng từng hàng của số thập phân.', false, 24],
    ['Đáp án: (Ghi đáp án chữa bài cho Câu 1 tại đây)', false, 24],
    ['Câu 2 (mở rộng 1 — HS làm xong sớm): (Nhập câu hỏi mở rộng mức 1 bám sát Bài 1 SGK)', true, 26],
    ['Gợi ý: (Gợi ý nhẹ không lộ đáp án)', false, 24],
    ['Đáp án: (Đáp án Câu 2)', false, 24],
    ['Câu 3 (mở rộng 2 — HS khá, giỏi): (Nhập câu hỏi thử thách tư duy sâu hoặc tình huống thực tế)', true, 26],
    ['Đáp án: (Đáp án Câu 3)', false, 24],
    ['', false, 20],
    ['Trạm 2 — Bài 2 SGK', true, 28, '0369A1'],
    ['Câu 1 (bắt buộc — bài tập SGK): (Dán ảnh bài 2 SGK hoặc gõ đề bài 2 SGK tại đây)', true, 26],
    ['Gợi ý: Kiểm tra mối quan hệ giữa hai đơn vị đo trước khi viết số thập phân.', false, 24],
    ['Đáp án: (Ghi đáp án Câu 1 Trạm 2 tại đây)', false, 24],
    ['Câu 2 (mở rộng 1 — HS làm xong sớm): (Nhập câu mở rộng mức 1 bám sát Bài 2 SGK)', true, 26],
    ['Đáp án: (Đáp án Câu 2)', false, 24],
    ['Câu 3 (mở rộng 2 — HS khá, giỏi): (Nhập câu mở rộng mức 2 cho HS làm nhanh)', true, 26],
    ['Đáp án: (Đáp án Câu 3)', false, 24],
    ['', false, 20],
    ['Trạm 3 — Bài 3 SGK', true, 28, 'B45309'],
    ['Câu 1 (bắt buộc — bài tập SGK): (Dán ảnh bài 3 SGK hoặc gõ đề bài 3 SGK tại đây)', true, 26],
    ['Gợi ý: Gạch chân dữ kiện đã biết và đơn vị cần đổi.', false, 24],
    ['Đáp án: (Ghi đáp án Câu 1 Trạm 3 tại đây)', false, 24],
    ['Câu 2 (mở rộng 1 — HS làm xong sớm): (Nhập câu mở rộng mức 1 bám sát Bài 3 SGK)', true, 26],
    ['Đáp án: (Đáp án Câu 2)', false, 24],
    ['Câu 3 (mở rộng 2 — HS khá, giỏi): (Nhập câu thử thách phát hiện lỗi sai / vận dụng thực tế)', true, 26],
    ['Đáp án: (Đáp án Câu 3)', false, 24],
  ];

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyLines.map(([t, b, sz, col]) => wordParagraphXml(t, b, sz, col)).join('\n    ')}
    <w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1417"/></w:sectPr>
  </w:body>
</w:document>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`;

  const relsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const zip = new w.JSZip();
  zip.file('[Content_Types].xml', contentTypesXml);
  zip.file('_rels/.rels', relsXml);
  zip.file('word/document.xml', documentXml);

  const blob = await zip.generateAsync({
    type: 'blob',
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Mau_soan_3_tram_MathDiff5.docx';
  a.click();
  URL.revokeObjectURL(url);
}
