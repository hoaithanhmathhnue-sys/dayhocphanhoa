# Hướng Dẫn Sử Dụng MathDiff 5 AI (Phiên bản Chuyên đề Biện pháp 3–4–5)

**Tác giả:** Lê Thị Ngọc Mai — Giáo viên Trường Tiểu học Lý Thường Kiệt  
**Ứng dụng:** MathDiff 5 AI — Dạy học phân hóa môn Toán lớp 5 (Bộ *Kết nối tri thức với cuộc sống*)  
**Địa chỉ triển khai:** `https://dayhocphanhoatoan5.vercel.app/`

---

## 1. Toàn bộ chức năng của Web App MathDiff 5 AI

Ứng dụng gồm **3 khu vực chính** liên kết chặt chẽ với nhau, phục vụ trọn vẹn từ khâu chuẩn bị bài, tổ chức dạy học phân hóa trên lớp đến giao bài về nhà và phân tích dữ liệu bằng AI:

| Khu vực | Đường dẫn / Nút bấm | Chức năng chính |
|---|---|---|
| **A. Dạy học phân hóa trên lớp (5 Bước)** | Trang chủ (`#/`) | **Bước 1:** Quản lý nhiều lớp học, chia nhóm hỗn hợp (Giỏi – Khá – TB, HSG hỗ trợ bạn) hoặc 3 Trạm năng lượng + **AI 2** đề xuất nhóm.<br>**Bước 2:** Xưởng AI soạn bài giảng phân hóa + **AI 1** tự tạo câu hỏi theo yêu cầu + Nhập câu hỏi từ file Word `.docx`.<br>**Bước 3:** Tổ chức **Trạm tuần tự** (Trạm 1 Khởi Hành → Trạm 2 Tăng Tốc → Trạm 3 Bứt Phá), mỗi trạm có **ảnh SGK + 3 câu hỏi phân hóa (Câu 1 SGK, Câu 2 Mở rộng 1, Câu 3 Mở rộng 2)** + Học cụ cảm ứng (Bảng tách hàng phần nghìn, Sắp xếp, Trục số) + **Bảng Show kết quả tất cả các nhóm & Chọn 1 nhóm chữa bài**.<br>**Bước 4:** Bức tường Đa Cách Giải — ghim cách làm hay & lỗi sai cần tránh, AI gợi ý câu hỏi đào sâu.<br>**Bước 5:** Trợ lý AI Ứng biến nóng + Đấu trường Luyện tập 3 Trạm + **AI 3, 4, 5, 6** phân tích lỗi sai, gợi ý ôn tập, phản hồi cá nhân và đề xuất bài tập tiếp theo. |
| **B. Thư viện bài học** | Nút **Thư viện bài học** (`#/bai-hoc`) | Quản lý kho bài dạy (đã nạp sẵn trọn bộ **Bài 10 Tiết 1–2–3**, **Bài 14 Luyện tập chung**, **Bài 21**, **Bài 19**, **Bài 22**); tự soạn hoặc nhân bản để sửa 3 câu hỏi/trạm, ảnh SGK, nhập câu từ file Word `.docx`, xuất/nhập `.json` chia sẻ tổ chuyên môn, đồng bộ cloud qua tài khoản Google. |
| **C. Giao bài online & Cổng Học sinh** | **Giao bài online** (`#/giao-bai`) & **Học sinh** (`#/hoc-sinh`) | Giáo viên tạo nhiều lớp (hoặc tạo nhanh tài khoản `Nhóm 1..6`), in phiếu PIN 6 số cho HS/Nhóm, giao phiếu phân hóa 3 mức (nạp sẵn trọn bộ **Phiếu BTVN Biện pháp 5** kèm tự luận) → Học sinh làm bài, xem giải thích chi tiết sau khi nộp → Giáo viên **Show kết quả các nhóm trên Tivi**, chạy **AI 3–4–5–6** theo **Biện pháp 4**, và đồng bộ trực tiếp sang **Google Sheets**. |

