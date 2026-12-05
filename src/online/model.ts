// Kiểu dữ liệu và hàm thuần cho chức năng "Giao bài online" (không phụ thuộc Firebase để dễ kiểm thử).
import type { DifferentiatedLesson, Question, StationTier } from '../types/education';
import { resolveStationLeveledQuestions } from '../utils/classroomWorkflow';

export const STATIONS: StationTier[] = ['khoi-hanh', 'tang-toc', 'but-pha'];
export const STATION_LABEL: Record<StationTier, string> = {
  'khoi-hanh': 'Trạm Khởi hành',
  'tang-toc': 'Trạm Tăng tốc',
  'but-pha': 'Trạm Bứt phá',
};
export const ABILITY_GROUP_LABEL: Record<StationTier, string> = {
  'khoi-hanh': 'Nhóm HS cần hỗ trợ',
  'tang-toc': 'Nhóm HS đạt yêu cầu',
  'but-pha': 'Nhóm HS có năng lực tốt',
};
export const ABILITY_GROUP_SHORT: Record<StationTier, string> = {
  'khoi-hanh': 'Cần hỗ trợ',
  'tang-toc': 'Đạt yêu cầu',
  'but-pha': 'Năng lực tốt',
};
export const STATION_EMOJI: Record<StationTier, string> = {
  'khoi-hanh': '🌱',
  'tang-toc': '🚀',
  'but-pha': '🌟',
};

/** Tên miền giả cho tài khoản học sinh (Firebase không gửi thư tới địa chỉ này). */
export const STUDENT_EMAIL_DOMAIN = 'hs.mathdiff5.app';

// Bỏ các kí tự dễ nhầm (0/O, 1/I/L) để HS lớp 5 gõ mã lớp không sai.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export interface RandomSource {
  (): number; // trả về số trong [0, 1)
}

const defaultRandom: RandomSource = () => {
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return buf[0] / 2 ** 32;
};

export function generateClassCode(rand: RandomSource = defaultRandom, length = 6): string {
  let s = '';
  for (let i = 0; i < length; i++) s += CODE_ALPHABET[Math.floor(rand() * CODE_ALPHABET.length)];
  return s;
}

/** PIN 6 chữ số (Firebase yêu cầu mật khẩu tối thiểu 6 kí tự). */
export function generatePin(rand: RandomSource = defaultRandom): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += Math.floor(rand() * 10).toString();
  return s;
}

export function normalizeClassCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export function formatStudentNumber(n: number): string {
  return String(n).padStart(2, '0');
}

/** Khoá tra cứu đăng nhập công khai: MÃLỚP-SỐTT, ví dụ "K7MPQ2-05". */
export function loginKey(classCode: string, number: number): string {
  return `${normalizeClassCode(classCode)}-${formatStudentNumber(number)}`;
}

/** Email tổng hợp cho tài khoản HS; hậu tố ngẫu nhiên cho phép "cấp lại PIN" bằng tài khoản mới. */
export function studentEmail(classCode: string, number: number, suffix: string): string {
  return `${loginKey(classCode, number).toLowerCase()}-${suffix.toLowerCase()}@${STUDENT_EMAIL_DOMAIN}`;
}

export function isValidPin(pin: string): boolean {
  return /^\d{6}$/.test(pin);
}

/** Tách danh sách họ tên dán vào (mỗi dòng một người), bỏ dòng trống, bỏ số thứ tự đầu dòng. */
export function parseNameList(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*\d+\s*[.)\-:]\s*/, '').trim())
    .filter((l) => l.length > 0)
    .map((l) => l.replace(/\s+/g, ' '));
}

// ----------------------------- Câu hỏi & bài giao -----------------------------

/** Câu trắc nghiệm đầy đủ (chỉ nằm ở máy GV và trong tài liệu khoá đáp án). */
export interface McqItem {
  id: string;
  text: string;
  options: string[];
  correct: string; // trùng với một phần tử trong options
  explanation: string;
  hint?: string;
  source?: 'lesson' | 'teacher' | 'ai';
}

