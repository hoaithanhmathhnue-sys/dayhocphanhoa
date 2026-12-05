import { describe, expect, it } from 'vitest';
import {
  extractLessonMetadataFromText,
  formatFileSizeVi,
  loadLessonPlanFile,
} from '../utils/lessonPlanFileLoader';

describe('lessonPlanFileLoader — đọc giáo án Word (.docx) và PDF (.pdf) tại Bước 2', () => {
  it('trích xuất chính xác số hiệu bài, tên bài, yêu cầu cần đạt và khởi động từ văn bản giáo án', () => {
    const sampleDocText = `
KẾ HOẠCH BÀI DẠY MÔN TOÁN LỚP 5
Bài 24: Phép nhân số thập phân với số tự nhiên
I. Yêu cầu cần đạt
- Thực hiện được phép nhân một số thập phân với một số tự nhiên.
- Vận dụng giải bài toán thực tế tính khối lượng gạo, chu vi mảnh vườn.
II. Đồ dùng dạy học
- Bảng phụ, màn hình tương tác.
III. Các hoạt động dạy học
Hoạt động 1: Khởi động
Mỗi can mật ong chứa 1,25 lít. Hỏi 3 can mật ong như thế chứa bao nhiêu lít?
Hoạt động 2: Luyện tập
Bài 1: Đặt tính rồi tính.
    `;

    const meta = extractLessonMetadataFromText(sampleDocText, 'Giao_an_Toan5.docx');
    expect(meta.lessonCode).toBe('Bài 24');
    expect(meta.title).toBe('Phép nhân số thập phân với số tự nhiên');
    expect(meta.objectives).toContain('phép nhân một số thập phân');
    expect(meta.contextIdea).toContain('1,25 lít');
  });

  it('tự nhận diện số hiệu bài và tên bài từ tên file PDF khi chưa có text', () => {
    const meta = extractLessonMetadataFromText('', 'Bai_26_Hinh_thang_Dien_tich_hinh_thang.pdf');
    expect(meta.lessonCode).toBe('Bài 26');
    expect(meta.title).toBe('Hinh thang Dien tich hinh thang');
  });

  it('đọc thành công file giáo án PDF sang base64 multimodal và từ chối định dạng không hỗ trợ', async () => {
    const pdfBytes = new TextEncoder().encode('%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF');
    const pdfFile = new File([pdfBytes], 'Bai_40_Ti_so_phan_tram.pdf', {
      type: 'application/pdf',
    });
    const loaded = await loadLessonPlanFile(pdfFile);
    expect(loaded.fileType).toBe('pdf');
    expect(loaded.pdfBase64).toBeTruthy();
    expect(loaded.detectedMeta.lessonCode).toBe('Bài 40');

    const badFile = new File(['hello'], 'giao_an.txt', { type: 'text/plain' });
    await expect(loadLessonPlanFile(badFile)).rejects.toThrow(/Định dạng tệp chưa được hỗ trợ/);

    const emptyPdf = new File([], 'trong.pdf', { type: 'application/pdf' });
    await expect(loadLessonPlanFile(emptyPdf)).rejects.toThrow(/đang trống/);
  });

  it('định dạng dung lượng tệp chuẩn dấu phẩy tiếng Việt', () => {
    expect(formatFileSizeVi(512)).toBe('512 B');
    expect(formatFileSizeVi(1536)).toBe('1,5 KB');
    expect(formatFileSizeVi(2.5 * 1024 * 1024)).toBe('2,50 MB');
  });
});
