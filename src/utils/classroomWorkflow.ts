// Tiện ích nghiệp vụ lớp học phân hóa: Chia nhóm hỗn hợp (Giỏi - Khá - TB), quản lý nhiều lớp,
// tiến trình trạm 3 mức và xuất/đồng bộ dữ liệu Google Sheets (Biện pháp 4).
import type {
  AbilityTier,
  ClassroomRoster,
  GroupStationResult,
  StationLevelQuestion,
  StationTask,
  StationTier,
  Student,
} from '../types/education';

export const CLASSROOMS_STORAGE_KEY = 'mathdiff5_classrooms_v2';
export const ACTIVE_CLASSROOM_KEY = 'mathdiff5_active_classroom_v2';
export const SHEETS_WEBHOOK_STORAGE_KEY = 'mathdiff5_sheets_webhook_v1';
export const AI_NEXT_ASSIGNMENT_KEY = 'mathdiff5_ai_next_assignment_v1';

export const ABILITY_META: Record<
  AbilityTier,
  { label: string; short: string; badgeCls: string }
> = {
  gioi: {
    label: 'Giỏi (hỗ trợ nhóm)',
    short: 'Giỏi',
    badgeCls: 'bg-amber-100 text-amber-900 border-amber-300',
  },
  kha: {
    label: 'Khá',
    short: 'Khá',
    badgeCls: 'bg-sky-100 text-sky-900 border-sky-300',
  },
  tb: {
    label: 'Trung bình (cần hỗ trợ)',
    short: 'TB',
    badgeCls: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  },
};

export function inferAbilityLevel(student: Pick<Student, 'abilityLevel' | 'station'>): AbilityTier {
  if (student.abilityLevel) return student.abilityLevel;
  if (student.station === 'but-pha') return 'gioi';
  if (student.station === 'tang-toc') return 'kha';
  return 'tb';
}

