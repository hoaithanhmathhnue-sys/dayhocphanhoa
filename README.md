# MathDiff 5 AI — Điều Phối Dạy Học Phân Hóa Toán 5 (Kết Nối Tri Thức)

Ứng dụng Web hỗ trợ giáo viên thực hiện **Biện pháp 3: Vận dụng trí tuệ nhân tạo hỗ trợ tổ chức hoạt động dạy học phân hóa trên lớp** (Môn Toán lớp 5 — Bộ sách *Kết nối tri thức với cuộc sống*), được thiết kế tối ưu cho lớp học có **1 Máy tính Giáo viên + Màn hình tương tác / Tivi thông minh**.

---

## 🌟 Tính năng nổi bật (Hợp nhất 5 nền tảng vào 1 quy trình 5 Bước)

1. **Bước 1 — Quản lý Lớp & Phân Trạm Linh Hoạt *(Cảm hứng ClassDojo)***:
   - Chia lớp vào 3 Trạm mang tên tích cực tránh mặc cảm: 🌱 **Trạm Khởi Hành**, 🚀 **Trạm Tăng Tốc**, 🌟 **Trạm Bứt Phá**.
   - Điều chuyển Trạm linh hoạt 1-click ngay trong tiết học, thưởng Huy hiệu nỗ lực và gọi ngẫu nhiên đại diện từng Trạm lên Màn hình Tivi.
2. **Bước 2 — Xưởng AI Thiết kế & Bàn Thẩm định Giáo viên *(Classroom + Gemini)***:
   - Tích hợp `gemini-3.8-flash` (kèm cơ chế tự động fallback chống lỗi quá tải `503`) và hỗ trợ cả **Gemini API** lẫn **Agent Platform API**.
   - Có bước **Giáo viên kiểm duyệt & chỉnh sửa** trước khi chiếu nhiệm vụ lên màn hình lớp.
3. **Bước 3 — Sân khấu Tình huống, Học cụ Cảm ứng & Live Dashboard *(Nearpod + Quizizz)***:
   - Nạp sẵn bộ kịch bản demo chuẩn SGK Toán 5 KNTT: **Bài 21: So sánh các số thập phân** (3 cây cầu *2,29 km; 3,5 km; 2,75 km*), trọn bộ **3 tiết Bài 10: Khái niệm số thập phân** (**Tiết 1**: đo độ dài đồ vật *0,6 m; 1,25 m; 0,172 m* & Cầu Nhật Tân; **Tiết 2**: *Hàng của số thập phân. Đọc, viết số thập phân* với mô hình *2,38*, bảng hàng *325,431* & chú hải cẩu; **Tiết 3**: *Luyện tập* góc vườn xanh *4,8 m; 1,25 m; 0,935 m* & lập số từ 4 thẻ), **Bài 14: Luyện tập chung** (cân nặng 1 lít các chất lỏng *0,79 kg; 1,026 kg; 1,36 kg*), cùng Bài 19 và Bài 22.
   - Tích hợp học cụ cảm ứng theo từng Trạm: **Bảng tách hàng số thập phân** (hỗ trợ tới hàng phần nghìn), **Sắp xếp thứ tự**, **Trục số tương tác & kiểm chứng đổi đơn vị**, **Hộp gợi ý mở khóa từng bước (không lộ đáp án)** và **Live Dashboard** theo dõi tiến độ real-time.
4. **Bước 4 — Bức Tường Đa Cách Giải *(Padlet)***:
   - Ghi nhận các hướng giải khác nhau (so sánh phần nguyên, đổi sang mét, trục số, phân tích nhầm lẫn thường gặp) và nhờ AI gợi ý câu hỏi thảo luận sâu.
5. **Bước 5 — Trợ lý "AI Ứng Biến Nóng" & Đấu trường Luyện tập 3 Trạm**:
   - 1-Click tạo câu hỏi gỡ rối lỗi sai hoặc thử thách *"Nếu thay đổi dữ kiện..."* cho học sinh hoàn thành sớm; làm bài trắc nghiệm phân hóa trực tiếp trên bảng Tivi có giải thích chi tiết.