/** Phần câu hỏi HS được đọc trước khi nộp (chỉ có gợi ý, không có đáp án). */
export interface PublicMcq {
  id: string;
  text: string;
  options: string[];
  hint?: string;
}

export interface EssayItem {
  id: string;
  prompt: string;
  maxScore: number;
}

export type StationQuestions = Record<StationTier, McqItem[]>;

/** Chế độ tổ chức bài giao online:
 *  - 'per-student-station': mỗi HS làm bộ câu theo trạm được phân công (BTVN Biện pháp 5).
 *  - 'all-stations-core-plus-ext': 100% HS đi qua đủ 3 trạm — mỗi trạm có Câu 1 SGK bắt buộc
 *    (làm xong là chuyển sang trạm tiếp) và Câu 2, Câu 3 mở rộng tự chọn cho HS khá, giỏi.
 */
export type AssignmentMode = 'per-student-station' | 'all-stations-core-plus-ext';
export type AssignmentTargetScope = 'all' | 'groups' | 'students';
export type FlowQuestionKind = 'mcq' | 'text';

export interface FlowQuestionItem {
  id: string;
  kind: FlowQuestionKind;
  text: string;
  options?: string[];
  correct: string;
  explanation: string;
  hint?: string;
  source?: 'lesson' | 'teacher' | 'ai';
}

export interface PublicFlowQuestion {
  id: string;
  kind: FlowQuestionKind;
  text: string;
  options?: string[];
  hint?: string;
}

export interface StationFlowDraft {
  id: string;
  tier: StationTier;
  title: string;
  sgkImageUrl?: string;
  sgkImageCaption?: string;
  coreQuestion: FlowQuestionItem;
  extensionQuestions: FlowQuestionItem[];
}

export interface PublicStationFlow {
  id: string;
  tier: StationTier;
  title: string;
  sgkImageUrl?: string;
  sgkImageCaption?: string;
  coreQuestion: PublicFlowQuestion;
  extensionQuestions: PublicFlowQuestion[];
}

export const ALL_FLOW_KEY = 'all-flow';

export interface AssignmentDraft {
  title: string;
  lessonTitle: string;
  instructions: string;
  classId: string;
  dueAt: Date;
  passingScore: number;
  mode?: AssignmentMode;
  targetScope?: AssignmentTargetScope;
  targetGroups?: StationTier[];
  targetStudentUids?: string[];
  stations: StationQuestions;
  allStationFlow?: StationFlowDraft[];
  essays: EssayItem[];
}

export function isAssignmentTargetedToStudent(
  a: { targetScope?: AssignmentTargetScope; targetGroups?: StationTier[]; targetStudentUids?: string[] },
  student: { uid: string; station: StationTier },
): boolean {
  const scope = a.targetScope ?? 'all';
  if (scope === 'groups') {
    return Boolean(a.targetGroups && a.targetGroups.includes(student.station));
  }
  if (scope === 'students') {
    return Boolean(a.targetStudentUids && a.targetStudentUids.includes(student.uid));
  }
  return true;
}

export function formatTargetScopeLabel(a: {
  targetScope?: AssignmentTargetScope;
  targetGroups?: StationTier[];
  targetStudentUids?: string[];
}): string {
  const scope = a.targetScope ?? 'all';
  if (scope === 'groups') {
    const names = (a.targetGroups ?? []).map((g) => ABILITY_GROUP_SHORT[g]).join(', ');
    return names ? `Theo nhóm: ${names}` : 'Theo nhóm';
  }
  if (scope === 'students') {
    const count = a.targetStudentUids?.length ?? 0;
    return `Riêng ${count} học sinh`;
  }
  return 'Cả lớp';
}

