import { act } from 'react';
import ReactDOM from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import App from '../App';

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
    expect(container.textContent).toContain('Bước 1: Quản lý Lớp 5A & Phân Trạm Linh Hoạt');

    // Chuyển sang Bước 4: Bức tường Đa Cách Giải
    act(() => {
      navButtons[3].click();
    });
    expect(container.textContent).toContain('Bước 4: Bức Tường Đa Cách Giải');

    // Chuyển sang Bước 5: AI Ứng biến nóng & Luyện tập
    act(() => {
      navButtons[4].click();
    });
    expect(container.textContent).toContain('Bước 5: Trợ Lý "AI Ứng Biến Nóng"');
  });

  it('chuyển mượt sang Bài 10 và Bài 14 với đầy đủ học cụ phần nghìn, bức tường và luyện tập', () => {
    act(() => {
      root.render(<App />);
    });

    const lessonSelect = container.querySelector<HTMLSelectElement>(
      'select[aria-label="Chọn bài học Toán 5"]',
    );
    expect(lessonSelect).not.toBeNull();

    // Chọn Bài 10: Khái niệm số thập phân
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        'value',
      )?.set;
      setter?.call(lessonSelect, 'bai-10-khai-niem-so-thap-phan');
      lessonSelect!.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(container.textContent).toContain('Bài 10: Khái niệm số thập phân');
    expect(container.textContent).toContain('0,172 m');
    expect(container.textContent).toContain('Phần nghìn');

    // Chọn Bài 14: Luyện tập chung
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(
        HTMLSelectElement.prototype,
        'value',
      )?.set;
      setter?.call(lessonSelect, 'bai-14-luyen-tap-chung-so-thap-phan');
      lessonSelect!.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(container.textContent).toContain('Bài 14: Luyện tập chung (Số thập phân)');
    expect(container.textContent).toContain('1,026 kg');
    expect(container.textContent).toContain('Mật ong (1 lít)');
    expect(container.textContent).toContain('Phần nghìn');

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
});