---

## 📮 Giao bài online (phân quyền Giáo viên / Học sinh)

Ngoài phần dạy trên lớp (không cần đăng nhập), ứng dụng có thêm chức năng **giao bài tập về nhà**:

- **Giáo viên** (`#/giao-bai`) đăng nhập Google → tạo lớp (mã lớp 6 kí tự) → thêm học sinh, ứng dụng tự cấp **mã PIN 6 số** và in phiếu đăng nhập → giao bài trắc nghiệm **theo trạm** (nạp sẵn từ bài học, tự soạn hoặc nhờ AI tạo rồi duyệt) kèm câu tự luận → xem bảng điểm, chấm tự luận, nhận xét, cho làm lại, xuất CSV.
- **Học sinh** (`#/hoc-sinh`) đăng nhập bằng mã lớp + số thứ tự + PIN, chỉ thấy bộ câu của trạm mình, nộp một lần, xem đáp án và lời giải thích sau khi nộp, xem nhận xét của giáo viên.
- Dữ liệu lưu trên **Firebase (Authentication + Firestore, gói Spark miễn phí)**; phân quyền bằng [`firestore.rules`](firestore.rules) (vai trò không lưu trong dữ liệu nên không tự nâng quyền được; đáp án tách riêng, HS chỉ đọc sau khi nộp).
- **Thêm lớp từ file Excel/Word** (`.xlsx`, `.docx`, `.csv`, `.txt`): tự nhận cột "Họ và tên" hoặc "Họ đệm" + "Tên", cột "Trạm" nếu có; dùng được ở cả Bước 1 và phần giao bài online; đọc ngay trên trình duyệt.

## 📚 Thư viện bài học (`#/bai-hoc`)

- Tự soạn bài mới (không cần AI) hoặc mở Xưởng AI; sửa đầy đủ: thông tin chung, tình huống và số liệu cho học cụ, ảnh minh hoạ (tự nén), nhiệm vụ và gợi ý 3 trạm, cách giải mẫu, quy tắc, câu luyện tập theo trạm.
- Nhân bản bài mẫu để sửa, xoá bài, "Dạy bài này" mở thẳng bài ở trang dạy trên lớp.
- Xuất/nhập tệp `.json` để chia sẻ trong tổ chuyên môn (bài trùng mã được nhập thành bản mới, không ghi đè).
- Đăng nhập Google để lưu bài lên tài khoản (Firestore `teacherLessons`) và đồng bộ hai chiều giữa các máy.
- Cài đặt: xem **[HUONG_DAN_FIREBASE.md](HUONG_DAN_FIREBASE.md)**. Kiểm thử luật bảo mật: `npm run test:rules` (cần Java 11+).

---

## 🚀 Hướng dẫn Đưa lên GitHub & Deploy qua Vercel.com

### 1. Chạy thử trên máy cá nhân
```bash
npm install
npm run dev
```

### 2. Đẩy mã nguồn lên GitHub
```bash
git init
git add .
git commit -m "feat: khoi tao web app MathDiff 5 AI day hoc phan hoa Toan 5"
git branch -M main
git remote add origin https://github.com/<ten-tai-khoan>/<ten-repo>.git
git push -u origin main
```

### 3. Deploy lên Vercel (1 phút)
1. Truy cập [vercel.com](https://vercel.com) → bấm **Add New...** → **Project**.
2. Chọn kho lưu trữ (Repository) vừa tạo trên GitHub → bấm **Import**.
3. Framework Preset sẽ tự động nhận diện là **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
4. *(Tuỳ chọn)* Mở mục **Environment Variables** nếu muốn cài sẵn key hệ thống:
   - `VITE_GEMINI_API_KEYS`: nhập 1 hoặc nhiều key cách nhau bởi dấu phẩy (hoặc bỏ trống để giáo viên tự nhập trực tiếp qua nút **Cấu hình API Key** trên giao diện web).
5. Bấm **Deploy** và sử dụng đường link chính thức ngay trên lớp học!

## Tác giả

**Lê Thị Ngọc Mai** — Giáo viên Trường Tiểu học Lý Thường Kiệt.