---

## 2. Điểm nổi bật của Trí tuệ nhân tạo (AI) — Giải quyết Biện pháp 3

Để tránh bị hiểu nhầm chỉ là *"ứng dụng công nghệ trình chiếu"*, MathDiff 5 AI thiết kế **Thanh Trung tâm 6 Năng lực AI Sư phạm** gắn xuyên suốt quy trình dạy học (mọi dữ liệu gửi lên Gemini AI đều được **ẩn danh hóa thành `HS01, HS02...`** để bảo vệ thông tin học sinh, và **Giáo viên luôn giữ vai trò thẩm định – quyết định cuối cùng**):

| STT | Năng lực AI Sư phạm | Vị trí sử dụng trên App | Bản chất AI (Khác hẳn công cụ công nghệ thông thường) |
|---|---|---|---|
| **AI 1** | **AI tự tạo câu hỏi theo yêu cầu** | **Bước 2** (Xưởng AI) & **Giao bài online** (Soạn bài giao) | GV chỉ cần nhập yêu cầu tự nhiên (ví dụ: *"tạo bộ 3 câu phân hóa cho Trạm Tăng Tốc nhấn mạnh lỗi quên số 0 giữ chỗ"*), AI tự sinh đủ 3 mức (SGK / Mở rộng 1 / Mở rộng 2) hoặc câu trắc nghiệm kèm gợi ý & lời giải thích để GV duyệt. |
| **AI 2** | **AI phân tích dữ liệu và đề xuất nhóm học sinh** | **Bước 1** (Lớp & Phân nhóm) | AI đọc dữ liệu ẩn danh (XP, số bài hoàn thành, số lần mở gợi ý, trạng thái học tập) của từng HS để phân tích lý do xếp nhóm hỗn hợp (Giỏi – Khá – TB), chỉ định **HSG hỗ trợ** và cho phép áp dụng 1-click. |
| **AI 3** | **AI phân tích câu trả lời, nhận diện lỗi sai** | **Bước 3** (Bảng nhóm), **Bước 5** (Sau Quiz) & **Kết quả Giao bài online** | Thay vì chỉ đếm đúng/sai, AI đọc từng đáp án sai và ghi chú thực tế để gom cụm bản chất lỗi (nhầm hàng phần mười/phần trăm, quên số 0 giữ chỗ, sai đổi đơn vị đo...). |
| **AI 4** | **AI phân tích kết quả để đề xuất nội dung cần ôn tập** | **Bước 3**, **Bước 5** & **Kết quả Giao bài online** (Biện pháp 4) | Từ bức tranh lỗi sai của cả lớp, AI chỉ ra 2–4 nội dung kiến thức trọng tâm cần chốt lại ngay trên lớp hoặc ôn tập ở tiết luyện tập tiếp theo. |
| **AI 5** | **AI đề xuất lời giải thích / phản hồi phù hợp với lỗi của từng HS (hoặc từng nhóm)** | **Bước 3** (Cửa sổ chữa bài 1 nhóm), **Bước 5** & **Chi tiết bài nộp** (Giao bài online) | Tạo lời động viên ngắn gọn, câu hỏi gợi mở và giải thích đúng chỗ vướng mắc của riêng HS/nhóm đó (không rập khuôn 1 mẫu chung cho cả lớp); GV sửa nếu cần rồi gửi thẳng cho HS. |
| **AI 6** | **AI đề xuất bài tập tiếp theo dựa trên kết quả học tập** | **Bước 5** (Nạp ngay vào Quiz) & **Kết quả Giao bài online** (1-click Giao bài tiếp theo) | Dựa vào đúng lỗ hổng vừa phát hiện, AI thiết kế ngay 3 câu luyện tập cá nhân hóa (1 câu củng cố + 1 câu vận dụng + 1 câu mở rộng) và nạp thẳng thành bài giao mới cho tiết sau. |

