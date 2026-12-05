# Hướng dẫn sử dụng MathDiff 5 AI (phiên bản chuyên đề Biện pháp 3–4–5)

**Tác giả:** Lê Thị Ngọc Mai — Giáo viên Trường Tiểu học Lý Thường Kiệt  
**Ứng dụng:** MathDiff 5 AI — Điều phối dạy học phân hóa môn Toán lớp 5 (bộ *Kết nối tri thức với cuộc sống*)  
**Địa chỉ triển khai:** `https://dayhocphanhoatoan5.vercel.app/`

---

## 1. Toàn bộ chức năng của ứng dụng web MathDiff 5 AI

Ứng dụng gồm **3 khu vực chính** liên kết chặt chẽ với nhau, phục vụ trọn vẹn từ khâu chuẩn bị bài, tổ chức dạy học phân hóa trên lớp đến giao bài về nhà và phân tích dữ liệu bằng AI:

| Khu vực | Đường dẫn / nút bấm | Chức năng chính |
|---|---|---|
| **A. Dạy học phân hóa trên lớp (5 bước)** | Trang chủ (`#/`) | **Bước 1:** Quản lý nhiều lớp học, chia nhóm hỗn hợp (Giỏi – Khá – TB, HSG hỗ trợ bạn) hoặc 3 trạm năng lượng + **AI 2** đề xuất nhóm.<br>**Bước 2:** Xưởng AI soạn bài giảng phân hóa + **AI 1** tự tạo câu hỏi theo yêu cầu + nhập câu hỏi từ file Word `.docx`.<br>**Bước 3:** Tổ chức **chạy từng trạm tuần tự** (Trạm 1 Khởi hành → Trạm 2 Tăng tốc → Trạm 3 Bứt phá), mỗi trạm có **ảnh SGK + 3 câu hỏi phân hóa (Câu 1 SGK, Câu 2 mở rộng 1, Câu 3 mở rộng 2)** + học cụ cảm ứng (bảng tách hàng phần nghìn, sắp xếp, trục số) + **bảng hiển thị kết quả tất cả các nhóm & chọn 1 nhóm chữa bài**.<br>**Bước 4:** Bức tường đa cách giải — ghim cách làm hay và lỗi sai cần tránh, AI gợi ý câu hỏi đào sâu.<br>**Bước 5:** Trợ lý AI ứng biến nóng + trạm luyện tập tương tác 3 trạm + **AI 3, 4, 5, 6** phân tích lỗi sai, gợi ý ôn tập, phản hồi cá nhân và đề xuất bài tập tiếp theo. |
| **B. Thư viện bài học** | Nút **Thư viện bài học** (`#/bai-hoc`) | Quản lý kho bài dạy (đã nạp sẵn trọn bộ **Bài 10 Tiết 1–2–3**, **Bài 14 Luyện tập chung**, **Bài 21**, **Bài 19**, **Bài 22**); tự soạn hoặc nhân bản để sửa 3 câu hỏi/trạm, ảnh SGK, nhập câu từ file Word `.docx`, xuất/nhập `.json` chia sẻ tổ chuyên môn, đồng bộ qua tài khoản Google. |
| **C. Giao bài online & cổng học sinh** | **Giao bài online** (`#/giao-bai`) & **Học sinh** (`#/hoc-sinh`) | Giáo viên tạo nhiều lớp (hoặc tạo nhanh tài khoản `Nhóm 1..6`), in phiếu PIN 6 số cho HS/nhóm, giao phiếu phân hóa 3 mức (nạp sẵn trọn bộ **phiếu BTVN Biện pháp 5** kèm tự luận) → học sinh làm bài, xem giải thích chi tiết sau khi nộp → giáo viên **hiển thị kết quả các nhóm trên Tivi**, chạy **AI 3–4–5–6** theo **Biện pháp 4**, và đồng bộ trực tiếp sang **Google Sheets**. |

---

