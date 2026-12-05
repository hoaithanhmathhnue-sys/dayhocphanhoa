import { describe, expect, it } from 'vitest';
import { SAMPLE_LESSONS } from '../data/sampleLessons';
import {
  emptyStations,
  formatTargetScopeLabel,
  generateClassCode,
  generatePin,
  gradeMcq,
  homeworkEssaysFromLesson,
  homeworkStationsFromLesson,
  isAssignmentTargetedToStudent,
  isPassed,
  isValidPin,
  loginKey,
  normalizeClassCode,
  parseNameList,
  questionToMcq,
  resultsToCsv,
  splitForPublish,
  stationFlowFromLesson,
  stationsFromLesson,
  studentEmail,
  suggestAbilityGroupByPerformance,
  validateDraft,
  type AssignmentDraft,
} from '../online/model';
import { normalizeMathMarkup } from '../components/MathRichText';

const seq = (values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe('Mã lớp, PIN, email học sinh', () => {
  it('mã lớp 6 kí tự, không có kí tự dễ nhầm và khớp luật Firestore ^[A-Z2-9]{6}$', () => {
    for (let i = 0; i < 200; i++) {
      const c = generateClassCode();
      expect(c).toMatch(/^[A-Z2-9]{6}$/);
      expect(c).not.toMatch(/[01OIL]/);
    }
  });

  it('PIN luôn đủ 6 chữ số, kể cả khi bắt đầu bằng 0', () => {
    expect(generatePin(seq([0, 0, 0.15, 0.99, 0.5, 0.3]))).toBe('001953');
    for (let i = 0; i < 100; i++) expect(isValidPin(generatePin())).toBe(true);
    expect(isValidPin('12345')).toBe(false);
    expect(isValidPin('12a456')).toBe(false);
  });

  it('chuẩn hoá mã lớp HS gõ (chữ thường, dấu cách, gạch)', () => {
    expect(normalizeClassCode(' k7mp-q2 ')).toBe('K7MPQ2');
  });

  it('khoá đăng nhập và email khớp mẫu email trong luật Firestore', () => {
    expect(loginKey('k7mpq2', 5)).toBe('K7MPQ2-05');
    const email = studentEmail('K7MPQ2', 5, 'AB3D');
    expect(email).toBe('k7mpq2-05-ab3d@hs.mathdiff5.app');
    expect(email).toMatch(/^[a-z0-9-]+@hs[.]mathdiff5[.]app$/);
  });

  it('tách danh sách tên dán vào, bỏ dòng trống và số thứ tự đầu dòng', () => {
    expect(parseNameList('1. Nguyễn Văn A\n\n  2) Trần  Thị B \r\nLê C')).toEqual(['Nguyễn Văn A', 'Trần Thị B', 'Lê C']);
  });
});

describe('Câu hỏi và bài giao', () => {
  const b21 = SAMPLE_LESSONS[0];

  it('nạp câu luyện tập Bài 21 theo đúng 3 trạm, đáp án nằm trong phương án', () => {
    const st = stationsFromLesson(b21);
    expect(st['khoi-hanh']).toHaveLength(3);
    expect(st['tang-toc']).toHaveLength(3);
    expect(st['but-pha']).toHaveLength(3);
    for (const s of Object.values(st)) for (const q of s) expect(q.options).toContain(q.correct);
  });

  it('câu Đúng/Sai không có phương án được tự thêm "Đúng", "Sai"; câu thiếu đáp án bị loại', () => {
    const tf = questionToMcq({ id: 't', station: 'khoi-hanh', text: '3,5 = 3,50', type: 'true-false', correctAnswer: 'Đúng', explanation: '', difficulty: 1 });
    expect(tf?.options).toEqual(['Đúng', 'Sai']);
    const bad = questionToMcq({ id: 'b', station: 'khoi-hanh', text: '?', type: 'fill-blank', correctAnswer: '2', explanation: '', difficulty: 1 });
    expect(bad).toBeNull();
  });

  const baseDraft = (): AssignmentDraft => ({
    title: 'BTVN Bài 21',
    lessonTitle: 'Bài 21',
    instructions: '',
    classId: 'c1',
    dueAt: new Date('2030-01-01T20:00:00'),
    passingScore: 75,
    stations: stationsFromLesson(b21),
    essays: [],
  });

  it('bài giao hợp lệ không báo lỗi; thiếu tên, hạn đã qua, không có câu hỏi thì báo lỗi', () => {
    expect(validateDraft(baseDraft(), new Date('2029-12-31'))).toEqual([]);
    const d = { ...baseDraft(), title: ' ', dueAt: new Date('2020-01-01'), stations: emptyStations() };
    const errs = validateDraft(d, new Date('2029-12-31'));
    expect(errs).toContain('Chưa nhập tên bài giao.');
    expect(errs).toContain('Hạn nộp phải sau thời điểm hiện tại.');
    expect(errs).toContain('Bài giao chưa có câu hỏi nào.');
  });

  it('báo lỗi câu chưa chọn đáp án, phương án trùng, câu tự luận thiếu đề', () => {
    const d = baseDraft();
    d.stations['khoi-hanh'][0] = { ...d.stations['khoi-hanh'][0], correct: '' };
    d.stations['tang-toc'][0] = { ...d.stations['tang-toc'][0], options: ['1', '1', '2', ''] , correct: '2' };
    d.essays = [{ id: 'e1', prompt: '', maxScore: 2 }];
    const errs = validateDraft(d, new Date('2029-12-31'));
    expect(errs.some((e) => e.includes('Trạm Khởi hành, câu 1: chưa chọn đáp án đúng'))).toBe(true);
    expect(errs.some((e) => e.includes('Trạm Tăng tốc, câu 1: có phương án trùng nhau'))).toBe(true);
    expect(errs).toContain('Câu tự luận 1: chưa có đề bài.');
  });

  it('phần công khai gửi cho HS giữ gợi ý (hint) nhưng KHÔNG chứa đáp án và lời giải thích', () => {
    const stations = stationsFromLesson(b21);
    stations['khoi-hanh'][0] = { ...stations['khoi-hanh'][0], hint: 'So sánh phần nguyên trước nhé.' };
    const { publicStations, key } = splitForPublish(stations);
    const json = JSON.stringify(publicStations);
    expect(json).not.toContain('correct');
    expect(json).not.toContain('explanation');
    expect(publicStations['khoi-hanh'][0].hint).toBe('So sánh phần nguyên trước nhé.');
    expect(key['khoi-hanh']['b21-kh-1'].correct).toBe('4,8 > 3,95');
  });

  it('tất cả bài học mẫu đều hợp lệ để giao online ở cả 2 chế độ (3 trạm & theo trạm HS)', () => {
    const now = new Date('2029-12-31T10:00:00');
    const due = new Date('2030-01-02T20:00:00');
    for (const lesson of SAMPLE_LESSONS) {
      const flowDraft: AssignmentDraft = {
        title: `Luyện tập 3 trạm: ${lesson.lessonCode}`,
        lessonTitle: `${lesson.lessonCode}: ${lesson.title}`,
        instructions: 'Hoàn thành Câu 1 SGK ở mỗi trạm.',
        classId: 'c1',
        dueAt: due,
        passingScore: lesson.passingScore ?? 75,
        mode: 'all-stations-core-plus-ext',
        stations: homeworkStationsFromLesson(lesson),
        allStationFlow: stationFlowFromLesson(lesson),
        essays: homeworkEssaysFromLesson(lesson),
      };
      expect(validateDraft(flowDraft, now), `Lỗi chế độ 3 trạm ở ${lesson.id}`).toEqual([]);

      const perStationDraft: AssignmentDraft = {
        ...flowDraft,
        mode: 'per-student-station',
      };
      expect(validateDraft(perStationDraft, now), `Lỗi chế độ theo trạm ở ${lesson.id}`).toEqual([]);
    }
  });

  it('chấm trắc nghiệm theo trạm và ngưỡng đạt 75%', () => {
    const { publicStations, key } = splitForPublish(stationsFromLesson(b21));
    const qs = publicStations['khoi-hanh'];
    const g = gradeMcq('khoi-hanh', qs, { 'b21-kh-1': '4,8 > 3,95', 'b21-kh-2': '5,2', 'b21-kh-3': '6,4 < 6,40' }, key);
    expect(g.correct).toBe(2);
    expect(g.total).toBe(3);
    expect(g.percent).toBe(67);
    expect(g.perQuestion['b21-kh-3']).toBe(false);
    expect(isPassed(g.percent, 75)).toBe(false);
    expect(isPassed(75, 75)).toBe(true);
    // Câu bỏ trống tính là sai
    expect(gradeMcq('khoi-hanh', qs, {}, key).correct).toBe(0);
  });
});

describe('Xuất bảng điểm CSV', () => {
  it('có BOM cho Excel, bọc ô có dấu phẩy/ngoặc kép', () => {
    const csv = resultsToCsv(
      [
        { number: 1, name: 'Nguyễn "An", 5A', station: 'khoi-hanh', submitted: true, mcq: { correct: 3, total: 3, percent: 100, perQuestion: {} }, passed: true },
        { number: 2, name: 'Trần Bình', station: 'but-pha', submitted: false },
      ],
      75,
    );
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('"Nguyễn ""An"", 5A"');
    expect(csv).toContain('01,');
    expect(csv).toContain('3/3,100,Đạt');
    expect(csv).toContain('02,Trần Bình,Trạm Bứt phá,Chưa');
  });
});

describe('Phân nhóm năng lực, đối tượng giao bài và chuẩn hóa KaTeX', () => {
  it('lọc đúng đối tượng nhận bài cho cả lớp, theo từng nhóm và từng học sinh', () => {
    const hsHoTro = { uid: 'u1', station: 'khoi-hanh' as const };
    const hsDat = { uid: 'u2', station: 'tang-toc' as const };
    const hsTot = { uid: 'u3', station: 'but-pha' as const };

    expect(isAssignmentTargetedToStudent({}, hsHoTro)).toBe(true);
    expect(isAssignmentTargetedToStudent({ targetScope: 'all' }, hsTot)).toBe(true);

    const byGroup = { targetScope: 'groups' as const, targetGroups: ['khoi-hanh' as const, 'tang-toc' as const] };
    expect(isAssignmentTargetedToStudent(byGroup, hsHoTro)).toBe(true);
    expect(isAssignmentTargetedToStudent(byGroup, hsDat)).toBe(true);
    expect(isAssignmentTargetedToStudent(byGroup, hsTot)).toBe(false);
    expect(formatTargetScopeLabel(byGroup)).toBe('Theo nhóm: Cần hỗ trợ, Đạt yêu cầu');

    const byStudent = { targetScope: 'students' as const, targetStudentUids: ['u1', 'u3'] };
    expect(isAssignmentTargetedToStudent(byStudent, hsHoTro)).toBe(true);
    expect(isAssignmentTargetedToStudent(byStudent, hsDat)).toBe(false);
    expect(isAssignmentTargetedToStudent(byStudent, hsTot)).toBe(true);
    expect(formatTargetScopeLabel(byStudent)).toBe('Riêng 2 học sinh');
  });

  it('validateDraft báo lỗi nếu chọn giao theo nhóm/HS nhưng chưa tích chọn ai', () => {
    const lesson = SAMPLE_LESSONS[0];
    const base: AssignmentDraft = {
      title: 'BTVN',
      lessonTitle: lesson.lessonCode,
      instructions: '',
      classId: 'c1',
      dueAt: new Date('2030-01-02T20:00:00'),
      passingScore: 75,
      stations: stationsFromLesson(lesson),
      essays: [],
    };
    const now = new Date('2029-12-31T10:00:00');
    expect(validateDraft({ ...base, targetScope: 'groups', targetGroups: [] }, now)).toContain(
      'Chưa chọn nhóm học sinh nào để giao bài.',
    );
    expect(validateDraft({ ...base, targetScope: 'students', targetStudentUids: [] }, now)).toContain(
      'Chưa chọn học sinh nào để giao bài.',
    );
  });

  it('gợi ý phân nhóm nhanh theo kết quả bài làm vào đúng 3 nhóm năng lực', () => {
    expect(
      suggestAbilityGroupByPerformance({
        submitted: true,
        currentStation: 'tang-toc',
        passingScore: 75,
        mcqPercent: 50,
      }).group,
    ).toBe('khoi-hanh');

    expect(
      suggestAbilityGroupByPerformance({
        submitted: true,
        currentStation: 'khoi-hanh',
        passingScore: 75,
        mcqPercent: 80,
      }).group,
    ).toBe('tang-toc');

    expect(
      suggestAbilityGroupByPerformance({
        submitted: true,
        currentStation: 'tang-toc',
        passingScore: 75,
        mcqPercent: 95,
      }).group,
    ).toBe('but-pha');
  });

  it('chuẩn hóa công thức KaTeX gộp hỗn số, nâng \\frac thành \\dfrac và tách 1 000 đẹp', () => {
    expect(normalizeMathMarkup('3,2 m = 3 $\\frac{2}{10}$ m')).toBe('3,2 m = $3\\dfrac{2}{10}$ m');
    expect(normalizeMathMarkup('Phân số $\\frac{172}{1000}$ và $\\frac{4}{10};\\ \\frac{5}{10}$')).toBe(
      'Phân số $\\dfrac{172}{1\\,000}$ và $\\dfrac{4}{10};\\; \\dfrac{5}{10}$',
    );
  });
});