> **Lưu ý cài đặt AI:** Bấm nút **Cấu hình API Key** ở góc trên bên phải màn hình, dán Gemini API Key miễn phí từ Google AI Studio (`AIzaSy...` hoặc `AQ...`). Key chỉ lưu cục bộ trên trình duyệt của giáo viên.

---

## 3. Cách đưa bài tập lên Web (4 cách linh hoạt)

### Cách 1: Sử dụng bộ bài tập đã nạp sẵn từ file `BT đưa lên mathdiff5.docx`
Toàn bộ nội dung bài tập trong file Word của cô đã được nạp sẵn đầy đủ vào ứng dụng kèm **10 hình ảnh SGK sắc nét** và công thức toán KaTeX:
- **Bài 10 (Tiết 1): Khái niệm số thập phân** — Đủ 3 Trạm × 3 câu phân hóa + 3 ảnh SGK + Phiếu BTVN (Biện pháp 5).
- **Bài 10 (Tiết 2): Hàng của số thập phân. Đọc, viết số thập phân** — Đủ 3 Trạm × 3 câu phân hóa + 3 ảnh SGK + Phiếu BTVN (Biện pháp 5).
- **Bài 10 (Tiết 3): Khái niệm số thập phân (Luyện tập)** — Đủ 3 Trạm × 3 câu phân hóa + 2 ảnh SGK + Bộ câu hỏi BTVN.
- **Bài 14: Luyện tập chung (Số thập phân)** — Đủ 3 Trạm × 3 câu phân hóa + 2 ảnh SGK + Phiếu BTVN (Biện pháp 5).
- **Bài 21: So sánh các số thập phân** — Đủ 3 Trạm × 3 câu phân hóa + học cụ 3 cây cầu.

Chỉ cần chọn tên bài học ở thanh **Bài dạy** trên cùng (khi dạy trên lớp) hoặc chọn bài trong mục **Nạp câu hỏi từ bài học** (khi giao bài online).

### Cách 2: Đẩy trực tiếp file bài tập Word (`.docx`) lên Web *(hỗ trợ MathType / Equation / OMML / Hình ảnh)*
1. Chuẩn bị file đề/phiếu bài tập `.docx` (các câu có đánh số `Câu 1:`, phương án `A. B. C. D.`, đáp án đúng tô đỏ hoặc gạch chân).
2. Vào một trong 3 vị trí sau và bấm nút **📄 Nhập từ file Word (.docx)**:
   - **Bước 2 — Xưởng AI Soạn Bài** (để thêm câu vào bài đang dạy trên lớp);
   - **Thư viện bài học (`#/bai-hoc`)** → Mở sửa bài → mục *Câu hỏi luyện tập* → bấm **Nhập từ Word (.docx)**;
   - **Giao bài online (`#/giao-bai`)** → **Giao bài mới** → bấm **Nhập câu hỏi từ file Word (.docx)**.
3. Ứng dụng tự phân tích công thức Toán (MathType / Equation / OMML) sang định dạng KaTeX và hình ảnh **100% trên trình duyệt** (không gửi file lên máy chủ ngoài), tự đưa vào danh sách câu hỏi để cô kiểm tra và lưu.

### Cách 3: Dùng **AI 1** tự tạo câu hỏi theo yêu cầu
- Tại **Bước 2** (Xưởng AI): nhập yêu cầu cụ thể ở khung **🤖 AI 1: Tự tạo câu hỏi theo yêu cầu**, chọn tạo **Bộ 3 câu phân hóa (SGK / MR1 / MR2)** cho một Trạm bất kỳ hoặc tạo **3 câu trắc nghiệm**, kiểm duyệt rồi bấm **Áp dụng ngay vào bài học**.
- Tại **Giao bài online (`#/giao-bai`)**: ở màn hình soạn bài giao, nhập yêu cầu vào ô *Yêu cầu riêng cho AI 1* rồi bấm **Nhờ AI tạo câu cho trạm này**.