## 2. Điểm nổi bật của trí tuệ nhân tạo (AI) — giải quyết Biện pháp 3

Để tránh bị hiểu nhầm chỉ là *"ứng dụng công nghệ trình chiếu"*, MathDiff 5 AI thiết kế **Trung tâm 6 năng lực AI sư phạm** gắn xuyên suốt quy trình dạy học (mọi dữ liệu gửi lên Gemini AI đều được **ẩn danh hóa thành `HS01, HS02...`** để bảo vệ thông tin học sinh, và **giáo viên luôn giữ vai trò thẩm định – quyết định cuối cùng**):

| STT | Năng lực AI sư phạm | Vị trí sử dụng trên ứng dụng | Bản chất AI (khác hẳn công cụ công nghệ thông thường) |
|---|---|---|---|
| **AI 1** | **AI tự tạo câu hỏi theo yêu cầu** | **Bước 2** (Xưởng AI) & **Giao bài online** (soạn bài giao) | GV chỉ cần nhập yêu cầu tự nhiên (ví dụ: *"tạo bộ 3 câu phân hóa cho trạm Tăng tốc nhấn mạnh lỗi quên số 0 giữ chỗ"*), AI tự sinh đủ 3 mức (SGK / mở rộng 1 / mở rộng 2) hoặc câu trắc nghiệm kèm gợi ý và lời giải thích để GV duyệt. |
| **AI 2** | **AI phân tích dữ liệu và đề xuất nhóm học sinh** | **Bước 1** (Lớp & phân nhóm) | AI đọc dữ liệu ẩn danh (XP, số bài hoàn thành, số lần mở gợi ý, trạng thái học tập) của từng HS để phân tích lý do xếp nhóm hỗn hợp (Giỏi – Khá – TB), chỉ định **HSG hỗ trợ** và cho phép áp dụng trong 1 lần bấm. |
| **AI 3** | **AI phân tích câu trả lời, nhận diện lỗi sai** | **Bước 3** (bảng nhóm), **Bước 5** (sau luyện tập) & **Kết quả giao bài online** | Thay vì chỉ đếm đúng/sai, AI đọc từng đáp án sai và ghi chú thực tế để gom cụm bản chất lỗi (nhầm hàng phần mười/phần trăm, quên số 0 giữ chỗ, sai đổi đơn vị đo...). |
| **AI 4** | **AI phân tích kết quả để đề xuất nội dung cần ôn tập** | **Bước 3**, **Bước 5** & **Kết quả giao bài online** (Biện pháp 4) | Từ bức tranh lỗi sai của cả lớp, AI chỉ ra 2–4 nội dung kiến thức trọng tâm cần chốt lại ngay trên lớp hoặc ôn tập ở tiết luyện tập tiếp theo. |
| **AI 5** | **AI đề xuất lời giải thích / phản hồi phù hợp với lỗi của từng HS (hoặc từng nhóm)** | **Bước 3** (cửa sổ chữa bài 1 nhóm), **Bước 5** & **Chi tiết bài nộp** (giao bài online) | Tạo lời động viên ngắn gọn, câu hỏi gợi mở và giải thích đúng chỗ vướng mắc của riêng HS/nhóm đó (không rập khuôn 1 mẫu chung cho cả lớp); GV sửa nếu cần rồi gửi thẳng cho HS. |
| **AI 6** | **AI đề xuất bài tập tiếp theo dựa trên kết quả học tập** | **Bước 5** (nạp ngay vào phần luyện tập) & **Kết quả giao bài online** (tạo bài giao tiếp nối) | Dựa vào đúng lỗ hổng vừa phát hiện, AI thiết kế ngay 3 câu luyện tập cá nhân hóa (1 câu củng cố + 1 câu vận dụng + 1 câu mở rộng) và nạp thẳng thành bài giao mới cho tiết sau. |

