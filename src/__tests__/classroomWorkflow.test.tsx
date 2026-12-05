import { act } from 'react';
import ReactDOM from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import {
  INITIAL_STUDENTS_5A,
  SAMPLE_LESSONS,
} from '../data/sampleLessons';
import { homeworkEssaysFromLesson, homeworkStationsFromLesson } from '../online/model';
import {
  autoBuildMixedAbilityGroups,
  buildGoogleSheetsTsv,
  loadClassrooms,
  resolveStationLeveledQuestions,
  saveClassrooms,
} from '../utils/classroomWorkflow';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('Quy trình Trạm 3 mức, Chia nhóm hỗn hợp & Dữ liệu BT đưa lên MathDiff 5', () => {
  it('chia nhóm ngẫu nhiên cân bằng Giỏi – Khá – TB và chỉ định đúng HSG làm người hỗ trợ mỗi nhóm', () => {
    const grouped = autoBuildMixedAbilityGroups(INITIAL_STUDENTS_5A, 4, () => 0.37);
    expect(grouped).toHaveLength(INITIAL_STUDENTS_5A.length);

    const byGroup = new Map<string, typeof grouped>();
    for (const st of grouped) {
      expect(st.mixedGroup).toBeTruthy();
      const arr = byGroup.get(st.mixedGroup!) ?? [];
      arr.push(st);
      byGroup.set(st.mixedGroup!, arr);
    }

    expect(byGroup.size).toBe(4);
    for (const [, members] of byGroup) {
      // Mỗi nhóm có ít nhất 1 HSG làm người hỗ trợ (peer mentor)
      const mentors = members.filter((m) => m.isPeerMentor);
      expect(mentors).toHaveLength(1);
      // Với 12 HS (4 Giỏi, 4 Khá, 4 TB) chia 4 nhóm -> mỗi nhóm có đủ 3 mức năng lực
      const abilities = new Set(members.map((m) => m.abilityLevel));
      expect(abilities.has('gioi')).toBe(true);
      expect(abilities.has('kha')).toBe(true);
      expect(abilities.has('tb')).toBe(true);
    }
  });

  it('nạp đủ ảnh SGK và 3 câu hỏi phân hóa (Câu 1 SGK, Câu 2 MR1, Câu 3 MR2) ở MỌI trạm của Bài 10 (3 tiết) và Bài 14', () => {
    const targetIds = [
      'bai-10-tiet-1-khai-niem-so-thap-phan',
      'bai-10-tiet-2-hang-doc-viet-so-thap-phan',
      'bai-10-tiet-3-luyen-tap',
      'bai-14-luyen-tap-chung-so-thap-phan',
    ];
    const uploadedLessons = targetIds.map((id) => {
      const found = SAMPLE_LESSONS.find((l) => l.id === id);
      expect(found).toBeDefined();
      return found!;
    });

    for (const lesson of uploadedLessons) {
      for (const tier of ['khoi-hanh', 'tang-toc', 'but-pha'] as const) {
        const task = lesson.stationTasks[tier];
        expect(task.sgkImageUrl).toBeTruthy();
        expect(task.sgkImageUrl!.startsWith('/images/sgk/')).toBe(true);

        const qs = resolveStationLeveledQuestions(task);
        expect(qs).toHaveLength(3);
        expect(qs.map((q) => q.level)).toEqual([1, 2, 3]);
        for (const q of qs) {
          expect(q.prompt.trim().length).toBeGreaterThan(10);
          expect(q.expectedAnswer.trim().length).toBeGreaterThan(2);
        }
      }
    }

    // Kiểm tra đáp án đã chuẩn hóa toán học cho Bài 14 Trạm 2 (4 cm² 6 mm² = 4,06 cm²)
    const b14 = SAMPLE_LESSONS.find((l) => l.id === 'bai-14-luyen-tap-chung-so-thap-phan')!;
    const b14T2Q1 = b14.stationTasks['tang-toc'].leveledQuestions![0];
    expect(b14T2Q1.expectedAnswer).toContain('4,06');
  });

  it('nạp đủ bộ Phiếu bài tập về nhà (Biện pháp 5) gồm trắc nghiệm & tự luận cho Bài 10 (T1, T2) và Bài 14', () => {
    const b10t1 = SAMPLE_LESSONS.find((l) => l.id === 'bai-10-tiet-1-khai-niem-so-thap-phan')!;
    const t1Stations = homeworkStationsFromLesson(b10t1);
    expect(t1Stations['khoi-hanh']).toHaveLength(3);
    expect(t1Stations['tang-toc']).toHaveLength(3);
    expect(t1Stations['but-pha']).toHaveLength(3);
    expect(t1Stations['khoi-hanh'][0].id.startsWith('hw-b10t1-')).toBe(true);
    expect(homeworkEssaysFromLesson(b10t1).length).toBeGreaterThanOrEqual(2);

    const b10t2 = SAMPLE_LESSONS.find((l) => l.id === 'bai-10-tiet-2-hang-doc-viet-so-thap-phan')!;
    const t2Stations = homeworkStationsFromLesson(b10t2);
    expect(t2Stations['khoi-hanh'].length).toBeGreaterThanOrEqual(3);
    expect(t2Stations['khoi-hanh'][0].id.startsWith('hw-b10t2-')).toBe(true);
    expect(homeworkEssaysFromLesson(b10t2).length).toBeGreaterThanOrEqual(1);

    const b14 = SAMPLE_LESSONS.find((l) => l.id === 'bai-14-luyen-tap-chung-so-thap-phan')!;
    const b14Stations = homeworkStationsFromLesson(b14);
    expect(b14Stations['khoi-hanh'].length).toBeGreaterThanOrEqual(3);
    expect(b14Stations['khoi-hanh'][0].id.startsWith('hw-b14-')).toBe(true);
    expect(homeworkEssaysFromLesson(b14).length).toBeGreaterThanOrEqual(1);
  });

  it('lưu và khôi phục nhiều lớp học khác nhau đồng thời đồng bộ danh sách sang key legacy', () => {
    localStorage.clear();
    const class5A = { id: 'lop-5a', name: 'Lớp 5A', students: INITIAL_STUDENTS_5A.slice(0, 4) };
    const class5B = { id: 'lop-5b', name: 'Lớp 5B', students: INITIAL_STUDENTS_5A.slice(4, 7) };

    saveClassrooms([class5A, class5B], 'lop-5b');
    const restored = loadClassrooms(INITIAL_STUDENTS_5A);
    expect(restored.classrooms).toHaveLength(2);
    expect(restored.activeClassId).toBe('lop-5b');
    expect(restored.classrooms[1].students).toHaveLength(3);

    const legacy = JSON.parse(localStorage.getItem('mathdiff5_students_v1') || '[]');
    expect(legacy).toHaveLength(3);
  });

  it('xuất đúng định dạng TSV Google Sheets (cả bản đầy đủ và bản ẩn danh HS01.. cho Biện pháp 4)', () => {
    const rows = [
      {
        code: 'HS01',
        name: 'Nguyễn Minh An',
        stationLabel: 'Khởi Hành',
        submitted: 'Đã nộp',
        scoreText: '4/5',
        percent: '80%',
        passedText: 'Đạt',
        wrongDetails: 'Câu 3: Nhầm 0,05 thành 0,5',
        essayScore: '8/10',
        feedback: 'Cần ôn lại hàng phần trăm',
      },
    ];

    const fullTsv = buildGoogleSheetsTsv(rows, false);
    expect(fullTsv).toContain('Họ và tên');
    expect(fullTsv).toContain('Nguyễn Minh An');
    expect(fullTsv.split('\n')).toHaveLength(2);

    const anonTsv = buildGoogleSheetsTsv(rows, true);
    expect(anonTsv).not.toContain('Họ và tên');
    expect(anonTsv).not.toContain('Nguyễn Minh An');
    expect(anonTsv).toContain('HS01');
  });
});