### Cách 4: Tự soạn hoặc chỉnh sửa trong Thư viện bài học (`#/bai-hoc`)
1. Bấm **Thư viện bài học** trên thanh công cụ trên cùng.
2. Bấm **+ Tạo bài học mới** (hoặc bấm **Nhân bản để sửa** trên một bài mẫu có sẵn).
3. Chỉnh sửa trực tiếp **3 câu hỏi phân hóa (Câu 1 SGK, Câu 2 Mở rộng 1, Câu 3 Mở rộng 2)**, đường dẫn ảnh SGK, gợi ý từng bước, đáp án, câu luyện tập → bấm **Lưu** → bấm **Dạy bài này**.
4. Nếu đăng nhập Google, bài soạn sẽ tự đồng bộ giữa máy ở nhà và máy trên lớp.

---

## 4. Cách xóa học sinh đã có và thêm lớp khác

### A. Trong chế độ Dạy trên lớp (**Bước 1: Lớp & Phân nhóm**)
1. **Thêm lớp khác (ví dụ 5B, 5C...):**
   - Ngay đầu Bước 1, bấm nút **➕ Thêm lớp khác**, nhập tên lớp (ví dụ `Lớp 5B`) → hệ thống tạo lớp mới trống sẵn sàng nhập danh sách.
   - Bấm vào các thẻ tên lớp (`Lớp 5A`, `Lớp 5B`...) để chuyển đổi nhanh giữa các lớp; bấm nút **Xóa lớp này** nếu muốn xóa một lớp không dùng nữa.
2. **Xóa học sinh đã có:**
   - **Xóa 1 học sinh:** Di chuột vào thẻ của học sinh đó và bấm biểu tượng **🗑️ (Xóa HS)**.
   - **Xóa toàn bộ danh sách mẫu để nhập lớp thật:** Bấm nút đỏ **🗑️ Xóa hết HS** trên thanh công cụ Bước 1 → xác nhận.
3. **Thêm học sinh lớp thật:**
   - Bấm **➕ Thêm HS lớp thật** → chọn **Tải file Excel/Word** (`.xlsx`, `.docx`, `.csv` — tự nhận cột Họ tên và cột Trạm/Mức) hoặc dán danh sách tên từng dòng.

### B. Trong chế độ Giao bài online (`#/giao-bai` → mục **Quản lý Lớp**)
1. **Thêm lớp khác:** Bấm **+ Tạo lớp mới**, nhập tên lớp (ví dụ `5B - 2025-2026`). Mỗi lớp sẽ có **Mã lớp 6 ký tự** riêng biệt để học sinh không đăng nhập nhầm lớp.
2. **Xóa học sinh đã có:** Chọn lớp cần sửa → ở bảng danh sách học sinh, bấm nút **Xoá** ở dòng của học sinh muốn xóa.
3. **Xóa cả lớp cũ:** Chọn lớp cần xóa → bấm nút **🗑️ Xoá lớp** ở góc trên bên phải thẻ lớp → xác nhận (hệ thống sẽ dọn sạch học sinh và mã đăng nhập của lớp đó).

---

## 5. Tổ chức dạy theo nhóm khi lớp KHÔNG đủ máy & Cách Show kết quả tất cả các nhóm

Khi điều kiện thực tế trên lớp **chưa có đủ mỗi học sinh 1 máy**, ứng dụng hỗ trợ trọn vẹn **2 phương án tổ chức theo nhóm hỗn hợp (Giỏi – Khá – TB, trong đó HSG hỗ trợ giải đáp vướng mắc cho bạn)**:

### Phương án A: Lớp chỉ có 1 Máy tính GV + 1 Tivi / Máy chiếu *(Khuyên dùng cho tiết dạy chính khóa)*