> **Lưu ý cài đặt AI:** Bấm nút **Cấu hình API Key** ở góc trên bên phải màn hình, dán Gemini API Key miễn phí từ Google AI Studio (`AIzaSy...` hoặc `AQ...`). Key chỉ lưu cục bộ trên trình duyệt của giáo viên.

---

## 3. Cách đưa bài tập lên web (4 cách linh hoạt)

### Cách 1: Sử dụng bộ bài tập đã nạp sẵn từ file `BT đưa lên mathdiff5.docx`
Toàn bộ nội dung bài tập trong file Word đã được nạp sẵn đầy đủ vào ứng dụng kèm **10 hình ảnh SGK sắc nét** và công thức toán KaTeX:
- **Bài 10 (Tiết 1): Khái niệm số thập phân** — đủ 3 trạm × 3 câu phân hóa + 3 ảnh SGK + phiếu BTVN (Biện pháp 5).
- **Bài 10 (Tiết 2): Hàng của số thập phân. Đọc, viết số thập phân** — đủ 3 trạm × 3 câu phân hóa + 3 ảnh SGK + phiếu BTVN (Biện pháp 5).
- **Bài 10 (Tiết 3): Khái niệm số thập phân (Luyện tập)** — đủ 3 trạm × 3 câu phân hóa + 2 ảnh SGK + bộ câu hỏi BTVN.
- **Bài 14: Luyện tập chung (Số thập phân)** — đủ 3 trạm × 3 câu phân hóa + 2 ảnh SGK + phiếu BTVN (Biện pháp 5).
- **Bài 21: So sánh các số thập phân** — đủ 3 trạm × 3 câu phân hóa + học cụ 3 cây cầu.

Chỉ cần chọn tên bài học ở thanh **Bài dạy** trên cùng (khi dạy trên lớp) hoặc chọn bài trong mục **Bài học (nạp sẵn phiếu BTVN phân hóa theo trạm)** (khi giao bài online).

### Cách 2: Đẩy trực tiếp 1 file Word (`.docx`) chia thẳng **mỗi bài tập SGK vào 1 trạm** + câu mở rộng tự chọn *(hỗ trợ MathType / Equation / OMML / ảnh SGK)*

Đây là cách nhanh nhất khi giáo viên muốn **100% học sinh đều đi qua đủ 3 trạm** (mỗi bài tập trong SGK đặt vào 1 trạm làm **Câu 1 bắt buộc**, HS yếu chỉ cần làm xong Câu 1 là chuyển trạm; **Câu 2 và Câu 3 là mở rộng tự chọn** cho HS khá, giỏi làm nhanh xong trước):

1. Mở một trong 3 vị trí:
   - **Bước 2 — Xưởng AI soạn bài** (khung *Chia mỗi bài tập SGK vào 1 trạm* ở cột phải);
   - **Thư viện bài học (`#/bai-hoc`)** → mở sửa bài → *Mục 3: Chia bài tập SGK vào 3 trạm*;
   - **Giao bài online (`#/giao-bai`)** → **Giao bài mới** → chọn chế độ **🏁 100% HS đi qua đủ 3 trạm (SGK bắt buộc + mở rộng tự chọn)**.
