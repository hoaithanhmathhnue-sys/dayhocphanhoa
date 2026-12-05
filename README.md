# MathDiff 5 AI — Điều phối dạy học phân hóa Toán 5 (Kết nối tri thức)

Ứng dụng web hỗ trợ giáo viên thực hiện **Biện pháp 3: Vận dụng trí tuệ nhân tạo hỗ trợ tổ chức hoạt động dạy học phân hóa trên lớp** (kết nối **Biện pháp 4 — AI phân tích dữ liệu lỗi sai & Google Sheets** và **Biện pháp 5 — Phiếu bài tập về nhà phân hóa**, môn Toán lớp 5 — bộ sách *Kết nối tri thức với cuộc sống*), tối ưu cho lớp học **1 máy tính giáo viên + màn hình tương tác / Tivi thông minh** hoặc **làm việc theo nhóm**.

> 📘 **Xem tài liệu hướng dẫn chi tiết dành cho giáo viên:** **[HUONG_DAN_SU_DUNG.md](HUONG_DAN_SU_DUNG.md)** *(chức năng ứng dụng, 6 năng lực AI sư phạm, 4 cách đưa bài lên web, cách xóa HS / thêm lớp khác, và kịch bản tổ chức nhóm & trình chiếu kết quả các nhóm trên Tivi).*

---

## 🤖 6 năng lực AI sư phạm (nổi bật bản chất trí tuệ nhân tạo — Biện pháp 3 & 4)

- **AI 1 — Tự tạo câu hỏi theo yêu cầu:** Tạo bộ 3 câu phân hóa theo trạm (SGK / mở rộng 1 / mở rộng 2) hoặc trắc nghiệm theo yêu cầu riêng của GV để thẩm định trước khi dùng.
- **AI 2 — Phân tích dữ liệu & đề xuất nhóm học sinh:** Đọc dữ liệu ẩn danh (`HS01..`) đề xuất chia nhóm hỗn hợp **Giỏi – Khá – TB** kèm chỉ định **HSG hỗ trợ bạn** và áp dụng trong 1 lần bấm.
- **AI 3 — Phân tích câu trả lời & nhận diện lỗi sai:** Gom cụm bản chất lỗi sai phổ biến của cả lớp từ kết quả trạm trên lớp, luyện tập Bước 5 và bài tập về nhà online.
- **AI 4 — Đề xuất nội dung cần ôn tập:** Chỉ ra 2–4 mảng kiến thức trọng tâm cần chốt/ôn tập ở tiết tiếp theo.
- **AI 5 — Đề xuất lời giải thích & phản hồi cá nhân hóa:** Sinh lời động viên và giải thích đúng vào lỗi riêng của từng nhóm / từng học sinh.
- **AI 6 — Đề xuất bài tập tiếp theo:** Tự sinh 3 câu hỏi bù lấp lỗ hổng dựa trên kết quả vừa thu thập và nạp thẳng vào phần luyện tập hoặc phiếu giao bài online.

---

## 🌟 Tính năng nổi bật (hợp nhất vào quy trình 5 bước & giao bài online)

1. **Bước 1 — Lớp & phân nhóm**:
   - Hỗ trợ **thêm nhiều lớp khác nhau**, xóa từng học sinh hoặc xóa cả danh sách để nhập lớp thật (từ Excel/Word/CSV).
   - Chế độ **nhóm hỗn hợp (Giỏi – Khá – TB)** chia ngẫu nhiên cân bằng & gắn `⭐ HSG hỗ trợ` + **AI 2**, song song với chế độ **3 trạm năng lượng** (🌱 Trạm Khởi hành, 🚀 Trạm Tăng tốc, 🌟 Trạm Bứt phá).
2. **Bước 2 — Xưởng AI phân tích giáo án (`.docx`, `.pdf`), khung soạn 3 trạm SGK + mở rộng & đẩy file Word**:
   - Cho phép giáo viên **kéo-thả hoặc tải trực tiếp file giáo án Word (`.docx`) hoặc PDF (`.pdf`, kể cả bản scan)** để Gemini AI (`gemini-3.8-flash`, tự động fallback chống quá tải `503`) đọc trực tiếp, rút yêu cầu cần đạt và tự chia bài tập SGK vào 3 trạm phân hóa.
   - Tích hợp **tải file Word mẫu 3 trạm (`Mau_soan_3_tram_MathDiff5.docx`)**, **đẩy 1 file `.docx` chia thẳng mỗi bài tập SGK vào 1 trạm** (kèm ảnh đề bài SGK + MathType/Equation/OMML sang KaTeX offline), và nút **AI 1: Tự tạo câu mở rộng 1 & 2 từ Câu 1 SGK** trong 1 lần bấm.