1. **Chuẩn bị nhóm hỗn hợp ở Bước 1 (1 phút):**
   - Chọn chế độ **👥 Nhóm hỗn hợp (Giỏi – Khá – TB)**.
   - Chọn số nhóm (ví dụ `4 nhóm` hoặc `6 nhóm`) → bấm **🎲 Chia ngẫu nhiên Giỏi–Khá–TB** (hoặc dùng **🤖 AI 2** để AI phân tích dữ liệu và đề xuất chia nhóm).
   - Hệ thống tự rải cân bằng đủ **Giỏi – Khá – TB** vào từng nhóm và gắn nhãn **`⭐ HSG hỗ trợ`** cho học sinh Giỏi phụ trách giải đáp vướng mắc trong nhóm (cô có thể bấm nút ngôi sao trên thẻ HS để đổi người hỗ trợ nếu muốn).
2. **Chạy Trạm tuần tự ở Bước 3 (Trạm 1 → Trạm 2 → Trạm 3):**
   - Để chế độ mặc định **Trạm tuần tự**, bắt đầu từ **🌱 Trạm 1: Khởi Hành**.
   - Chiếu **ảnh SGK** (bấm vào ảnh để phóng to) và **3 Câu hỏi phân hóa** (`Câu 1: BT SGK`, `Câu 2: Mở rộng mức 1`, `Câu 3: Mở rộng mức 2`) lên Tivi.
   - Học sinh làm vào phiếu cá nhân/bảng nhóm theo khả năng; khi vướng, **HSG trong nhóm gợi ý hỗ trợ** (có dòng *Gợi ý HSG hỗ trợ bạn* ngay dưới mỗi câu).
3. **Ghi nhận và SHOW HẾT KẾT QUẢ CÁC NHÓM lên Tivi:**
   - Ngay bên dưới 3 câu hỏi là **Bảng Kết Quả Các Nhóm Hỗn Hợp tại Trạm hiện tại**.
   - Khi hết giờ Trạm 1, GV (hoặc thư ký/điện thoại GV gửi ảnh sang máy) có thể:
     - Chạm nhanh 1-click cập nhật trạng thái `Câu 1 / Câu 2 / Câu 3` của từng nhóm (`✅ Đạt`, `⚠️ Cần chữa`, `⏳ Chưa chốt`) và gõ nhanh đáp số/lỗi gặp phải;
     - Hoặc bấm nút **📷 Ảnh phiếu** ở từng thẻ nhóm để đính kèm ngay ảnh chụp phiếu/bảng nhóm.
   - Bấm nút nổi bật **🖥️ Show kết quả tất cả các nhóm (Tivi)** → một cửa sổ toàn màn hình hiện lên, xếp tất cả các nhóm thành lưới trực quan (kèm ảnh phiếu, mức hoàn thành 3 câu, nhận xét) để cả lớp cùng quan sát, so sánh!
4. **Chọn 1 nhóm chữa bài rồi mới sang Trạm tiếp theo:**
   - Ngay trong màn hình Show toàn bộ nhóm (hoặc ngoài bảng), bấm **🎤 Chữa bài nhóm này** ở nhóm tiêu biểu (hoặc bấm **🎲 Chọn ngẫu nhiên 1 nhóm chữa bài**).
   - Cửa sổ **Chữa bài tiêu điểm** phóng to bài làm của nhóm được chọn:
     - Bấm **🤖 AI 5: Gợi ý phản hồi & lời giải thích** để AI đề xuất câu hỏi gợi mở đúng vào lỗi nhóm đang mắc;
     - Có thể bấm **📌 Ghim lên Bước 4 (Đa Cách Giải)** nếu nhóm có cách giải hay hoặc lỗi sai đáng lưu ý; bấm **+1⭐** để thưởng sao cho nhóm.
   - Sau khi cả lớp chốt xong kiến thức Trạm 1, bấm nút **✅ Chốt Khởi Hành → Sang Trạm Tăng Tốc** (và tiếp tục tương tự sang **Trạm Bứt Phá**).

### Phương án B: Lớp có 4–6 máy tính bảng / laptop (Mỗi nhóm 1 thiết bị)