2. Bấm nút **📥 Tải file Word mẫu 3 trạm** để tải tệp `Mau_soan_3_tram_MathDiff5.docx` chuẩn bố cục (`Trạm 1 — Bài 1 SGK`, `Trạm 2 — Bài 2 SGK`, `Trạm 3 — Bài 3 SGK`, trong mỗi trạm có `Câu 1 (bắt buộc — bài tập SGK)`, `Câu 2 (mở rộng 1)`, `Câu 3 (mở rộng 2)`, `Gợi ý:`, `Đáp án:`). Thầy/cô có thể dán trực tiếp **ảnh chụp đề bài SGK** vào dưới Câu 1 từng trạm — hoặc chỉ cần gõ `Bài 1:`, `Bài 2:`, `Bài 3:` hệ thống vẫn tự chia thành 3 trạm.
3. Bấm **📄 Đẩy file Word (.docx) vào 3 trạm** và chọn file Word vừa soạn → ứng dụng chạy **100% trên trình duyệt** (hỗ trợ MathType / Equation / OMML sang KaTeX và tự gắn ảnh đề bài SGK vào đúng từng trạm).
4. **Mẹo tiết kiệm thời gian:** Nếu thầy/cô mới chỉ có 3 bài tập SGK mà chưa kịp nghĩ câu mở rộng cho HS khá, giỏi, chỉ cần nhập hoặc dán **Câu 1 (bài tập SGK)** rồi bấm nút **✨ AI 1: Tự tạo câu mở rộng 1 & 2 từ Câu 1 SGK** — AI sẽ tự sinh 2 câu mở rộng bám sát đúng bài tập SGK đó kèm gợi ý và đáp án để thầy/cô duyệt.
5. *(Ngoài ra, với các đề trắc nghiệm A/B/C/D truyền thống có đáp án tô đỏ/gạch chân, vẫn có nút **Nhập câu hỏi từ Word (.docx)** tại Bước 2, Mục 6 Thư viện bài học và chế độ Phiếu phân hóa theo trạm cố định.)*

### Cách 3: Đẩy thẳng file giáo án (`.docx`, `.pdf`) cho AI phân tích hoặc dùng **AI 1** tự tạo câu hỏi
- **Đẩy file giáo án Word (`.docx`) hoặc PDF (`.pdf`) tại Bước 2 (Xưởng AI):**
  1. Trong khung **Bước 2: Xưởng AI thiết kế bài dạy phân hóa** (cột trái), bấm **Chọn giáo án (.docx, .pdf)** hoặc kéo thả trực tiếp tệp giáo án (hỗ trợ cả giáo án Word có công thức MathType/OMML & ảnh SGK và giáo án PDF kể cả bản scan).
  2. Bấm **AI phân tích giáo án & tạo kịch bản 3 trạm phân hóa** — Gemini AI tự rút yêu cầu cần đạt, tình huống khám phá, chia các bài tập SGK trong giáo án vào 3 trạm (`Câu 1 SGK bắt buộc` + `Câu 2, Câu 3 mở rộng tự chọn`) kèm câu hỏi luyện tập Bước 5 để thầy/cô thẩm định ở cột phải.
- **Dùng AI 1 tạo thêm câu hỏi theo yêu cầu:**
  - Tại **Bước 2** (Xưởng AI): nhập yêu cầu cụ thể ở khung **AI 1: Tự tạo câu hỏi theo yêu cầu**, chọn tạo **3 câu 3 mức (SGK → MR1 → MR2)** cho một trạm bất kỳ hoặc tạo **3 câu trắc nghiệm + giải thích**, kiểm duyệt rồi bấm **Duyệt & gắn vào trạm**.
  - Tại **Giao bài online (`#/giao-bai`)**: ở màn hình soạn bài giao, nhập yêu cầu vào ô *AI 1 — Nhập yêu cầu tạo câu hỏi riêng* rồi bấm **AI tạo thêm 3 câu cho trạm**.

### Cách 4: Tự soạn hoặc chỉnh sửa trong Thư viện bài học (`#/bai-hoc`)
1. Bấm **Thư viện bài học** trên thanh công cụ trên cùng.
2. Bấm **Tự soạn bài mới** (hoặc bấm **Nhân bản để sửa** trên một bài mẫu có sẵn).
3. Chỉnh sửa trực tiếp **3 câu hỏi phân hóa trong trạm (SGK · MR1 · MR2)**, ảnh đề bài SGK, gợi ý từng bước, đáp án, câu luyện tập → bấm **Lưu** → bấm **Dạy bài này**.
4. Nếu đăng nhập Google, bài soạn sẽ tự đồng bộ giữa máy ở nhà và máy trên lớp.

---

## 4. Cách xóa học sinh đã có và thêm lớp khác