/** Đề xuất nhanh nhóm năng lực theo kết quả bài làm (dùng offline hoặc bổ sung khi không dùng AI). */
export function suggestAbilityGroupByPerformance(input: {
  submitted: boolean;
  currentStation: StationTier;
  passingScore: number;
  mcqPercent?: number;
  coreCompleted?: number;
  coreTotal?: number;
  extAttempted?: number;
  essayTotal?: number;
  essayMax?: number;
}): { group: StationTier; reason: string } {
  if (!input.submitted) {
    return { group: input.currentStation, reason: 'Chưa nộp bài — giữ nguyên nhóm hiện tại để theo dõi thêm.' };
  }
  const essayPct =
    input.essayMax && input.essayMax > 0 && input.essayTotal !== undefined
      ? Math.round((input.essayTotal / input.essayMax) * 100)
      : undefined;

  if (input.coreTotal !== undefined && input.coreTotal > 0) {
    const coreDone = input.coreCompleted ?? 0;
    const corePct = Math.round((coreDone / input.coreTotal) * 100);
    const combinedPct = essayPct !== undefined ? Math.round((corePct + essayPct) / 2) : corePct;
    if (coreDone < input.coreTotal || combinedPct < input.passingScore) {
      return {
        group: 'khoi-hanh',
        reason: `Mới hoàn thành ${coreDone}/${input.coreTotal} trạm SGK bắt buộc${
          essayPct !== undefined ? `, tự luận đạt ${essayPct}%` : ''
        } — cần hỗ trợ củng cố nền tảng.`,
      };
    }
    if ((input.extAttempted ?? 0) >= 2 && (essayPct === undefined || essayPct >= 80)) {
      return {
        group: 'but-pha',
        reason: `Hoàn thành đủ ${coreDone}/${input.coreTotal} trạm SGK và chủ động làm thêm ${input.extAttempted} câu mở rộng.`,
      };
    }
    return {
      group: 'tang-toc',
      reason: `Hoàn thành đủ ${coreDone}/${input.coreTotal} trạm SGK bắt buộc${
        input.extAttempted ? ` (+${input.extAttempted} câu mở rộng)` : ''
      } — đạt yêu cầu.`,
    };
  }

  const basePct =
    input.mcqPercent !== undefined && essayPct !== undefined
      ? Math.round((input.mcqPercent + essayPct) / 2)
      : input.mcqPercent ?? essayPct ?? 0;

  if (basePct < input.passingScore) {
    return {
      group: 'khoi-hanh',
      reason: `Kết quả đạt ${basePct}% (dưới ngưỡng ${input.passingScore}%) — cần hỗ trợ bổ trợ thêm.`,
    };
  }
  if (basePct >= 90) {
    return {
      group: 'but-pha',
      reason: `Kết quả đạt ${basePct}% — nắm vững kiến thức, sẵn sàng làm bài nâng cao.`,
    };
  }
  return {
    group: 'tang-toc',
    reason: `Kết quả đạt ${basePct}% — đạt yêu cầu chuẩn bài học.`,
  };
}

export interface AnswerKey {
  [station: string]: { [qid: string]: { correct: string; explanation: string } };
}

export function emptyStations(): StationQuestions {
  return { 'khoi-hanh': [], 'tang-toc': [], 'but-pha': [] };
}