1. Vào **Giao bài online (`#/giao-bai`)** → **Quản lý Lớp** → chọn lớp dạy trên lớp → bấm nút **👥 Tạo nhanh 4 tài khoản Nhóm** (hoặc **6 tài khoản Nhóm**).
2. Hệ thống tự tạo ngay các tài khoản `Nhóm 1`, `Nhóm 2`... kèm mã PIN 6 số → bấm **In phiếu đăng nhập** đặt sẵn ở từng bàn nhóm.
3. Tạo bài giao cho từng Trạm (hoặc cả phiếu) → mỗi nhóm dùng 1 máy vào `#/hoc-sinh`, cùng nhau thảo luận 3 câu hỏi (HSG hỗ trợ bạn) rồi nộp kết quả của nhóm.
4. Khi các nhóm nộp xong, GV mở **Kết quả bài giao** → bấm nút **🖥️ Show kết quả tất cả các nhóm / HS (Tivi)**:
   - Chiếu lưới toàn bộ kết quả điểm số, câu làm đúng/sai của tất cả các nhóm lên Tivi.
   - Bấm **🎲 Chọn ngẫu nhiên 1 nhóm chữa bài** (hoặc chọn 1 nhóm cụ thể) để phóng to bài làm và chữa chung cả lớp → sau đó mới mở/giao sang Trạm tiếp theo!

---

## 6. Giao bài về nhà & Kết nối Google Sheets (Biện pháp 4 & Biện pháp 5)

1. **Giao phiếu BTVN phân hóa (Biện pháp 5):**
   - Vào `#/giao-bai` → **Giao bài mới** → chọn bài học (ví dụ *Bài 10 Tiết 1*, *Bài 10 Tiết 2*, *Bài 14*) → hệ thống tự nạp trọn bộ **Phiếu bài tập về nhà 3 mức** (trắc nghiệm + tự luận mở rộng).
2. **AI thu thập dữ liệu & phân tích lỗi sai (Biện pháp 4):**
   - Mở **Kết quả bài giao** sau khi học sinh làm bài ở nhà.
   - Bấm **🤖 AI 3 & 4: Phân tích lỗi sai & Nội dung cần ôn tập** → AI tự tổng hợp dữ liệu ẩn danh (`HS01..`), phân loại từng nhóm lỗi phổ biến (kèm tỉ lệ/danh sách HS mắc lỗi) và đề xuất nội dung ôn tập trọng tâm cho tiết sau.
   - Mở chi tiết từng học sinh → bấm **🤖 AI 5: Đề xuất phản hồi cho HS này** → AI soạn lời động viên + giải thích đúng vào những câu học sinh đó làm sai → GV chỉnh nhẹ nếu muốn rồi bấm **Lưu nhận xét** để HS xem lại.
   - Bấm **🤖 AI 6: Đề xuất bài tập tiếp theo** → AI tạo 3 câu bù lấp đúng lỗ hổng của lớp → bấm **🚀 Tạo ngay bài giao mới từ đề xuất AI 6** để giao tiếp chỉ với 1 cú nhấp chuột.
3. **Đồng bộ sang Google Sheets (2 cách):**
   - **Cách nhanh (không cần cài đặt):** Bấm **📋 Copy dán Google Sheets (đầy đủ)** hoặc **🔒 Copy bản ẩn danh HS01.. (Biện pháp 4)** → mở file Google Sheets của cô → nhấn `Ctrl + V` tại ô `A1`, dữ liệu tự tách cột gọn đẹp!
   - **Cách tự động 1-click (Google Apps Script Webhook):** Bấm **☁️ Đồng bộ tự động Google Sheets** trên trang Kết quả bài giao → làm theo đúng 3 bước hướng dẫn ngắn có sẵn ngay trên giao diện (dán đoạn mã mẫu vào *Tiện ích mở rộng → Apps Script* → Triển khai Web App → dán đường link vào App). Từ lần sau chỉ cần bấm 1 nút là bảng điểm cập nhật thẳng sang Google Sheets.