### A. Trong chế độ dạy trên lớp (**Bước 1: Lớp & phân nhóm**)
1. **Thêm lớp khác (ví dụ lớp 5B, lớp 5C...):**
   - Ngay đầu Bước 1, bấm nút **Thêm lớp khác**, nhập tên lớp (ví dụ `Lớp 5B`) → hệ thống tạo lớp mới trống sẵn sàng nhập danh sách.
   - Bấm vào danh sách thả xuống chọn lớp để chuyển đổi nhanh giữa các lớp; bấm nút **Xóa lớp này** nếu muốn xóa một lớp không dùng nữa.
2. **Xóa học sinh đã có:**
   - **Xóa 1 học sinh:** Bấm biểu tượng thùng rác (`🗑️`) trên thẻ của học sinh đó.
   - **Xóa toàn bộ danh sách mẫu để nhập lớp thật:** Bấm nút **Xóa hết HS** trên thanh công cụ Bước 1 → xác nhận.
3. **Thêm học sinh lớp thật:**
   - Bấm **Thêm HS lớp thật** → chọn tải file Excel/Word (`.xlsx`, `.docx`, `.csv` — tự nhận cột Họ và tên, cột Trạm nếu có) hoặc dán danh sách tên từng dòng.

### B. Trong chế độ giao bài online (`#/giao-bai` → mục **Lớp học & PIN**)
1. **Thêm lớp khác:** Nhập tên lớp (ví dụ `5B`) ở cột trái và bấm **Tạo**. Mỗi lớp có **mã lớp 6 kí tự** riêng biệt để học sinh không đăng nhập nhầm lớp.
2. **Xóa học sinh đã có:** Chọn lớp cần sửa → ở bảng danh sách học sinh, bấm biểu tượng thùng rác (`🗑️`) ở dòng của học sinh muốn xóa.
3. **Xóa cả lớp cũ:** Chọn lớp cần xóa → bấm nút **Xóa lớp** ở góc trên bên phải thẻ lớp → xác nhận.

---

## 5. Tổ chức dạy theo nhóm khi lớp không đủ máy & cách hiển thị kết quả tất cả các nhóm

Khi điều kiện thực tế trên lớp **chưa có đủ mỗi học sinh 1 máy**, ứng dụng hỗ trợ trọn vẹn **2 phương án tổ chức theo nhóm hỗn hợp (Giỏi – Khá – TB, trong đó HSG hỗ trợ giải đáp vướng mắc cho bạn)**:

### Phương án A: Lớp chỉ có 1 máy tính GV + 1 Tivi / máy chiếu *(khuyên dùng cho tiết dạy chính khóa)*

1. **Chuẩn bị nhóm hỗn hợp ở Bước 1 (1 phút):**
   - Chọn chế độ **Nhóm hỗn hợp (Giỏi – Khá – TB)**.
   - Chọn số nhóm (ví dụ `4 nhóm` hoặc `6 nhóm`) → bấm **Chia ngẫu nhiên Giỏi – Khá – TB** (hoặc dùng **AI 2** để AI phân tích dữ liệu và đề xuất chia nhóm).
   - Hệ thống tự rải cân bằng đủ **Giỏi – Khá – TB** vào từng nhóm và gắn nhãn **`⭐ HSG hỗ trợ`** cho học sinh Giỏi phụ trách giải đáp vướng mắc trong nhóm (giáo viên có thể bấm nút ngôi sao trên thẻ HS để đổi người hỗ trợ nếu muốn).