3. **Bước 3 — 100% HS đi qua đủ 3 trạm (Câu 1 SGK bắt buộc + Câu 2, 3 mở rộng tự chọn), học cụ cảm ứng & trình chiếu kết quả các nhóm**:
   - Nạp sẵn trọn bộ dữ liệu kèm **10 ảnh SGK** và **3 câu hỏi phân hóa ở mỗi trạm** (`★ Câu 1: bài tập SGK bắt buộc` để HS yếu hoàn thành là đạt chuẩn chuyển trạm; `+ Câu 2 & Câu 3: mở rộng tự chọn` cho HS khá, giỏi làm nhanh xong trước) cho **Bài 10 (Tiết 1, 2, 3)**, **Bài 14 (Luyện tập chung)**, **Bài 21**, Bài 19, Bài 22.
   - Tích hợp **bảng kết quả các nhóm hỗn hợp** (tự gắn huy hiệu `✅ Đạt chuẩn trạm (xong SGK)` và `⭐ +1/+2 mở rộng`, hỗ trợ chụp ảnh phiếu), nút **Hiển thị kết quả tất cả các nhóm (Tivi)**, **chọn 1 nhóm chữa bài** (thủ công hoặc ngẫu nhiên + **AI 5**), rồi mới bấm **Chốt trạm → Sang trạm tiếp theo**.
4. **Bước 4 — Bức tường đa cách giải**:
   - Ghi nhận các hướng giải khác nhau (hoặc ghim trực tiếp từ nhóm vừa chữa bài ở Bước 3) và nhờ AI gợi ý câu hỏi thảo luận sâu.
5. **Bước 5 — Trợ lý "AI ứng biến nóng", luyện tập 3 trạm & trung tâm AI 3–4–5–6**:
   - Làm bài trắc nghiệm phân hóa hiển thị KaTeX trực tiếp trên Tivi; phân tích lỗi sai (**AI 3–4**), sinh phản hồi (**AI 5**), và nạp ngay bài tập tiếp theo (**AI 6**) vào phần luyện tập.

---

## 📮 Giao bài online (phân quyền giáo viên / học sinh)

Ngoài phần dạy trên lớp (không cần đăng nhập), ứng dụng có thêm chức năng **giao bài tập về nhà**:

- **Giáo viên** (`#/giao-bai`) đăng nhập Google → tạo nhiều lớp (mã lớp 6 kí tự) hoặc tạo nhanh tài khoản nhóm → cấp **mã PIN 6 số** và in phiếu đăng nhập → chọn **2 chế độ giao bài**:
  1. **100% HS đi qua đủ 3 trạm (SGK bắt buộc + mở rộng tự chọn):** mỗi bài tập SGK đặt vào 1 trạm (hỗ trợ đẩy file Word `.docx` 3 trạm + ảnh SGK + AI 1 tự tạo câu mở rộng), HS yếu xong Câu 1 SGK là chuyển trạm ngay, HS khá, giỏi làm thêm câu mở rộng.
  2. **Phiếu phân hóa theo trạm cố định (BTVN Biện pháp 5):** mỗi em chỉ thấy bộ câu trắc nghiệm trạm mình + tự luận.
  - Xem bảng điểm (`SGK: 3/3 trạm` + `⭐ +MR`), hiển thị kết quả tất cả các nhóm trên Tivi, chạy **AI 3–4–5–6**, xuất CSV và đồng bộ **Google Sheets**.
- **Học sinh** (`#/hoc-sinh`) đăng nhập bằng mã lớp + số thứ tự + PIN → đi qua từng trạm tuần tự (với chế độ 3 trạm) hoặc làm phiếu trạm mình (với chế độ BTVN), nộp một lần, xem đáp án và lời giải thích sau khi nộp, xem nhận xét của giáo viên.
- Dữ liệu lưu trên **Firebase (Authentication + Firestore, gói Spark miễn phí)**; phân quyền bằng [`firestore.rules`](firestore.rules).

## 📚 Thư viện bài học (`#/bai-hoc`)

- Tự soạn bài mới (không cần AI) hoặc mở Xưởng AI; sửa đầy đủ: thông tin chung, tình huống và số liệu cho học cụ, ảnh minh họa (tự nén), 3 câu hỏi phân hóa & ảnh SGK của 3 trạm, cách giải mẫu, quy tắc, câu luyện tập theo trạm (hỗ trợ nhập Word `.docx`).
- Nhân bản bài mẫu để sửa, xóa bài, "Dạy bài này" mở thẳng bài ở trang dạy trên lớp.
- Xuất/nhập tệp `.json` để chia sẻ trong tổ chuyên môn; đăng nhập Google để đồng bộ hai chiều giữa các máy.
- Cài đặt Firebase: xem **[HUONG_DAN_FIREBASE.md](HUONG_DAN_FIREBASE.md)**. Kiểm thử luật bảo mật: `npm run test:rules` (cần Java 11+).

---

## 🚀 Hướng dẫn chạy thử và triển khai trên Vercel

### 1. Chạy thử trên máy cá nhân
```bash
npm install
npm run dev
```

### 2. Đẩy mã nguồn lên GitHub
```bash
git add -A
git commit -m "Cập nhật MathDiff 5 AI"
git push -u origin main
```

### 3. Triển khai lên Vercel
1. Truy cập [vercel.com](https://vercel.com) → bấm **Add New...** → **Project**.
2. Chọn kho lưu trữ trên GitHub → bấm **Import** (Vite tự nhận diện `npm run build` và thư mục `dist`).
3. *(Tùy chọn)* Thêm biến môi trường `VITE_GEMINI_API_KEYS` hoặc để trống để giáo viên tự nhập trực tiếp qua nút **Cấu hình API Key** trên giao diện web.

## Tác giả

**Lê Thị Ngọc Mai** — Giáo viên Trường Tiểu học Lý Thường Kiệt.
