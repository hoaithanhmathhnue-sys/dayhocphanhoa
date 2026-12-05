import { describe, expect, it } from 'vitest';
import { SAMPLE_LESSONS } from '../data/sampleLessons';
import {
  ALL_FLOW_KEY,
  emptyStations,
  evaluateAllStationsFlow,
  splitStationFlowForPublish,
  stationFlowFromLesson,
  validateDraft,
  type AssignmentDraft,
} from '../online/model';
import { parseStationsFromDocxText } from '../utils/stationDocxParser';

describe('parseStationsFromDocxText — đẩy file Word chia thẳng vào 3 trạm SGK + mở rộng', () => {
  it('tách đúng cấu trúc chuẩn Trạm 1 / Trạm 2 / Trạm 3 kèm ảnh SGK, gợi ý và đáp án', () => {
    const rawText = `
Trạm 1 — Bài 1 SGK
Câu 1 (bắt buộc — bài tập SGK): Viết số thập phân tương ứng với $\\frac{4}{10}$ và $\\frac{5}{100}$.
[[img:img1]]
Gợi ý: Đếm số chữ số 0 ở mẫu số để đặt dấu phẩy.
Đáp án: 0,4 và 0,05.
Câu 2 (mở rộng 1): So sánh 0,4 và 0,05 rồi giải thích vì sao?
Đáp án: 0,4 > 0,05 vì ở hàng phần mười 4 > 0.
Câu 3 (mở rộng 2): Đặt một bài toán thực tế có dùng hai số thập phân trên.
Đáp án: HS đặt đề hợp lý, đúng đơn vị.

Trạm 2 — Bài 2 SGK
Câu 1 (bắt buộc): Chuyển phân số thập phân $\\frac{7}{10}$ thành số thập phân.
[[img:img2]]
Đáp án: 0,7.
Câu 2 (mở rộng 1): Tìm hai phân số khác bằng 0,7.
Đáp án: 70/100; 700/1000.

Trạm 3 — Bài 3 SGK
Câu 1 (bắt buộc): Nêu phần nguyên và phần thập phân của 12,35.
Đáp án: Phần nguyên 12; phần thập phân 35/100.
Câu 2 (mở rộng 1): Chữ số 5 thuộc hàng nào?
Đáp án: Hàng phần trăm.
Câu 3 (mở rộng 2): Nếu bỏ chữ số 3 thì số mới thay đổi thế nào?
Đáp án: Số mới là 12,5 > 12,35.
    `;
    const images = {
      img1: 'data:image/png;base64,AAA111',
      img2: 'data:image/png;base64,BBB222',
    };

    const parsed = parseStationsFromDocxText(rawText, images);

    expect(parsed.stationCount).toBe(3);
    expect(parsed.imageCount).toBe(2);
    expect(parsed.warnings).toHaveLength(0);

    const s1 = parsed.stations['khoi-hanh']!;
    expect(s1.sgkImageUrl).toBe('data:image/png;base64,AAA111');
    expect(s1.questions).toHaveLength(3);
    expect(s1.questions[0].prompt).toContain('\\frac{4}{10}');
    expect(s1.questions[0].hint).toContain('mẫu số');
    expect(s1.questions[0].expectedAnswer).toContain('0,4 và 0,05');
    expect(s1.questions[1].prompt).toContain('So sánh 0,4 và 0,05');
    expect(s1.questions[2].prompt).toContain('bài toán thực tế');

    const s2 = parsed.stations['tang-toc']!;
    expect(s2.sgkImageUrl).toBe('data:image/png;base64,BBB222');
    expect(s2.questions[0].prompt).toContain('\\frac{7}{10}');

    const s3 = parsed.stations['but-pha']!;
    expect(s3.questions[0].prompt).toContain('12,35');
    expect(s3.questions[2].prompt).toContain('bỏ chữ số 3');
  });

  it('tự nhận diện khi giáo viên ghi ngắn gọn Bài 1 / Bài 2 / Bài 3 (mỗi bài SGK = 1 trạm)', () => {
    const rawText = `
Bài 1: Đọc các số thập phân 0,6; 0,08.
Mở rộng 1: Viết thêm một số thập phân bé hơn 0,08.
Bài 2: Viết phân số $\\frac{3}{100}$ thành số thập phân.
Mở rộng: Giải thích vì sao cần chữ số 0 ở hàng phần mười.
Bài 3: Điền số thích hợp vào bảng giá trị hàng.
    `;

    const parsed = parseStationsFromDocxText(rawText);
    expect(parsed.stationCount).toBe(3);
    expect(parsed.stations['khoi-hanh']?.questions[0].prompt).toContain('0,6; 0,08');
    expect(parsed.stations['khoi-hanh']?.questions[1].prompt).toContain('bé hơn 0,08');
    expect(parsed.stations['tang-toc']?.questions[0].prompt).toContain('\\frac{3}{100}');
    expect(parsed.stations['but-pha']?.questions[0].prompt).toContain('bảng giá trị hàng');
  });
});