2. **Chạy từng trạm tuần tự ở Bước 3 (100% HS qua đủ 3 trạm: Trạm 1 → Trạm 2 → Trạm 3):**
   - Để chế độ mặc định **Chạy từng trạm tuần tự**, bắt đầu từ **🌱 Trạm Khởi hành**.
   - Chiếu **ảnh SGK** (bấm **Phóng to đề SGK** nếu cần) và **3 câu hỏi phân hóa** tách rõ hai mức yêu cầu:
     - **★ Câu 1 — Bài tập SGK (bắt buộc):** 100% học sinh (kể cả HS yếu) chỉ cần hoàn thành Câu 1 là đạt chuẩn trạm và sẵn sàng chuyển sang trạm tiếp theo (trên thẻ nhóm tự hiện huy hiệu `✅ Đạt chuẩn trạm (xong SGK)`).
     - **+ Câu 2 & Câu 3 — Mở rộng tự chọn:** dành cho HS khá, giỏi làm nhanh xong trước có cơ hội tư duy sâu thêm trong khi chờ lớp chữa bài (trên thẻ nhóm ghi nhận thêm `⭐ +1/+2 mở rộng`).
   - Khi bạn gặp vướng, **HSG trong nhóm gợi ý hỗ trợ** (không làm hộ).
3. **Ghi nhận và hiển thị hết kết quả các nhóm lên Tivi:**
   - Ngay bên dưới 3 câu hỏi là **Bảng kết quả các nhóm hỗn hợp tại trạm hiện tại**.
   - Khi hết giờ Trạm 1, GV chạm nhanh trạng thái `Câu 1 / Câu 2 / Câu 3` của từng nhóm (`Chưa chốt → Đạt → Có lỗi`), gõ nhanh tóm tắt hoặc bấm nút **Ảnh phiếu** ở từng thẻ nhóm để đính kèm ảnh chụp phiếu/bảng nhóm.
   - Bấm nút **Hiển thị kết quả tất cả các nhóm (Tivi)** → màn hình lớn hiện toàn bộ lưới kết quả các nhóm để cả lớp cùng quan sát, so sánh.
4. **Chọn 1 nhóm chữa bài rồi mới sang trạm tiếp theo:**
   - Ngay trong màn hình trình chiếu toàn bộ nhóm (hoặc ngoài bảng), bấm **Chữa bài nhóm này** (chọn chủ động) hoặc **Chọn ngẫu nhiên 1 nhóm chữa bài**.
   - Cửa sổ **Chữa bài đại diện trước lớp** phóng to bài làm của nhóm được chọn:
     - Bấm **AI 5: Đề xuất lời giải thích & phản hồi đúng lỗi nhóm này** để AI gợi mở đúng chỗ vướng;
     - Bấm **Ghim sang Bước 4 (đa cách giải)** nếu nhóm có cách giải hay hoặc lỗi sai đáng lưu ý; bấm **Thưởng +2⭐** cho cả nhóm.
   - Sau khi cả lớp chốt xong kiến thức Trạm 1, bấm nút **✅ Chốt trạm Khởi hành → Sang trạm Tăng tốc** (và tiếp tục tương tự sang **Trạm Bứt phá**).

### Phương án B: Lớp có 4–6 máy tính bảng / laptop (mỗi nhóm 1 thiết bị)

1. Vào **Giao bài online (`#/giao-bai`)** → **Lớp học & PIN** → chọn lớp dạy trên lớp → bấm nút **Tạo nhanh 4 tài khoản nhóm** (hoặc **6 tài khoản nhóm**).
2. Hệ thống tự tạo ngay các tài khoản `Nhóm 1`, `Nhóm 2`... kèm mã PIN 6 số → bấm **In phiếu** đặt sẵn ở từng bàn nhóm.
3. Tạo bài giao cho từng trạm (hoặc cả phiếu) → mỗi nhóm dùng 1 máy vào `#/hoc-sinh`, cùng nhau thảo luận 3 câu hỏi (HSG hỗ trợ bạn) rồi nộp kết quả của nhóm.
4. Khi các nhóm nộp xong, GV mở **Bài đã giao & kết quả** → bấm nút **Hiển thị kết quả tất cả các nhóm / HS (chế độ Tivi)**:
   - Chiếu lưới toàn bộ kết quả điểm số, câu làm đúng/sai của tất cả các nhóm lên Tivi.
   - Bấm **Chọn ngẫu nhiên 1 bài chữa** (hoặc chọn **Phóng to chữa bài này** ở 1 nhóm cụ thể) để chữa chung cả lớp → sau đó mới chuyển sang trạm tiếp theo.