let idCounter = 0;
export function newId(prefix: string): string {
  idCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${idCounter.toString(36)}`;
}

/** Chuyển câu hỏi của bài học (dạng dùng trên lớp) thành câu trắc nghiệm giao về nhà. */
export function questionToMcq(q: Question): McqItem | null {
  let options = q.options ? [...q.options] : [];
  if (q.type === 'true-false' && options.length === 0) options = ['Đúng', 'Sai'];
  if (options.length < 2 || !options.includes(q.correctAnswer)) return null;
  return {
    id: q.id,
    text: q.text,
    options,
    correct: q.correctAnswer,
    explanation: q.explanation,
    hint: q.hint,
    source: 'lesson',
  };
}

export function stationsFromLesson(lesson: DifferentiatedLesson): StationQuestions {
  const out = emptyStations();
  for (const q of lesson.practiceQuestions) {
    const m = questionToMcq(q);
    if (m && out[q.station]) out[q.station].push(m);
  }
  return out;
}

/** Ưu tiên nạp trọn bộ Phiếu BTVN (Biện pháp 5) nếu bài học có sẵn; nếu không, dùng practiceQuestions. */
export function homeworkStationsFromLesson(lesson: DifferentiatedLesson): StationQuestions {
  if (lesson.homeworkStations) {
    const out = emptyStations();
    for (const s of STATIONS) {
      for (const q of lesson.homeworkStations[s] ?? []) {
        const m = questionToMcq(q);
        if (m) out[s].push(m);
      }
    }
    const total = STATIONS.reduce((n, s) => n + out[s].length, 0);
    if (total > 0) return out;
  }
  return stationsFromLesson(lesson);
}

export function homeworkEssaysFromLesson(lesson: DifferentiatedLesson): EssayItem[] {
  return (lesson.homeworkEssays ?? []).map((e) => ({
    id: e.id,
    prompt: e.prompt,
    maxScore: e.maxScore,
  }));
}

/** Chuyển 3 trạm của bài học (mỗi bài tập SGK = 1 trạm + câu mở rộng) sang cấu trúc giao bài 100% HS qua 3 trạm. */
export function stationFlowFromLesson(lesson: DifferentiatedLesson): StationFlowDraft[] {
  return STATIONS.map((tier, idx) => {
    const task = lesson.stationTasks[tier];
    const leveled = resolveStationLeveledQuestions(task);
    const q1 = leveled.find((q) => q.level === 1) ?? leveled[0];
    const q2 = leveled.find((q) => q.level === 2) ?? leveled[1];
    const q3 = leveled.find((q) => q.level === 3) ?? leveled[2];

    const buildFlowQ = (
      lq: typeof q1 | undefined,
      suffix: string,
      fallbackText: string,
    ): FlowQuestionItem => ({
      id: `flow-${tier}-${suffix}`,
      kind: 'text',
      text: (lq?.prompt ?? fallbackText).trim(),
      options: ['', '', '', ''],
      correct: (lq?.expectedAnswer ?? '').trim(),
      explanation: (lq?.expectedAnswer ?? '').trim(),
      hint: lq?.hint?.trim() || '',
      source: 'lesson',
    });

    return {
      id: `st-${idx + 1}-${tier}`,
      tier,
      title: `Trạm ${idx + 1} · ${STATION_LABEL[tier].replace(/^Trạm\s+/i, '')}${task.subtitle ? ` — ${task.subtitle}` : ''}`,
      sgkImageUrl: task.sgkImageUrl,
      sgkImageCaption: task.sgkImageCaption,
      coreQuestion: buildFlowQ(q1, 'core', task.corePrompt || ''),
      extensionQuestions: [
        buildFlowQ(q2, 'ext1', ''),
        buildFlowQ(q3, 'ext2', ''),
      ],
    };
  });
}

function validateFlowQuestion(where: string, q: FlowQuestionItem, required: boolean): string[] {
  const errs: string[] = [];
  if (!q.text.trim()) {
    if (required) errs.push(`${where}: chưa có nội dung câu hỏi.`);
    return errs;
  }
  if (q.kind === 'mcq') {
    const opts = (q.options ?? []).map((o) => o.trim());
    const nonEmpty = opts.filter(Boolean);
    if (nonEmpty.length < 2) errs.push(`${where}: cần ít nhất 2 phương án trắc nghiệm.`);
    if (new Set(nonEmpty).size !== nonEmpty.length) errs.push(`${where}: có phương án trùng nhau.`);
    if (!q.correct.trim() || !nonEmpty.includes(q.correct.trim())) {
      errs.push(`${where}: chưa chọn đáp án đúng.`);
    }
  }
  return errs;
}

/** Kiểm tra bài giao trước khi phát; trả về danh sách lỗi (rỗng = hợp lệ). */
export function validateDraft(d: AssignmentDraft, now: Date = new Date()): string[] {
  const errs: string[] = [];
  if (!d.title.trim()) errs.push('Chưa nhập tên bài giao.');
  if (!d.classId) errs.push('Chưa chọn lớp.');
  if (d.targetScope === 'groups' && (!d.targetGroups || d.targetGroups.length === 0)) {
    errs.push('Chưa chọn nhóm học sinh nào để giao bài.');
  }
  if (d.targetScope === 'students' && (!d.targetStudentUids || d.targetStudentUids.length === 0)) {
    errs.push('Chưa chọn học sinh nào để giao bài.');
  }
  if (!(d.dueAt instanceof Date) || Number.isNaN(d.dueAt.getTime())) errs.push('Hạn nộp không hợp lệ.');
  else if (d.dueAt.getTime() <= now.getTime()) errs.push('Hạn nộp phải sau thời điểm hiện tại.');
  if (d.passingScore < 0 || d.passingScore > 100) errs.push('Ngưỡng đạt phải từ 0 đến 100%.');

  if (d.mode === 'all-stations-core-plus-ext') {
    const flow = d.allStationFlow ?? [];
    if (flow.length === 0) {
      errs.push('Bài giao chế độ 3 trạm cần ít nhất 1 trạm học tập.');
    }
    flow.forEach((st, idx) => {
      const stName = st.title.trim() || `Trạm ${idx + 1}`;
      errs.push(...validateFlowQuestion(`${stName} — Câu 1 SGK (bắt buộc)`, st.coreQuestion, true));
      st.extensionQuestions.forEach((eq, ei) => {
        if (eq.text.trim()) {
          errs.push(...validateFlowQuestion(`${stName} — Câu mở rộng ${ei + 1}`, eq, false));
        }
      });
    });
  } else {
    const total = STATIONS.reduce((n, s) => n + d.stations[s].length, 0);
    if (total === 0 && d.essays.length === 0) errs.push('Bài giao chưa có câu hỏi nào.');
    for (const s of STATIONS) {
      d.stations[s].forEach((q, i) => {
        const where = `${STATION_LABEL[s]}, câu ${i + 1}`;
        if (!q.text.trim()) errs.push(`${where}: chưa có nội dung câu hỏi.`);
        const opts = q.options.map((o) => o.trim());
        if (opts.filter(Boolean).length < 2) errs.push(`${where}: cần ít nhất 2 phương án.`);
        if (new Set(opts.filter(Boolean)).size !== opts.filter(Boolean).length) errs.push(`${where}: có phương án trùng nhau.`);
        if (!opts.includes(q.correct.trim()) || !q.correct.trim()) errs.push(`${where}: chưa chọn đáp án đúng.`);
      });
    }
  }

  d.essays.forEach((e, i) => {
    if (!e.prompt.trim()) errs.push(`Câu tự luận ${i + 1}: chưa có đề bài.`);
    if (!(e.maxScore > 0)) errs.push(`Câu tự luận ${i + 1}: điểm tối đa phải lớn hơn 0.`);
  });
  return errs;
}

function toPublicFlowQuestion(q: FlowQuestionItem): PublicFlowQuestion {
  const base: PublicFlowQuestion = {
    id: q.id,
    kind: q.kind,
    text: q.text.trim(),
  };
  if (q.kind === 'mcq') {
    base.options = (q.options ?? []).map((o) => o.trim()).filter(Boolean);
  }
  if (q.hint?.trim()) {
    base.hint = q.hint.trim();
  }
  return base;
}

/** Tách chế độ 100% HS qua 3 trạm thành phần công khai (không chứa undefined để hợp chuẩn Firestore) và khóa đáp án. */
export function splitStationFlowForPublish(flow: StationFlowDraft[]): {
  publicFlow: PublicStationFlow[];
  flowKey: Record<string, { correct: string; explanation: string }>;
} {
  const flowKey: Record<string, { correct: string; explanation: string }> = {};
  const publicFlow: PublicStationFlow[] = flow.map((st, idx) => {
    flowKey[st.coreQuestion.id] = {
      correct: st.coreQuestion.correct.trim(),
      explanation: st.coreQuestion.explanation.trim(),
    };
    const activeExts = st.extensionQuestions.filter((eq) => eq.text.trim().length > 0);
    for (const eq of activeExts) {
      flowKey[eq.id] = {
        correct: eq.correct.trim(),
        explanation: eq.explanation.trim(),
      };
    }
    const pub: PublicStationFlow = {
      id: st.id || `st-${idx + 1}`,
      tier: st.tier,
      title: st.title.trim() || `Trạm ${idx + 1}`,
      coreQuestion: toPublicFlowQuestion(st.coreQuestion),
      extensionQuestions: activeExts.map(toPublicFlowQuestion),
    };
    if (st.sgkImageUrl) pub.sgkImageUrl = st.sgkImageUrl;
    if (st.sgkImageCaption?.trim()) pub.sgkImageCaption = st.sgkImageCaption.trim();
    return pub;
  });
  return { publicFlow, flowKey };
}

export interface StationFlowSummary {
  coreCompleted: number;
  coreTotal: number;
  coreMcqCorrect: number;
  coreMcqTotal: number;
  extAttempted: number;
  extTotal: number;
  extMcqCorrect: number;
  extMcqTotal: number;
  corePercent: number;
  perQuestion: Record<string, { answered: boolean; correct?: boolean; isCore: boolean }>;
}

/** Đánh giá bài làm ở chế độ 100% HS qua 3 trạm: tách rõ phần bắt buộc (SGK) và phần mở rộng tự chọn. */
export function evaluateAllStationsFlow(
  flow: PublicStationFlow[],
  answers: Record<string, string>,
  key: AnswerKey,
): StationFlowSummary {
  const k = key[ALL_FLOW_KEY] ?? {};
  const perQuestion: Record<string, { answered: boolean; correct?: boolean; isCore: boolean }> = {};
  let coreCompleted = 0;
  let coreMcqCorrect = 0;
  let coreMcqTotal = 0;
  let extAttempted = 0;
  let extTotal = 0;
  let extMcqCorrect = 0;
  let extMcqTotal = 0;

  for (const st of flow) {
    const cq = st.coreQuestion;
    const cAns = (answers[cq.id] ?? '').trim();
    const cAnswered = cAns.length > 0;
    if (cAnswered) coreCompleted += 1;
    if (cq.kind === 'mcq') {
      coreMcqTotal += 1;
      const ok = cAnswered && k[cq.id] !== undefined && cAns === k[cq.id].correct;
      if (ok) coreMcqCorrect += 1;
      perQuestion[cq.id] = { answered: cAnswered, correct: ok, isCore: true };
    } else {
      perQuestion[cq.id] = { answered: cAnswered, isCore: true };
    }

    for (const eq of st.extensionQuestions) {
      extTotal += 1;
      const eAns = (answers[eq.id] ?? '').trim();
      const eAnswered = eAns.length > 0;
      if (eAnswered) extAttempted += 1;
      if (eq.kind === 'mcq') {
        extMcqTotal += 1;
        const ok = eAnswered && k[eq.id] !== undefined && eAns === k[eq.id].correct;
        if (ok) extMcqCorrect += 1;
        perQuestion[eq.id] = { answered: eAnswered, correct: ok, isCore: false };
      } else {
        perQuestion[eq.id] = { answered: eAnswered, isCore: false };
      }
    }
  }

  const coreTotal = flow.length;
  const corePercent =
    coreTotal === 0
      ? 0
      : coreMcqTotal === coreTotal
        ? Math.round((coreMcqCorrect / coreTotal) * 100)
        : Math.round((coreCompleted / coreTotal) * 100);

  return {
    coreCompleted,
    coreTotal,
    coreMcqCorrect,
    coreMcqTotal,
    extAttempted,
    extTotal,
    extMcqCorrect,
    extMcqTotal,
    corePercent,
    perQuestion,
  };
}

/** Tách bài giao thành phần công khai (HS đọc) và khoá đáp án (chỉ GV, hoặc HS sau khi đã nộp). */
export function splitForPublish(stations: StationQuestions): {
  publicStations: Record<StationTier, PublicMcq[]>;
  key: AnswerKey;
} {
  const publicStations = { 'khoi-hanh': [], 'tang-toc': [], 'but-pha': [] } as Record<StationTier, PublicMcq[]>;
  const key: AnswerKey = {};
  for (const s of STATIONS) {
    key[s] = {};
    for (const q of stations[s]) {
      const options = q.options.map((o) => o.trim()).filter(Boolean);
      const pub: PublicMcq = { id: q.id, text: q.text.trim(), options };
      if (q.hint?.trim()) pub.hint = q.hint.trim();
      publicStations[s].push(pub);
      key[s][q.id] = { correct: q.correct.trim(), explanation: q.explanation.trim() };
    }
  }
  return { publicStations, key };
}

export interface McqGrade {
  correct: number;
  total: number;
  percent: number; // làm tròn đến số nguyên
  perQuestion: Record<string, boolean>;
}

export function gradeMcq(
  station: StationTier,
  questions: PublicMcq[],
  answers: Record<string, string>,
  key: AnswerKey,
): McqGrade {
  const k = key[station] ?? {};
  const perQuestion: Record<string, boolean> = {};
  let correct = 0;
  for (const q of questions) {
    const ok = answers[q.id] !== undefined && k[q.id] !== undefined && answers[q.id] === k[q.id].correct;
    perQuestion[q.id] = ok;
    if (ok) correct += 1;
  }
  const total = questions.length;
  return { correct, total, percent: total ? Math.round((correct / total) * 100) : 0, perQuestion };
}

export function isPassed(percent: number, passingScore: number): boolean {
  return percent >= passingScore;
}

// ----------------------------- Xuất bảng điểm -----------------------------

export interface ResultRow {
  number: number;
  name: string;
  station: StationTier;
  submitted: boolean;
  submittedAt?: Date;
  mcq?: McqGrade;
  passed?: boolean;
  essayTotal?: number;
  essayMax?: number;
  feedback?: string;
}

function csvCell(v: string | number | undefined): string {
  const s = v === undefined ? '' : String(v);
  return /[",\r\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function viDate(d?: Date): string {
  if (!d) return '';
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** CSV có BOM để Excel đọc đúng tiếng Việt. */
export function resultsToCsv(rows: ResultRow[], passingScore: number): string {
  const head = ['STT', 'Họ và tên', 'Trạm', 'Đã nộp', 'Thời điểm nộp', 'Trắc nghiệm đúng', 'Tỉ lệ (%)', `Đạt (≥ ${passingScore}%)`, 'Điểm tự luận', 'Nhận xét'];
  const lines = [head.map(csvCell).join(',')];
  for (const r of rows) {
    lines.push(
      [
        formatStudentNumber(r.number),
        r.name,
        STATION_LABEL[r.station],
        r.submitted ? 'Có' : 'Chưa',
        viDate(r.submittedAt),
        r.mcq ? `${r.mcq.correct}/${r.mcq.total}` : '',
        r.mcq ? r.mcq.percent : '',
        r.passed === undefined ? '' : r.passed ? 'Đạt' : 'Chưa đạt',
        r.essayMax ? `${r.essayTotal ?? ''}/${r.essayMax}` : '',
        r.feedback ?? '',
      ]
        .map(csvCell)
        .join(','),
    );
  }
  return '﻿' + lines.join('\r\n');
}

export function formatViDateTime(d: Date): string {
  return viDate(d);
}
