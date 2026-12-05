import { act } from 'react';
import ReactDOM from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';
import { OnlineShell } from '../online/ui';

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe('App Integration Render & 5-Step Navigation', () => {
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

  it('hiển thị mặc định kịch bản Bài 21 với đầy đủ 3 cây cầu và chuyển mượt qua cả 5 Bước', () => {
    act(() => {
      root.render(<App />);
    });

    expect(container.textContent).toContain('MathDiff 5 AI');
    expect(container.textContent).toContain('Bài 21: So sánh các số thập phân');
    expect(container.textContent).toContain('Cầu Long Biên');
    expect(container.textContent).toContain('2,29 km');
    expect(container.textContent).toContain('Cầu An Đông');
    expect(container.textContent).toContain('3,5 km');
    expect(container.textContent).toContain('Cầu Cần Thơ');
    expect(container.textContent).toContain('2,75 km');

    // Chuyển sang Bước 1: Quản lý Lớp & Phân Trạm
    const navButtons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('nav button'),
    );
    expect(navButtons.length).toBe(5);

    act(() => {
      navButtons[0].click();
    });
    expect(container.textContent).toContain('Bước 1: Quản lý lớp 5A & phân trạm linh hoạt');
    expect(container.textContent).toContain('Chọn tất cả');

    // Chọn tất cả học sinh ở Trạm Khởi hành và đưa sang Trạm Tăng tốc
    const selectAllBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.includes('Chọn tất cả'),
    );
    expect(selectAllBtn).toBeDefined();
    act(() => {
      selectAllBtn!.click();
    });
    expect(container.textContent).toContain('Đưa 6 HS sang Trạm Tăng tốc');
    const moveNextBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.includes('Đưa 6 HS sang Trạm Tăng tốc'),
    );
    act(() => {
      moveNextBtn!.click();
    });
    expect(container.textContent).toContain('Chưa có học sinh trong trạm này.');

    // Chuyển sang Bước 4: Bức tường đa cách giải
    act(() => {
      navButtons[3].click();
    });
    expect(container.textContent).toContain('Bước 4: Bức tường đa cách giải');

    // Chuyển sang Bước 5: AI ứng biến nóng & luyện tập
    act(() => {
      navButtons[4].click();
    });
    expect(container.textContent).toContain('Bước 5: Trợ lý "AI ứng biến nóng"');
  });

  it('chuyển mượt qua cả 3 tiết Bài 10 và Bài 14 với học cụ phần nghìn, bức tường và luyện tập', () => {
    act(() => {
      root.render(<App />);
    });

    const lessonSelect = container.querySelector<HTMLSelectElement>(
      'select[aria-label="Chọn bài học Toán 5"]',
    );
    expect(lessonSelect).not.toBeNull();

    const selectLessonById = (id: string) => {
      act(() => {
        const setter = Object.getOwnPropertyDescriptor(
          HTMLSelectElement.prototype,
          'value',
        )?.set;
        setter?.call(lessonSelect, id);
        lessonSelect!.dispatchEvent(new Event('change', { bubbles: true }));
      });
    };

    // Bài 10 (Tiết 1): Khái niệm số thập phân
    selectLessonById('bai-10-tiet-1-khai-niem-so-thap-phan');
    expect(container.textContent).toContain('Bài 10 (Tiết 1): Khái niệm số thập phân');
    expect(container.textContent).toContain('0,172 m');
    expect(container.textContent).not.toContain('Bảng tách hàng trực quan');

    // Bài 10 (Tiết 2): Hàng của số thập phân. Đọc, viết số thập phân
    selectLessonById('bai-10-tiet-2-hang-doc-viet-so-thap-phan');
    expect(container.textContent).toContain(
      'Bài 10 (Tiết 2): Hàng của số thập phân. Đọc, viết số thập phân',
    );
    expect(container.textContent).toContain('1,675 đơn vị');
    expect(container.textContent).not.toContain('Bảng tách hàng trực quan');

    // Bài 10 (Tiết 3): Luyện tập (Góc vườn xanh)
    selectLessonById('bai-10-tiet-3-luyen-tap');
    expect(container.textContent).toContain(
      'Bài 10 (Tiết 3): Khái niệm số thập phân (Luyện tập)',
    );
    expect(container.textContent).toContain('0,935 m');
    expect(container.textContent).toContain('4,8 m');

    // Bài 14: Luyện tập chung
    selectLessonById('bai-14-luyen-tap-chung-so-thap-phan');
    expect(container.textContent).toContain('Bài 14: Luyện tập chung (Số thập phân)');
    expect(container.textContent).toContain('1,026 kg');
    expect(container.textContent).toContain('Mật ong (1 lít)');
    expect(container.textContent).not.toContain('Bảng tách hàng trực quan');

    // Chuyển sang Bước 4 kiểm tra Bức tường Đa Cách Giải của Bài 14
    const navButtons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('nav button'),
    );
    act(() => {
      navButtons[3].click();
    });
    expect(container.textContent).toContain('4,75 kg = 4 kg 75 g');

    // Chuyển sang Bước 5 kiểm tra Quy tắc và Câu luyện tập của Bài 14
    act(() => {
      navButtons[4].click();
    });
    expect(container.textContent).toContain('37,364');
  });

  it('chế độ Tivi/HS chỉ cho xem gợi ý và ẩn nút Chữa bài / đáp án ở Bước 3', () => {
    act(() => {
      root.render(<App />);
    });

    // Mặc định (chế độ GV): thấy nút Chữa bài / đáp án
    expect(container.textContent).toContain('Chữa bài / đáp án');
    expect(container.textContent).toContain('Gợi ý');

    // Bật Chế độ Tivi (chiếu cho HS): ẩn nút Chữa bài / đáp án, vẫn còn Gợi ý
    const tvBtn = Array.from(container.querySelectorAll<HTMLButtonElement>('button')).find(
      (b) => b.textContent?.includes('Chế độ Tivi'),
    );
    expect(tvBtn).toBeDefined();
    act(() => {
      tvBtn!.click();
    });

    expect(container.textContent).not.toContain('Chữa bài / đáp án');
    expect(container.textContent).toContain('Gợi ý');
  });

  it('OnlineShell ẩn hoàn toàn nút Về trang dạy trên lớp khi bật hideBackToClass cho chế độ học sinh', () => {
    act(() => {
      root.render(
        <OnlineShell
          title="MathDiff 5 AI · Học sinh làm bài"
          subtitle="Bài tập về nhà môn Toán lớp 5"
          requireFirebase={false}
          hideBackToClass
        >
          <div>Nội dung học sinh</div>
        </OnlineShell>,
      );
    });

    expect(container.textContent).toContain('Nội dung học sinh');
    expect(container.textContent).not.toContain('Về trang dạy trên lớp');
    expect(container.textContent).not.toContain('Cấu hình API Key');
    expect(container.querySelector('a[href="#/"]')).toBeNull();
  });

  it('OnlineShell luôn hiển thị nút Cấu hình API Key khi bật showApiKeyConfig cho giáo viên', () => {
    act(() => {
      root.render(
        <OnlineShell
          title="MathDiff 5 AI · Giao bài online"
          subtitle="Dành cho giáo viên"
          requireFirebase={false}
          showApiKeyConfig
        >
          <div>Nội dung giáo viên</div>
        </OnlineShell>,
      );
    });

    expect(container.textContent).toContain('Cấu hình API Key');
    expect(container.textContent).toContain('Về trang dạy trên lớp');
  });
});