---

## 6. Giao bài online (2 chế độ) & kết nối Google Sheets (Biện pháp 4 & Biện pháp 5)

1. **Chọn 1 trong 2 chế độ giao bài online tại `#/giao-bai → Giao bài mới`:**
   - **Chế độ 1 — `🏁 100% HS đi qua đủ 3 trạm (SGK bắt buộc + mở rộng tự chọn)`:** Phù hợp khi muốn **mọi học sinh đều đi qua đủ cả 3 bài tập SGK** (mỗi bài SGK là 1 trạm). Khi HS làm bài ở `#/hoc-sinh`, chỉ cần hoàn thành **Câu 1 (bài tập SGK)** là hệ thống báo `✅ Em đã hoàn thành bài tập SGK của trạm này!` và mở nút **Chuyển sang Trạm tiếp theo →** (HS yếu không bị kẹt và không bị trừ điểm vì bỏ qua câu mở rộng); HS khá, giỏi làm nhanh có sẵn khung **🌟 Em làm xong sớm? Thử sức thêm câu mở rộng (không bắt buộc)** ngay bên dưới.
   - **Chế độ 2 — `🌱 Phiếu phân hóa theo trạm cố định (BTVN Biện pháp 5)`:** Chọn bài học (*Bài 10 Tiết 1*, *Bài 10 Tiết 2*, *Bài 14*...) → hệ thống nạp sẵn trọn bộ phiếu BTVN phân hóa theo từng trạm cố định (mỗi em chỉ thấy bộ câu trạm mình + tự luận mở rộng).
2. **AI thu thập dữ liệu & phân tích lỗi sai (Biện pháp 4):**
   - Mở **Bài đã giao & kết quả** sau khi học sinh làm bài ở nhà.
   - Bấm **AI 3 & 4: Phân tích lỗi sai & nội dung cần ôn** → AI tự tổng hợp dữ liệu ẩn danh (`HS01..`), phân loại từng cụm lỗi phổ biến và đề xuất nội dung ôn tập trọng tâm cho tiết sau.
   - Mở chi tiết từng học sinh → bấm **AI gợi ý phản hồi cá nhân hóa** → AI soạn lời động viên + giải thích đúng vào những câu học sinh đó làm sai → GV chỉnh nhẹ nếu muốn rồi bấm **Lưu điểm và nhận xét** để HS xem lại.
   - Bấm **AI 6: Đề xuất bài tập tiếp theo theo kết quả** → AI tạo 3 câu bù lấp đúng lỗ hổng của lớp → bấm **Duyệt & tạo bài giao tiếp nối ngay** để giao tiếp chỉ với 1 lần bấm.
3. **Đồng bộ sang Google Sheets (2 cách):**
   - **Cách nhanh (không cần cài đặt):** Bấm **Sao chép dán Google Sheets** (hoặc mở **Đồng bộ Google Sheets** → bấm **Sao chép bản mã hóa (HS01..) dán vào Sheets**) → mở file Google Sheets → nhấn `Ctrl + V` tại ô `A1`, dữ liệu tự tách cột gọn đẹp.
   - **Cách tự động 1 lần bấm (Google Apps Script):** Bấm **Đồng bộ Google Sheets** trên trang kết quả bài giao → làm theo 3 bước hướng dẫn ngắn có sẵn ngay trên giao diện (dán đoạn mã mẫu vào *Tiện ích mở rộng → Apps Script* → triển khai ứng dụng web → dán đường dẫn vào ứng dụng). Từ lần sau chỉ cần bấm 1 nút là bảng điểm cập nhật thẳng sang Google Sheets.