function shuffleWithRand<T>(items: T[], rand: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Chia nhóm ngẫu nhiên nhưng bảo đảm phân tầng (stratified): mỗi nhóm đều có đủ Giỏi – Khá – TB.
 * Tự động chỉ định HSG trong mỗi nhóm làm Người hỗ trợ giải đáp vướng mắc (`isPeerMentor = true`).
 */
export function autoBuildMixedAbilityGroups(
  students: Student[],
  requestedGroupCount = 4,
  rand: () => number = Math.random,
): Student[] {
  if (students.length === 0) return [];
  const groupCount = Math.max(1, Math.min(requestedGroupCount, students.length));

  const gioi = shuffleWithRand(
    students.filter((s) => inferAbilityLevel(s) === 'gioi'),
    rand,
  );
  const kha = shuffleWithRand(
    students.filter((s) => inferAbilityLevel(s) === 'kha'),
    rand,
  );
  const tb = shuffleWithRand(
    students.filter((s) => inferAbilityLevel(s) === 'tb'),
    rand,
  );

  // Thứ tự rải vòng tròn đảo chiều (snake draft) giúp sĩ số và năng lực các nhóm cân bằng tối đa
  const ordered = [...gioi, ...kha, ...tb];
  const buckets: Student[][] = Array.from({ length: groupCount }, () => []);

  ordered.forEach((student, idx) => {
    const round = Math.floor(idx / groupCount);
    const pos = idx % groupCount;
    const bucketIdx = round % 2 === 0 ? pos : groupCount - 1 - pos;
    buckets[bucketIdx].push(student);
  });

  const assignmentById = new Map<string, { mixedGroup: string; isPeerMentor: boolean; abilityLevel: AbilityTier }>();

  buckets.forEach((members, gIdx) => {
    const groupName = `Nhóm ${gIdx + 1}`;
    // Ưu tiên chọn HS mức Giỏi đầu tiên làm Trưởng nhóm hỗ trợ; nếu nhóm không có HS Giỏi thì chọn HS có XP cao nhất
    let mentorId = members.find((m) => inferAbilityLevel(m) === 'gioi')?.id;
    if (!mentorId && members.length > 0) {
      mentorId = [...members].sort((a, b) => b.xp - a.xp)[0].id;
    }
    for (const m of members) {
      assignmentById.set(m.id, {
        mixedGroup: groupName,
        isPeerMentor: m.id === mentorId,
        abilityLevel: inferAbilityLevel(m),
      });
    }
  });

  return students.map((s) => {
    const assigned = assignmentById.get(s.id);
    if (!assigned) return s;
    return {
      ...s,
      abilityLevel: assigned.abilityLevel,
      mixedGroup: assigned.mixedGroup,
      isPeerMentor: assigned.isPeerMentor,
    };
  });
}

export function getDistinctGroupNames(students: Student[]): string[] {
  const set = new Set<string>();
  for (const s of students) {
    if (s.mixedGroup?.trim()) set.add(s.mixedGroup.trim());
  }
  if (set.size > 0) {
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  }
  const tables = new Set<string>();
  for (const s of students) {
    if (s.groupTable?.trim()) tables.add(s.groupTable.trim());
  }
  if (tables.size > 0) {
    return Array.from(tables).sort((a, b) => a.localeCompare(b, 'vi', { numeric: true }));
  }
  return ['Nhóm 1', 'Nhóm 2', 'Nhóm 3', 'Nhóm 4'];
}

/**
 * Đảm bảo mọi Trạm của mọi bài học đều có sẵn cấu trúc 3 Câu hỏi phân hóa (Câu 1 SGK, Câu 2 MR1, Câu 3 MR2).
 */
export function resolveStationLeveledQuestions(task: StationTask): StationLevelQuestion[] {
  if (task.leveledQuestions && task.leveledQuestions.length > 0) {
    return [...task.leveledQuestions].sort((a, b) => a.level - b.level);
  }
  return [
    {
      id: `${task.station}-auto-lv1`,
      level: 1,
      label: 'Câu 1 — Bài tập SGK / Cơ bản',
      prompt: task.corePrompt,
      hint: task.progressiveHints[0],
      expectedAnswer: task.expectedProduct,
      peerSupportTip: 'HSG hỗ trợ bạn đọc kĩ yêu cầu và gợi ý bước đầu (không làm hộ).',
    },
    {
      id: `${task.station}-auto-lv2`,
      level: 2,
      label: 'Câu 2 — Mở rộng mức 1',
      prompt: `Giải thích cách làm của em ở Câu 1 và kiểm tra xem có thể bị nhầm lẫn ở bước nào?`,
      hint: task.progressiveHints[1] ?? task.progressiveHints[0],
      expectedAnswer: `Nêu rõ từng bước thực hiện và căn cứ toán học của ${task.stationName}.`,
      peerSupportTip: 'HSG khuyến khích bạn diễn đạt lại quy tắc bằng lời của chính mình.',
    },
    {
      id: `${task.station}-auto-lv3`,
      level: 3,
      label: 'Câu 3 — Mở rộng mức 2',
      prompt: `Tìm thêm một cách làm/kiểm chứng khác hoặc tự đặt một tình huống thực tế tương tự ${task.stationName}.`,
      hint: task.progressiveHints[2] ?? 'Hãy thử thay đổi số liệu hoặc liên hệ với đồ vật quen thuộc xung quanh em.',
      expectedAnswer: 'Đề xuất được thêm cách kiểm chứng hợp lý hoặc tình huống thực tế đúng kiến thức bài học.',
      peerSupportTip: 'HSG dẫn dắt nhóm thống nhất phương án hay nhất để trình bày khi GV gọi chữa bài.',
    },
  ];
}

export function createEmptyGroupResult(groupName: string, station: StationTier): GroupStationResult {
  return {
    groupName,
    station,
    q1Status: 'pending',
    q2Status: 'pending',
    q3Status: 'pending',
    summaryAnswer: '',
    errorNote: '',
    starsAwarded: 0,
  };
}

// ---------------- Quản lý nhiều lớp học trên Bước 1 ----------------

export function loadClassrooms(fallbackDefaultStudents: Student[]): {
  classrooms: ClassroomRoster[];
  activeClassId: string;
} {
  try {
    const raw = localStorage.getItem(CLASSROOMS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ClassroomRoster[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        const savedActive = localStorage.getItem(ACTIVE_CLASSROOM_KEY);
        const activeClassId = parsed.some((c) => c.id === savedActive)
          ? savedActive!
          : parsed[0].id;
        return { classrooms: parsed, activeClassId };
      }
    }
    // Tương thích ngược: lấy danh sách đã lưu ở key cũ mathdiff5_students_v1 nếu có
    const legacy = localStorage.getItem('mathdiff5_students_v1');
    const legacyStudents = legacy ? (JSON.parse(legacy) as Student[]) : null;
    const initialStudents =
      Array.isArray(legacyStudents) && legacyStudents.length > 0
        ? legacyStudents
        : fallbackDefaultStudents;
    return {
      classrooms: [{ id: 'lop-5a-mac-dinh', name: 'Lớp 5A', students: initialStudents }],
      activeClassId: 'lop-5a-mac-dinh',
    };
  } catch {
    return {
      classrooms: [{ id: 'lop-5a-mac-dinh', name: 'Lớp 5A', students: fallbackDefaultStudents }],
      activeClassId: 'lop-5a-mac-dinh',
    };
  }
}

export function saveClassrooms(classrooms: ClassroomRoster[], activeClassId: string): void {
  try {
    localStorage.setItem(CLASSROOMS_STORAGE_KEY, JSON.stringify(classrooms));
    localStorage.setItem(ACTIVE_CLASSROOM_KEY, activeClassId);
    // Đồng bộ danh sách lớp đang chọn sang key cũ để chức năng "Lấy tên từ Bước 1" ở Giao bài online luôn khớp!
    const current = classrooms.find((c) => c.id === activeClassId) ?? classrooms[0];
    if (current) {
      localStorage.setItem('mathdiff5_students_v1', JSON.stringify(current.students));
    }
  } catch {
    // Ignore quota error
  }
}

// ---------------- Tích hợp Google Sheets (Biện pháp 4) ----------------

export interface SheetsExportRow {
  code: string; // HS01... (mã hóa ẩn danh cho Biện pháp 4)
  name: string;
  stationLabel: string;
  submitted: string;
  scoreText: string;
  percent: string;
  passedText: string;
  wrongDetails: string;
  essayScore: string;
  feedback: string;
}

const cleanTab = (v: string) => v.replace(/[\t\r\n]+/g, ' ').trim();

/**
 * Tạo chuỗi TSV (Tab-Separated Values) chuẩn Biện pháp 4:
 * dán Ctrl+V trực tiếp vào ô A1 của Google Sheets sẽ tự tách cột chuẩn đẹp.
 */
export function buildGoogleSheetsTsv(rows: SheetsExportRow[], anonymizedOnly = false): string {
  const headers = anonymizedOnly
    ? ['Mã HS', 'Trạm', 'Trạng thái', 'Trắc nghiệm', 'Tỉ lệ (%)', 'Đạt chuẩn', 'Câu làm sai & lỗi', 'Điểm tự luận', 'Nhận xét GV/AI']
    : ['Mã HS', 'Họ và tên', 'Trạm', 'Trạng thái', 'Trắc nghiệm', 'Tỉ lệ (%)', 'Đạt chuẩn', 'Câu làm sai & lỗi', 'Điểm tự luận', 'Nhận xét GV/AI'];

  const lines = [headers.join('\t')];
  for (const r of rows) {
    const cols = anonymizedOnly
      ? [r.code, r.stationLabel, r.submitted, r.scoreText, r.percent, r.passedText, r.wrongDetails, r.essayScore, r.feedback]
      : [r.code, r.name, r.stationLabel, r.submitted, r.scoreText, r.percent, r.passedText, r.wrongDetails, r.essayScore, r.feedback];
    lines.push(cols.map(cleanTab).join('\t'));
  }
  return lines.join('\n');
}

export const GOOGLE_APPS_SCRIPT_TEMPLATE = `function doPost(e) {
  var data = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheetName = (data.sheetName || 'KetQua_MathDiff5').slice(0, 90);
  var sheet = ss.getSheetByName(sheetName) || ss.insertSheet(sheetName);
  sheet.clearContents();
  if (data.rows && data.rows.length > 0) {
    sheet.getRange(1, 1, data.rows.length, data.rows[0].length).setValues(data.rows);
  }
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;

export async function pushRowsToGoogleSheetsWebhook(
  webhookUrl: string,
  sheetName: string,
  rows: string[][],
): Promise<void> {
  const url = webhookUrl.trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+/.test(url)) {
    throw new Error('Đường dẫn Google Apps Script không hợp lệ (cần bắt đầu bằng https://script.google.com/macros/s/...).');
  }
  // Google Apps Script Web App không gửi CORS preflight header cho JSON -> dùng text/plain + no-cors để đẩy an toàn từ trình duyệt
  await fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ sheetName, rows }),
  });
}