describe('Chế độ giao bài online 100% HS qua đủ 3 trạm (all-stations-core-plus-ext)', () => {
  const futureDue = new Date(Date.now() + 86_400_000);

  it('nạp 3 trạm từ bài học mẫu (mỗi trạm có Câu 1 SGK bắt buộc + 2 câu mở rộng tự chọn)', () => {
    const bai10 = SAMPLE_LESSONS.find((l) => l.id === 'bai-10-tiet-1-khai-niem-so-thap-phan')!;
    expect(bai10).toBeDefined();
    const flow = stationFlowFromLesson(bai10);
    expect(flow).toHaveLength(3);
    expect(flow[0].coreQuestion.text.length).toBeGreaterThan(5);
    expect(flow[0].extensionQuestions).toHaveLength(2);
    expect(flow[0].sgkImageUrl).toBe('/images/sgk/b10t1-bai1-tia-so.png');
    expect(flow[1].sgkImageUrl).toBe('/images/sgk/b10t1-bai2-doi-don-vi.png');
    expect(flow[2].sgkImageUrl).toBe('/images/sgk/b10t1-bai3-but-xa-don.png');
  });

  it('validateDraft chấp nhận bài chỉ có Câu 1 SGK (câu mở rộng để trống) và báo lỗi nếu thiếu Câu 1 SGK', () => {
    const flow = stationFlowFromLesson(SAMPLE_LESSONS[0]);
    flow[2].extensionQuestions[0].text = '';
    flow[2].extensionQuestions[1].text = '';

    const validDraft: AssignmentDraft = {
      title: 'Luyện tập 3 trạm Bài 10',
      lessonTitle: 'Bài 10',
      instructions: 'Hoàn thành bài SGK mỗi trạm.',
      classId: 'cls-1',
      dueAt: futureDue,
      passingScore: 75,
      mode: 'all-stations-core-plus-ext',
      stations: emptyStations(),
      allStationFlow: flow,
      essays: [],
    };
    expect(validateDraft(validDraft)).toHaveLength(0);

    // Nếu thiếu Câu 1 SGK của Trạm 2 -> phải báo lỗi
    flow[1].coreQuestion.text = '   ';
    const errs = validateDraft(validDraft);
    expect(errs.some((e) => e.includes('Câu 1 SGK (bắt buộc)'))).toBe(true);
  });

  it('splitStationFlowForPublish không tạo undefined và loại câu mở rộng rỗng', () => {
    const flow = stationFlowFromLesson(SAMPLE_LESSONS[0]);
    flow[0].extensionQuestions[1].text = '   ';
    flow[1].sgkImageUrl = undefined;

    const { publicFlow, flowKey } = splitStationFlowForPublish(flow);
    expect(publicFlow[0].extensionQuestions).toHaveLength(1);
    expect('sgkImageUrl' in publicFlow[1]).toBe(false);
    expect(flowKey[flow[0].coreQuestion.id]).toBeDefined();
  });

  it('evaluateAllStationsFlow: HS yếu chỉ cần làm xong 3 bài SGK đạt 3/3 (100%); HS giỏi làm thêm mở rộng được ghi nhận thưởng', () => {
    const flow = stationFlowFromLesson(SAMPLE_LESSONS[0]);
    const { publicFlow, flowKey } = splitStationFlowForPublish(flow);
    const key = { [ALL_FLOW_KEY]: flowKey };

    // Học sinh yếu/TB: chỉ hoàn thành 3 Câu 1 SGK ở 3 trạm, bỏ qua tất cả câu mở rộng
    const weakStudentAnswers: Record<string, string> = {
      [publicFlow[0].coreQuestion.id]: '0,4; 0,5',
      [publicFlow[1].coreQuestion.id]: '0,7; 0,09',
      [publicFlow[2].coreQuestion.id]: 'Phần nguyên 2, phần thập phân 35/100',
    };
    const weakEval = evaluateAllStationsFlow(publicFlow, weakStudentAnswers, key);
    expect(weakEval.coreCompleted).toBe(3);
    expect(weakEval.coreTotal).toBe(3);
    expect(weakEval.corePercent).toBe(100);
    expect(weakEval.extAttempted).toBe(0);

    // Học sinh khá, giỏi: làm xong 3 Câu 1 SGK + làm thêm 3 câu mở rộng
    const fastStudentAnswers: Record<string, string> = {
      ...weakStudentAnswers,
      [publicFlow[0].extensionQuestions[0].id]: 'Giải thích mở rộng 1',
      [publicFlow[1].extensionQuestions[0].id]: 'Giải thích mở rộng trạm 2',
      [publicFlow[2].extensionQuestions[1].id]: 'Thử thách nâng cao trạm 3',
    };
    const fastEval = evaluateAllStationsFlow(publicFlow, fastStudentAnswers, key);
    expect(fastEval.coreCompleted).toBe(3);
    expect(fastEval.corePercent).toBe(100);
    expect(fastEval.extAttempted).toBe(3);
  });
});