describe('Tích hợp UI: 6 Năng lực AI, Quản lý nhiều lớp & Tiến trình Trạm tuần tự', () => {
  let container: HTMLDivElement;
  let root: ReactDOM.Root;

  beforeEach(() => {
    localStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = ReactDOM.createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it('hiển thị thanh 6 Năng lực AI (Biện pháp 3), tiến trình 3 mức/Trạm và Show kết quả các nhóm', () => {
    act(() => {
      root.render(<App />);
    });

    // Thanh tổng quan 6 năng lực AI sư phạm
    expect(container.textContent).toContain('6 năng lực AI sư phạm');

    // Bước 3 mặc định: tiến trình tuần tự từng trạm + 3 câu hỏi phân hóa + bảng kết quả các nhóm
    expect(container.textContent).toContain('Câu 1');
    expect(container.textContent).toContain('Câu 2');
    expect(container.textContent).toContain('Câu 3');
    expect(container.textContent).toContain('Hiển thị kết quả tất cả các nhóm');
    expect(container.textContent).toContain('Chốt trạm Khởi hành → Sang trạm Tăng tốc');

    // Chuyển sang Bước 1: quản lý nhiều lớp, nút xóa HS & chia nhóm hỗn hợp Giỏi – Khá – TB + AI 2
    const navButtons = Array.from(container.querySelectorAll<HTMLButtonElement>('nav button'));
    act(() => {
      navButtons[0].click();
    });
    expect(container.textContent).toContain('Thêm lớp khác');
    expect(container.textContent).toContain('Xóa hết HS');
    expect(container.textContent).toContain('Chia ngẫu nhiên Giỏi – Khá – TB');
    expect(container.textContent).toContain('AI 2');

    // Chuyển sang Bước 2: AI 1 tự tạo câu hỏi & nhập file Word .docx
    act(() => {
      navButtons[1].click();
    });
    expect(container.textContent).toContain('AI 1');
    expect(container.textContent).toContain('.docx');

    // Chuyển sang Bước 5: AI 3, 4, 5, 6 sau luyện tập
    act(() => {
      navButtons[4].click();
    });
    expect(container.textContent).toContain('AI 3 & 4');
    expect(container.textContent).toContain('AI 5');
    expect(container.textContent).toContain('AI 6');
  });
});
