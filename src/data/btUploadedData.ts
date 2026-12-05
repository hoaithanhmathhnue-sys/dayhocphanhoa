// Dữ liệu bài tập phân hóa 3 mức độ trong từng Trạm (Câu 1: BT SGK, Câu 2: Mở rộng mức 1, Câu 3: Mở rộng mức 2),
// hình ảnh SGK và Phiếu Giao Nhiệm Vụ BTVN (Biện pháp 5) trích xuất chuẩn từ file "BT đưa lên mathdiff5.docx".
import type {
  HomeworkEssaySpec,
  Question,
  StationLevelQuestion,
  StationTier,
} from '../types/education';

export interface StationEnrichment {
  sgkImageUrl?: string;
  sgkImageCaption?: string;
  teacherGuidance?: string;
  leveledQuestions: StationLevelQuestion[];
}

export interface LessonBtEnrichment {
  stations: Record<StationTier, StationEnrichment>;
  homeworkStations?: Record<StationTier, Question[]>;
  homeworkEssays?: HomeworkEssaySpec[];
}

export const BT_LESSON_ENRICHMENTS: Record<string, LessonBtEnrichment> = {
  // =========================================================================
  // BÀI 10 (TIẾT 1): KHÁI NIỆM SỐ THẬP PHÂN
  // =========================================================================
  'bai-10-tiet-1-khai-niem-so-thap-phan': {
    stations: {
      'khoi-hanh': {
        sgkImageUrl: '/images/sgk/b10t1-bai1-tia-so.png',
        sgkImageCaption: 'Bài 1 (SGK Toán 5 KNTT — Tiết 1): Tia số thập phân & Đọc số thập phân',
        leveledQuestions: [
          {
            id: 'b10t1-kh-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 1)',
            prompt:
              'a) Nêu số thập phân thích hợp với mỗi vạch của tia số ứng với $\\frac{4}{10};\\ \\frac{5}{10};\\ \\frac{6}{10};\\ \\frac{7}{10}$.\nb) Đọc các số thập phân `0,4; 0,5; 0,04; 0,05` (theo mẫu: 0,4 đọc là không phẩy bốn; 0,04 đọc là không phẩy không bốn).',
            hint: 'Mỗi vạch cách nhau 0,1 đơn vị; đọc phần nguyên, đọc "phẩy", rồi đọc đầy đủ các chữ số ở phần thập phân (kể cả chữ số 0).',
            expectedAnswer:
              'a) Các vạch lần lượt là: 0,4; 0,5; 0,6; 0,7.\nb) 0,4: Không phẩy bốn; 0,5: Không phẩy năm; 0,04: Không phẩy không bốn; 0,05: Không phẩy không năm.',
            peerSupportTip:
              'HSG chỉ cho bạn thấy sự khác nhau giữa 0,4 (có 1 chữ số sau dấu phẩy) và 0,04 (có 1 chữ số 0 ngay sau dấu phẩy nên phải đọc "không phẩy không bốn").',
          },
          {
            id: 'b10t1-kh-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Số thập phân 0,04 nằm ở vị trí nào trên tia số từ 0 đến 1?',
            hint: 'So sánh 0,04 = $\\frac{4}{100}$ với 0,1 = $\\frac{10}{100}$. Nếu chia đoạn từ 0 đến 0,1 thành 10 phần bằng nhau thì 0,04 ở vạch thứ mấy?',
            expectedAnswer:
              '0,04 nằm giữa vạch 0 và vạch 0,1 (nếu chia đoạn từ 0 đến 0,1 thành 10 phần bằng nhau thì 0,04 nằm ở vạch thứ 4 kể từ 0).',
            peerSupportTip:
              'HSG gợi ý bạn đổi 0,1 = $\\frac{10}{100}$ để so sánh trực tiếp với $\\frac{4}{100}$, tránh nhầm 0,04 trùng với vạch 0,4.',
          },
          {
            id: 'b10t1-kh-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Giữa hai số 0 và 1 có bao nhiêu số thập phân? Hãy giải thích vì sao.',
            hint: 'Ngoài các số phần mười (0,1; 0,2; ...), còn có các số phần trăm (0,01; 0,02; ...), phần nghìn (0,001; ...) và có thể chia nhỏ mãi không?',
            expectedAnswer:
              'Giữa hai số 0 và 1 có vô số số thập phân (vì có thể chia nhỏ đoạn từ 0 đến 1 thành 10 phần, 100 phần, 1 000 phần, 10 000 phần... không dừng lại).',
            peerSupportTip:
              'HSG dẫn dắt nhóm tự nêu ví dụ số phần trăm, phần nghìn nằm giữa 0 và 1 để cả nhóm tự rút ra kết luận.',
          },
        ],
      },
      'tang-toc': {
        sgkImageUrl: '/images/sgk/b10t1-bai2-doi-don-vi.png',
        sgkImageCaption: 'Bài 2 (SGK Toán 5 KNTT — Tiết 1): Chuyển đổi số đo đại lượng hai chiều',
        leveledQuestions: [
          {
            id: 'b10t1-tt-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 2)',
            prompt:
              'Số?\na) Theo mẫu `1 g = 0,001 kg`; `148 ml = 0,148 l`: đổi `1 kg = ? tấn`; `564 m = ? km`.\nb) Theo mẫu `2,3 km = 2 300 m`: đổi `3,2 m = ? mm`; `4,5 kg = ? g`.',
            hint: '1 tấn = 1 000 kg; 1 km = 1 000 m; 1 m = 1 000 mm; 1 kg = 1 000 g. Viết trung gian qua phân số thập phân hoặc hỗn số.',
            expectedAnswer:
              'a) 1 kg = 0,001 tấn; 564 m = 0,564 km.\nb) 3,2 m = $3\\frac{2}{10}$ m = 3 m 200 mm = 3 200 mm; 4,5 kg = $4\\frac{5}{10}$ kg = 4 kg 500 g = 4 500 g.',
            peerSupportTip:
              'HSG nhắc bạn không đổi nhầm 3,2 m thành 320 mm (vì 1 m = 1 000 mm chứ không phải 100 mm).',
          },
          {
            id: 'b10t1-tt-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Khi chuyển đổi số đo đại lượng, điều quan trọng nhất chúng ta cần xác định là gì?',
            hint: 'Trước khi đổi từ kg sang tấn hay từ m sang mm, em phải nhớ ngay dữ kiện gì giữa hai đơn vị đó?',
            expectedAnswer:
              'Điều quan trọng nhất cần xác định là mối quan hệ (số lần hơn kém: 10, 100 hay 1 000 lần) giữa hai đơn vị đo và chiều chuyển đổi (từ lớn sang bé hay từ bé sang lớn).',
            peerSupportTip:
              'HSG cho bạn so sánh hai ví dụ 1 cm = 10 mm và 1 m = 1 000 mm để tự rút ra quy tắc.',
          },
          {
            id: 'b10t1-tt-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt:
              'Hãy nêu cách đổi các đơn vị đo đại lượng từ đơn vị lớn sang đơn vị nhỏ (khi số đo ban đầu là số thập phân).',
            hint: 'Quan sát mẫu 2,3 km = $2\\frac{3}{10}$ km = 2 km 300 m = 2 300 m: có thể tách thành hỗn số hoặc nhân với số lần hơn kém như thế nào?',
            expectedAnswer:
              'Viết số thập phân thành hỗn số có chứa phân số thập phân (hoặc tách phần nguyên và phần thập phân theo mối quan hệ hai đơn vị đo), đổi từng phần ra đơn vị nhỏ rồi cộng lại (ví dụ 3,2 m = 3 m 200 mm = 3 200 mm).',
            peerSupportTip:
              'HSG hướng dẫn nhóm kiểm tra ngược lại: 3 200 mm có đúng bằng 3,2 m không.',
          },
        ],
      },
      'but-pha': {
        sgkImageUrl: '/images/sgk/b10t1-bai3-but-xa-don.png',
        sgkImageCaption: 'Bài 3 (SGK Toán 5 KNTT — Tiết 1): Vận dụng thực tế bút máy & xà đơn',
        leveledQuestions: [
          {
            id: 'b10t1-bp-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 3)',
            prompt:
              'Nêu số thập phân thích hợp rồi cho biết phần nguyên, phần thập phân của số thập phân đó:\na) Độ dài cái bút máy là `132 mm = ? cm`.\nb) Xà đơn cao `165 cm = ? m`.',
            hint: '1 cm = 10 mm → 132 mm = $\\frac{132}{10}$ cm; 1 m = 100 cm → 165 cm = $\\frac{165}{100}$ m.',
            expectedAnswer:
              'a) 13,2 cm (phần nguyên là 13, phần thập phân là 2).\nb) 1,65 m (phần nguyên là 1, phần thập phân là 65).',
            peerSupportTip:
              'HSG kiểm tra xem các bạn đã trả lời đủ cả 2 ý chưa: đổi số thập phân và nêu phần nguyên, phần thập phân.',
          },
          {
            id: 'b10t1-bp-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt:
              'Nêu cách dựa vào chiều cao đã biết (ví dụ xà đơn cao 1,65 m hoặc chiều cao của em) để ước lượng chiều cao của một vật khác xung quanh.',
            hint: 'Nếu đứng cạnh xà đơn 1,65 m hoặc cánh cửa lớp, ta có thể so sánh vật cần ước lượng cao hơn, thấp hơn hay gấp khoảng mấy lần vật chuẩn?',
            expectedAnswer:
              'Chọn một vật/người đã biết chính xác chiều cao làm mốc chuẩn (ví dụ em cao 1,42 m hay xà đơn cao 1,65 m), đặt/đứng gần vật cần ước lượng rồi so sánh phần chênh lệch (cao hơn/thấp hơn khoảng bao nhiêu cm hoặc gấp mấy lần) để ước lượng.',
            peerSupportTip:
              'HSG mời một bạn trong nhóm ước lượng chiều cao bàn học hoặc cửa lớp so với chiều cao bản thân.',
          },
          {
            id: 'b10t1-bp-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt:
              'Hãy viết độ dài cái bút máy 132 mm dưới dạng mét (m) và tự nêu một số đo thực tế (chiều cao hoặc cân nặng của em) dưới dạng số thập phân, chỉ rõ phần nguyên và phần thập phân.',
            hint: 'Vì 1 m = 1 000 mm nên 132 mm = $\\frac{132}{1000}$ m = ? m.',
            expectedAnswer:
              '132 mm = 0,132 m (phần nguyên 0, phần thập phân 132). Ví dụ thực tế: Em cao 142 cm = 1,42 m (phần nguyên 1, phần thập phân 42).',
            peerSupportTip:
              'HSG đối chiếu hai kết quả 13,2 cm và 0,132 m của cùng chiếc bút máy để cả nhóm hiểu sự thay đổi vị trí dấu phẩy khi đổi đơn vị.',
          },
        ],
      },
    },
    // Phiếu BTVN Biện pháp 5: Bài 10 — Khái niệm số thập phân (Tiết 1)
    homeworkStations: {
      'khoi-hanh': [
        {
          id: 'hw-b10t1-kh-1',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 1] Điền số thập phân thích hợp cho các phân số $\\frac{3}{10}$; $\\frac{7}{100}$; $\\frac{25}{100}$:',
          type: 'multiple-choice',
          options: ['0,3 ; 0,07 ; 0,25', '0,3 ; 0,7 ; 0,25', '3,0 ; 0,07 ; 2,5', '0,03 ; 0,07 ; 0,25'],
          correctAnswer: '0,3 ; 0,07 ; 0,25',
          explanation: 'Ta có $\\frac{3}{10} = 0,3$ (1 chữ số thập phân); $\\frac{7}{100} = 0,07$ (2 chữ số thập phân, cần số 0 giữ chỗ); $\\frac{25}{100} = 0,25$.',
          hint: 'Đếm số chữ số 0 ở mẫu số (10 → 1 chữ số sau dấu phẩy; 100 → 2 chữ số sau dấu phẩy).',
          difficulty: 1,
        },
        {
          id: 'hw-b10t1-kh-2',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 2] Cho số thập phân 8,35. Khẳng định nào sau đây đúng hoàn toàn?',
          type: 'multiple-choice',
          options: [
            'Phần nguyên là 8; phần thập phân là 35; chữ số 3 thuộc hàng phần mười; chữ số 5 thuộc hàng phần trăm',
            'Phần nguyên là 8; phần thập phân là 35; chữ số 3 thuộc hàng phần trăm; chữ số 5 thuộc hàng phần mười',
            'Phần nguyên là 83; phần thập phân là 5; chữ số 3 thuộc hàng đơn vị',
            'Phần nguyên là 35; phần thập phân là 8; chữ số 5 thuộc hàng phần trăm',
          ],
          correctAnswer:
            'Phần nguyên là 8; phần thập phân là 35; chữ số 3 thuộc hàng phần mười; chữ số 5 thuộc hàng phần trăm',
          explanation: 'Trong 8,35: bên trái dấu phẩy là phần nguyên (8), bên phải là phần thập phân (35) gồm chữ số 3 ở hàng phần mười và chữ số 5 ở hàng phần trăm.',
          hint: 'Bên trái dấu phẩy là phần nguyên; bên phải dấu phẩy lần lượt từ trái sang phải là hàng phần mười rồi hàng phần trăm.',
          difficulty: 1,
        },
        {
          id: 'hw-b10t1-kh-3',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 3] Ghép đúng cách đọc của 4 số thập phân `0,4`; `0,04`; `1,18`; `2,05`:',
          type: 'multiple-choice',
          options: [
            '0,4: Không phẩy bốn · 0,04: Không phẩy không bốn · 1,18: Một phẩy mười tám · 2,05: Hai phẩy không năm',
            '0,4: Không phẩy không bốn · 0,04: Không phẩy bốn · 1,18: Một phẩy mười tám · 2,05: Hai phẩy năm',
            '0,4: Không phẩy bốn · 0,04: Không phẩy bốn · 1,18: Một phẩy mười tám · 2,05: Hai phẩy không năm',
            '0,4: Không phẩy bốn · 0,04: Không phẩy không bốn · 1,18: Mười một phẩy tám · 2,05: Hai phẩy không năm',
          ],
          correctAnswer:
            '0,4: Không phẩy bốn · 0,04: Không phẩy không bốn · 1,18: Một phẩy mười tám · 2,05: Hai phẩy không năm',
          explanation: 'Chú ý đọc đủ chữ số 0 đứng sau dấu phẩy: 0,04 là "Không phẩy không bốn" và 2,05 là "Hai phẩy không năm".',
          hint: 'Khi phần thập phân có chữ số 0 đứng ngay sau dấu phẩy (như 0,04 và 2,05), nhớ đọc đầy đủ tiếng "không" nhé.',
          difficulty: 1,
        },
      ],
      'tang-toc': [
        {
          id: 'hw-b10t1-tt-1',
          station: 'tang-toc',
          text: '[Nhiệm vụ 1] Viết ba số thập phân gồm: (1) 6 đơn vị, 2 phần mười, 5 phần trăm; (2) 4 đơn vị, 0 phần mười, 8 phần trăm, 3 phần nghìn; (3) 9 đơn vị, 7 phần mười, 1 phần nghìn:',
          type: 'multiple-choice',
          options: ['6,25 ; 4,083 ; 9,701', '6,25 ; 4,83 ; 9,71', '6,25 ; 4,083 ; 9,71', '6,025 ; 4,083 ; 9,701'],
          correctAnswer: '6,25 ; 4,083 ; 9,701',
          explanation: 'Số thứ 3 khuyết hàng phần trăm nên phải viết chữ số 0 giữ chỗ: 9,701 (không phải 9,71).',
          hint: 'Kiểm tra đủ 3 hàng sau dấu phẩy (phần mười – phần trăm – phần nghìn): hàng nào bị khuyết thì ghi chữ số 0 giữ chỗ!',
          difficulty: 2,
        },
        {
          id: 'hw-b10t1-tt-2',
          station: 'tang-toc',
          text: '[Nhiệm vụ 2] Đổi các số đo: `3,2 m = ? mm`; `4,5 kg = ? g`; `148 ml = ? l`; `564 m = ? km`:',
          type: 'multiple-choice',
          options: [
            '3 200 mm ; 4 500 g ; 0,148 l ; 0,564 km',
            '320 mm ; 450 g ; 0,148 l ; 0,564 km',
            '3 200 mm ; 4 500 g ; 1,48 l ; 5,64 km',
            '3 200 mm ; 4 050 g ; 0,148 l ; 0,564 km',
          ],
          correctAnswer: '3 200 mm ; 4 500 g ; 0,148 l ; 0,564 km',
          explanation: 'Vì 1 m = 1 000 mm, 1 kg = 1 000 g, 1 l = 1 000 ml, 1 km = 1 000 m nên kết quả lần lượt là 3 200 mm; 4 500 g; 0,148 l; 0,564 km.',
          hint: 'Cả 4 cặp đơn vị (m–mm, kg–g, l–ml, km–m) đều hơn kém nhau 1 000 lần!',
          difficulty: 2,
        },
        {
          id: 'hw-b10t1-tt-3',
          station: 'tang-toc',
          text: '[Nhiệm vụ 3] Trong số thập phân 325,431, giá trị của chữ số 3 ở phần nguyên và chữ số 3 ở phần thập phân lần lượt là:',
          type: 'multiple-choice',
          options: [
            '300 (3 trăm) và 0,03 (3 phần trăm)',
            '300 (3 trăm) và 0,3 (3 phần mười)',
            '30 (3 chục) và 0,03 (3 phần trăm)',
            '300 (3 trăm) và 0,003 (3 phần nghìn)',
          ],
          correctAnswer: '300 (3 trăm) và 0,03 (3 phần trăm)',
          explanation: 'Chữ số 3 ở phần nguyên đứng hàng trăm nên có giá trị 300; chữ số 3 ở phần thập phân đứng hàng thứ hai sau dấu phẩy (hàng phần trăm) nên có giá trị $\\frac{3}{100} = 0,03$.',
          hint: 'Xác định hàng của từng chữ số 3: bên trái dấu phẩy là hàng trăm; bên phải dấu phẩy là vị trí thứ mấy sau dấu phẩy?',
          difficulty: 2,
        },
      ],
      'but-pha': [
        {
          id: 'hw-b10t1-bp-1',
          station: 'but-pha',
          text: '[Nhiệm vụ 1] Một chiếc bút máy dài 132 mm. Độ dài chiếc bút viết dưới dạng mét (m) và xăng-ti-mét (cm) lần lượt là:',
          type: 'multiple-choice',
          options: ['0,132 m và 13,2 cm', '1,32 m và 13,2 cm', '0,132 m và 1,32 cm', '0,0132 m và 13,2 cm'],
          correctAnswer: '0,132 m và 13,2 cm',
          explanation: '1 m = 1 000 mm nên 132 mm = 0,132 m; 1 cm = 10 mm nên 132 mm = 13,2 cm.',
          hint: 'Chú ý thứ tự đề hỏi: viết theo mét (1 m = 1 000 mm) trước, rồi mới đến xăng-ti-mét (1 cm = 10 mm).',
          difficulty: 3,
        },
        {
          id: 'hw-b10t1-bp-2',
          station: 'but-pha',
          text: '[Nhiệm vụ 2] Một bạn cho rằng: (1) 5 dm = 0,5 m và (2) 5 cm = 0,5 m. Nhận xét nào đúng?',
          type: 'multiple-choice',
          options: [
            'Ý kiến (1) đúng; ý kiến (2) sai vì 1 m = 100 cm nên 5 cm = 0,05 m',
            'Cả hai ý kiến đều đúng vì đều có chữ số 5',
            'Ý kiến (2) đúng; ý kiến (1) sai vì 5 dm = 0,05 m',
            'Cả hai ý kiến đều sai',
          ],
          correctAnswer: 'Ý kiến (1) đúng; ý kiến (2) sai vì 1 m = 100 cm nên 5 cm = 0,05 m',
          explanation: '1 m = 10 dm nên 5 dm = $\\frac{5}{10}$ m = 0,5 m (đúng). Còn 1 m = 100 cm nên 5 cm = $\\frac{5}{100}$ m = 0,05 m (không phải 0,5 m).',
          hint: 'Kiểm tra 1 m bằng bao nhiêu dm và 1 m bằng bao nhiêu cm rồi viết dưới dạng phân số thập phân.',
          difficulty: 3,
        },
        {
          id: 'hw-b10t1-bp-3',
          station: 'but-pha',
          text: '[Nhiệm vụ 3] Từ các chữ số 2, 0, 5 và dấu phẩy (mỗi chữ số chỉ dùng 1 lần), lập được tất cả bao nhiêu số thập phân có phần nguyên 1 chữ số và phần thập phân 2 chữ số?',
          type: 'multiple-choice',
          options: [
            '6 số: 0,25 ; 0,52 ; 2,05 ; 2,50 ; 5,02 ; 5,20',
            '4 số: 2,05 ; 2,50 ; 5,02 ; 5,20',
            '4 số: 0,25 ; 0,52 ; 2,05 ; 5,02',
            '3 số: 0,25 ; 2,05 ; 5,02',
          ],
          correctAnswer: '6 số: 0,25 ; 0,52 ; 2,05 ; 2,50 ; 5,02 ; 5,20',
          explanation: 'Cố định lần lượt chữ số 0, 2, 5 ở phần nguyên, mỗi trường hợp có 2 cách xếp hai chữ số còn lại → 3 × 2 = 6 số.',
          hint: 'Chữ số 0 hoàn toàn có thể đứng ở phần nguyên (dạng 0,..) hoặc cuối phần thập phân; hãy cố định từng chữ số làm phần nguyên rồi đổi chỗ 2 chữ số còn lại.',
          difficulty: 3,
        },
      ],
    },
    homeworkEssays: [
      {
        id: 'hw-b10t1-e1',
        prompt:
          'Cho số thập phân 325,431: hãy viết số đó thành tổng theo giá trị các chữ số và giải thích giá trị của hai chữ số 3 trong số đó khác nhau như thế nào.',
        maxScore: 5,
        suggestedAnswer: '325,431 = 300 + 20 + 5 + 0,4 + 0,03 + 0,001. Chữ số 3 ở phần nguyên có giá trị 300, chữ số 3 ở phần thập phân có giá trị 0,03 (nhỏ hơn 10 000 lần).',
      },
      {
        id: 'hw-b10t1-e2',
        prompt:
          'Tự đặt một tình huống thực tế có sử dụng số thập phân để biểu thị độ dài, khối lượng hoặc dung tích. Viết số đo đó và chỉ rõ phần nguyên, phần thập phân.',
        maxScore: 5,
      },
    ],
  },

  // =========================================================================
  // BÀI 10 (TIẾT 2): HÀNG CỦA SỐ THẬP PHÂN. ĐỌC, VIẾT SỐ THẬP PHÂN
  // =========================================================================
  'bai-10-tiet-2-hang-doc-viet-so-thap-phan': {
    stations: {
      'khoi-hanh': {
        sgkImageUrl: '/images/sgk/b10t2-bai1-bang-doc-viet.png',
        sgkImageCaption: 'Bài 1 (SGK Toán 5 KNTT — Tiết 2): Bảng viết, đọc số thập phân theo mẫu',
        leveledQuestions: [
          {
            id: 'b10t2-kh-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 1)',
            prompt:
              'Viết và đọc số thập phân theo mẫu (`35,624`):\n• 116 đơn vị, 7 phần mười, 1 phần trăm, 5 phần nghìn\n• 0 đơn vị, 7 phần mười, 3 phần trăm\n• 26 đơn vị và 408 phần nghìn',
            hint: 'Viết phần nguyên trước, đặt dấu phẩy, rồi viết lần lượt phần mười, phần trăm, phần nghìn. 408 phần nghìn = 4 phần mười, 0 phần trăm, 8 phần nghìn.',
            expectedAnswer:
              '• 116,715 (Một trăm mười sáu phẩy bảy trăm mười lăm)\n• 0,73 (Không phẩy bảy mươi ba)\n• 26,408 (Hai mươi sáu phẩy bốn trăm linh tám)',
            peerSupportTip:
              'HSG hướng dẫn bạn kẻ 4 cột [Phần nguyên | , | Phần mười | Phần trăm | Phần nghìn] để điền không bị lệch hàng.',
          },
          {
            id: 'b10t2-kh-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1 (Đổi thứ tự các hàng)',
            prompt:
              'Đổi thứ tự các hàng — Hãy viết đúng số thập phân gồm:\na) 2 phần trăm, 5 chục, 3 phần mười.\nb) 21 phần trăm, 5 chục, 3 phần nghìn.',
            hint: 'Sắp xếp lại theo đúng thứ tự từ hàng lớn đến hàng bé: Chục → Đơn vị → , → Phần mười → Phần trăm → Phần nghìn. Hàng khuyết ghi chữ số 0! Chú ý: 21 phần trăm = 2 phần mười + 1 phần trăm.',
            expectedAnswer: 'a) 50,32 (hàng đơn vị khuyết nên ghi 0).\nb) 50,213 (vì 5 chục = 50; 21 phần trăm = 0,21; 3 phần nghìn = 0,003).',
            peerSupportTip:
              'HSG giúp bạn nhận ra cái bẫy "khuyết hàng đơn vị" (nhiều bạn hay viết nhầm 5,32) và cách tách 21 phần trăm = 2 phần mười + 1 phần trăm.',
          },
          {
            id: 'b10t2-kh-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Trong số thập phân `35,624`, giá trị của chữ số 3 gấp mấy lần giá trị của chữ số 6?',
            hint: 'Chữ số 3 thuộc hàng chục nên có giá trị là 30; chữ số 6 thuộc hàng phần mười nên có giá trị là 0,6 ($\\frac{6}{10}$). Hãy đổi 30 ra phần mười để so sánh!',
            expectedAnswer:
              'Chữ số 3 có giá trị là 30 (= $\\frac{300}{10}$); chữ số 6 có giá trị là 0,6 (= $\\frac{6}{10}$). Ta có 300 : 6 = 50, vậy giá trị chữ số 3 gấp 50 lần giá trị chữ số 6.',
            peerSupportTip:
              'HSG dùng phân số cùng mẫu 10 ($\\frac{300}{10}$ và $\\frac{6}{10}$) để giải thích thật dễ hiểu cho bạn (không cần dùng phép chia số thập phân chưa học).',
          },
        ],
      },
      'tang-toc': {
        sgkImageUrl: '/images/sgk/b10t2-bai2-doc-stp.png',
        sgkImageCaption: 'Bài 2 (SGK Toán 5 KNTT — Tiết 2): Xác định phần nguyên, phần thập phân & Đọc số có chữ số 0',
        teacherGuidance:
          'Thu thập lỗi sai phổ biến về giá trị chữ số và chữ số 0 ở giữa phần thập phân để phản hồi cụ thể cho từng nhóm học sinh ngay trong tiết học trước khi mở các câu hỏi mở rộng sau câu a và câu b.',
        leveledQuestions: [
          {
            id: 'b10t2-tt-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 2)',
            prompt:
              'a) Nêu phần nguyên và phần thập phân rồi đọc: `327,106`; `49,251`; `9,362`.\nb) Đọc các số thập phân `4,05`; `12,004`; `8,03`; `25,009` (theo mẫu).',
            hint: 'Dấu phẩy ngăn cách phần nguyên và phần thập phân. Khi đọc phần thập phân có chữ số 0 ở đầu, đọc lần lượt từng chữ số 0.',
            expectedAnswer:
              'a) 327,106 (327 và 106); 49,251 (49 và 251); 9,362 (9 và 362).\nb) 4,05: Bốn phẩy không năm; 12,004: Mười hai phẩy không không bốn; 8,03: Tám phẩy không ba; 25,009: Hai mươi lăm phẩy không không chín.',
            peerSupportTip:
              'HSG nghe bạn đọc to 12,004 và 25,009 để chắc chắn bạn đọc đủ HAI tiếng "không không".',
          },
          {
            id: 'b10t2-tt-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1 (Chữ số 0 & giá trị chữ số 2)',
            prompt:
              '• Trong số `327,106`, nếu bỏ chữ số 0 ở phần thập phân thì số viết được có còn giữ nguyên giá trị không? Vì sao?\n• Nêu giá trị của các chữ số 2 trong các số thập phân ở câu a (`327,106`; `49,251`; `9,362`).',
            hint: 'So sánh hàng của chữ số 6 trong 327,106 và 327,16; xác định hàng của từng chữ số 2 trong ba số câu a.',
            expectedAnswer:
              '• Không giữ nguyên giá trị: nếu bỏ chữ số 0 thành 327,16 thì chữ số 6 nhảy từ hàng phần nghìn ($\\frac{6}{1000}$) lên hàng phần trăm ($\\frac{6}{100}$).\n• Giá trị chữ số 2: ở 327,106 là 20 (hàng chục); ở 49,251 là $\\frac{2}{10}$ (0,2); ở 9,362 là $\\frac{2}{1000}$ (0,002).',
            peerSupportTip:
              'HSG nhấn mạnh: cùng là chữ số 2 nhưng đứng ở 3 hàng khác nhau nên có 3 giá trị hoàn toàn khác nhau!',
          },
          {
            id: 'b10t2-tt-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt:
              'Các số `4,05`; `12,004`; `8,03`; `25,009` có đặc điểm gì đáng chú ý? Khi đọc các số có chữ số 0 ở phần thập phân, cần chú ý điều gì?',
            hint: 'Quan sát vị trí các chữ số 0 ngay sau dấu phẩy: nếu đọc lướt bỏ chữ số 0 thì sẽ nhầm sang số nào?',
            expectedAnswer:
              'Đặc điểm: các số đều có một hoặc hai chữ số 0 đứng ngay sau dấu phẩy (ở hàng phần mười, phần trăm). Chú ý: khi đọc phải đọc đầy đủ từng chữ số 0 đó để phân biệt với 4,5; 12,4; 8,3; 25,9.',
            peerSupportTip:
              'HSG kiểm chứng bằng cách đố ngược bạn: nếu cô đọc "Tám phẩy không ba" và "Tám phẩy ba", viết ra khác nhau thế nào?',
          },
        ],
      },
      'but-pha': {
        sgkImageUrl: '/images/sgk/b10t2-bai3-hai-cau.png',
        sgkImageCaption: 'Bài 3 (SGK Toán 5 KNTT — Tiết 2): Chú hải cẩu chọn số thập phân thích hợp',
        leveledQuestions: [
          {
            id: 'b10t2-bp-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 3)',
            prompt:
              'Chọn số thập phân thích hợp với mỗi phân số thập phân của các chú hải cẩu: $\\frac{236}{100}$; $\\frac{149}{10}$; $\\frac{35}{100}$ (theo mẫu $\\frac{1675}{1000} = 1\\frac{675}{1000} = 1,675$).',
            hint: 'Tách phân số lớn hơn 1 thành hỗn số, hoặc đếm số chữ số 0 ở mẫu số (10, 100, 1 000) để đặt dấu phẩy từ phải sang trái.',
            expectedAnswer: '$\\frac{236}{100} = 2,36$; $\\frac{149}{10} = 14,9$; $\\frac{35}{100} = 0,35$.',
            peerSupportTip:
              'HSG nhắc bạn kiểm tra lại số chữ số sau dấu phẩy có bằng đúng số chữ số 0 ở mẫu số không.',
          },
          {
            id: 'b10t2-bp-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt:
              'Nhận xét phân số thập phân $\\frac{35}{100} = 0,35$ có gì khác so với các số còn lại ($\\frac{1675}{1000}$; $\\frac{236}{100}$; $\\frac{149}{10}$)?',
            hint: 'So sánh tử số với mẫu số của $\\frac{35}{100}$ so với ba phân số còn lại!',
            expectedAnswer:
              'Phân số $\\frac{35}{100}$ có tử số bé hơn mẫu số (bé hơn 1) nên phần nguyên của số thập phân 0,35 bằng 0; còn ba phân số kia đều lớn hơn 1 nên phần nguyên khác 0.',
            peerSupportTip:
              'HSG hỏi thêm: nếu phân số là $\\frac{7}{100}$ (bé hơn 1 và tử số chỉ có 1 chữ số) thì viết thế nào?',
          },
          {
            id: 'b10t2-bp-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Hãy nêu nhận xét khái quát về mối liên hệ giữa số thập phân với phân số thập phân.',
            hint: 'Nhận xét về: (1) số chữ số ở phần thập phân với số chữ số 0 ở mẫu số; (2) phần nguyên khi phân số bé hơn 1 và lớn hơn 1.',
            expectedAnswer:
              'Mọi phân số thập phân đều viết được thành số thập phân và ngược lại: mẫu số là 10, 100, 1 000 có bao nhiêu chữ số 0 thì phần thập phân có bấy nhiêu chữ số; phân số thập phân bé hơn 1 có phần nguyên bằng 0.',
            peerSupportTip:
              'HSG tổng hợp ý kiến các thành viên trong nhóm thành 2 gạch đầu dòng ngắn gọn để trình bày trước lớp.',
          },
        ],
      },
    },
    // Phiếu BTVN Biện pháp 5: Bộ câu hỏi luyện tập về nhà Bài 10 Tiết 2
    homeworkStations: {
      'khoi-hanh': [
        {
          id: 'hw-b10t2-kh-1',
          station: 'khoi-hanh',
          text: '[Bài 1.1] Số gồm 2 đơn vị, 3 phần mười, 8 phần trăm được viết là:',
          type: 'multiple-choice',
          options: ['2,38', '2,308', '2,83', '23,8'],
          correctAnswer: '2,38',
          explanation: 'Phần nguyên là 2, phần thập phân gồm 3 phần mười và 8 phần trăm → viết là 2,38.',
          hint: 'Viết phần nguyên trước dấu phẩy, rồi viết liền hàng phần mười và hàng phần trăm sau dấu phẩy.',
          difficulty: 1,
        },
        {
          id: 'hw-b10t2-kh-2',
          station: 'khoi-hanh',
          text: '[Bài 1.2] Số 4,05 có phần nguyên là:',
          type: 'multiple-choice',
          options: ['4', '5', '05', '40'],
          correctAnswer: '4',
          explanation: 'Phần nguyên nằm bên trái dấu phẩy nên phần nguyên của 4,05 là 4.',
          hint: 'Phần nguyên là những chữ số đứng ở bên trái dấu phẩy.',
          difficulty: 1,
        },
        {
          id: 'hw-b10t2-kh-3',
          station: 'khoi-hanh',
          text: '[Bài 1.3] Số 12,004 được đọc là:',
          type: 'multiple-choice',
          options: [
            'Mười hai phẩy không không bốn',
            'Mười hai phẩy không bốn',
            'Mười hai phẩy bốn',
            'Một trăm hai mươi phẩy không bốn',
          ],
          correctAnswer: 'Mười hai phẩy không không bốn',
          explanation: 'Sau dấu phẩy có hai chữ số 0 và chữ số 4 nên phải đọc đầy đủ: Mười hai phẩy không không bốn.',
          hint: 'Đếm kĩ có mấy chữ số 0 ngay sau dấu phẩy để đọc đủ từng chữ số 0 nhé.',
          difficulty: 1,
        },
        {
          id: 'hw-b10t2-kh-4',
          station: 'khoi-hanh',
          text: '[Bài 2] Số 6,27 gồm mấy đơn vị, phần mười, phần trăm? Và số gồm 15 đơn vị, 4 phần mười, 2 phần trăm viết là:',
          type: 'multiple-choice',
          options: [
            '6 đơn vị, 2 phần mười, 7 phần trăm · và 15,42',
            '6 đơn vị, 7 phần mười, 2 phần trăm · và 15,42',
            '6 đơn vị, 2 phần mười, 7 phần trăm · và 15,042',
            '62 đơn vị, 7 phần trăm · và 15,24',
          ],
          correctAnswer: '6 đơn vị, 2 phần mười, 7 phần trăm · và 15,42',
          explanation: '6,27 gồm 6 đơn vị, 2 phần mười và 7 phần trăm. Số gồm 15 đơn vị, 4 phần mười, 2 phần trăm viết là 15,42.',
          hint: 'Thứ tự các hàng từ trái sang phải: đơn vị , phần mười – phần trăm.',
          difficulty: 1,
        },
      ],
      'tang-toc': [
        {
          id: 'hw-b10t2-tt-1',
          station: 'tang-toc',
          text: '[Bài 1] Phần nguyên và phần thập phân của ba số `325,431`; `7,06`; `0,125` lần lượt là:',
          type: 'multiple-choice',
          options: [
            '(325 và 431) · (7 và 06) · (0 và 125)',
            '(325 và 431) · (7 và 6) · (0 và 125)',
            '(32 và 5431) · (7 và 06) · (0 và 125)',
            '(325 và 431) · (70 và 6) · (1 và 25)',
          ],
          correctAnswer: '(325 và 431) · (7 và 06) · (0 và 125)',
          explanation: 'Phần thập phân của 7,06 phải giữ nguyên chữ số 0 ở hàng phần mười là 06 (tức 6 phần trăm).',
          hint: 'Đừng làm mất chữ số 0 ở đầu phần thập phân của số 7,06!',
          difficulty: 2,
        },
        {
          id: 'hw-b10t2-tt-2',
          station: 'tang-toc',
          text: '[Bài 2] Viết ba số thập phân: (1) 8 đơn vị, 5 phần mười, 2 phần nghìn; (2) 26 đơn vị và 408 phần nghìn; (3) 3 trăm, 2 chục, 5 đơn vị, 4 phần mười, 3 phần trăm, 1 phần nghìn:',
          type: 'multiple-choice',
          options: ['8,502 ; 26,408 ; 325,431', '8,52 ; 26,408 ; 325,431', '8,502 ; 26,048 ; 325,431', '8,052 ; 26,408 ; 325,431'],
          correctAnswer: '8,502 ; 26,408 ; 325,431',
          explanation: 'Số thứ nhất khuyết hàng phần trăm nên phải ghi 0 ở hàng phần trăm → 8,502.',
          hint: 'Ở số (1) có hàng phần mười và phần nghìn nhưng khuyết hàng phần trăm — cần điền số mấy ở giữa?',
          difficulty: 2,
        },
        {
          id: 'hw-b10t2-tt-3',
          station: 'tang-toc',
          text: '[Bài 3] Viết các phân số thập phân $\\frac{45}{10}$; $\\frac{306}{100}$; $\\frac{27}{1000}$ dưới dạng số thập phân:',
          type: 'multiple-choice',
          options: ['4,5 ; 3,06 ; 0,027', '4,5 ; 3,06 ; 0,27', '0,45 ; 3,06 ; 0,027', '4,5 ; 30,6 ; 0,027'],
          correctAnswer: '4,5 ; 3,06 ; 0,027',
          explanation: '$\\frac{45}{10} = 4,5$; $\\frac{306}{100} = 3,06$; $\\frac{27}{1000} = 0,027$ (mẫu 1 000 nên phần thập phân có đủ 3 chữ số).',
          hint: 'Đếm số chữ số 0 ở mẫu số để đặt dấu phẩy từ phải sang trái; với $\\frac{27}{1\\,000}$ cần đủ 3 chữ số sau dấu phẩy.',
          difficulty: 2,
        },
      ],
      'but-pha': [
        {
          id: 'hw-b10t2-bp-1',
          station: 'but-pha',
          text: '[Bài 1] Viết hai số thập phân: (a) 3 đơn vị, 5 phần mười, 0 phần trăm và 8 phần nghìn; (b) phần nguyên là 24, phần thập phân gồm 6 phần mười và 3 phần nghìn:',
          type: 'multiple-choice',
          options: ['3,508 và 24,603', '3,58 và 24,63', '3,508 và 24,63', '3,058 và 24,603'],
          correctAnswer: '3,508 và 24,603',
          explanation: 'Cả hai số đều có hàng phần trăm bằng 0 nên phải viết chữ số 0 giữ chỗ: 3,508 và 24,603.',
          hint: 'Kiểm tra hàng phần trăm ở cả hai câu (a) và (b) xem có chữ số 0 giữ chỗ hay không.',
          difficulty: 3,
        },
        {
          id: 'hw-b10t2-bp-2',
          station: 'but-pha',
          text: '[Bài 2] Từ các chữ số 2, 0, 5 và dấu phẩy (mỗi chữ số chỉ dùng một lần), lập được tất cả bao nhiêu số thập phân có phần nguyên 1 chữ số, phần thập phân 2 chữ số?',
          type: 'multiple-choice',
          options: [
            '6 số (0,25 ; 0,52 ; 2,05 ; 2,50 ; 5,02 ; 5,20)',
            '4 số (2,05 ; 2,50 ; 5,02 ; 5,20)',
            '3 số (0,25 ; 2,05 ; 5,02)',
            '8 số',
          ],
          correctAnswer: '6 số (0,25 ; 0,52 ; 2,05 ; 2,50 ; 5,02 ; 5,20)',
          explanation: 'Mỗi chữ số trong {0, 2, 5} làm phần nguyên sẽ tạo ra 2 số → 3 × 2 = 6 số.',
          hint: 'Thử chọn lần lượt 0, 2, 5 làm chữ số phần nguyên rồi hoán đổi 2 chữ số còn lại.',
          difficulty: 3,
        },
        {
          id: 'hw-b10t2-bp-3',
          station: 'but-pha',
          text: '[Bài 3*] Bạn Nam viết số gồm "4 đơn vị, 2 phần mười, 5 phần trăm" thành 4,025. Theo em, bạn Nam viết đúng hay sai?',
          type: 'multiple-choice',
          options: [
            'Sai — số đúng là 4,25 vì 2 ở hàng phần mười, 5 ở hàng phần trăm (không có chữ số 0 ở hàng phần mười)',
            'Đúng — vì thêm chữ số 0 sau dấu phẩy không ảnh hưởng giá trị',
            'Sai — số đúng là 4,205',
            'Sai — số đúng là 4,52',
          ],
          correctAnswer:
            'Sai — số đúng là 4,25 vì 2 ở hàng phần mười, 5 ở hàng phần trăm (không có chữ số 0 ở hàng phần mười)',
          explanation: 'Trong 4,025 thì chữ số 2 bị đẩy sang hàng phần trăm và 5 sang hàng phần nghìn. Số đúng là 4,25.',
          hint: 'So sánh hàng của chữ số 2 và chữ số 5 trong số 4,025 với yêu cầu đề bài.',
          difficulty: 3,
        },
      ],
    },
    homeworkEssays: [
      {
        id: 'hw-b10t2-e1',
        prompt:
          'Bạn Nam viết số gồm 4 đơn vị, 2 phần mười, 5 phần trăm thành 4,025. Em hãy giải thích vì sao bạn Nam viết sai và viết lại số đúng.',
        maxScore: 5,
        suggestedAnswer: 'Bạn Nam viết sai vì đã chèn thừa chữ số 0 vào hàng phần mười làm 2 chuyển thành phần trăm và 5 thành phần nghìn. Số đúng là 4,25.',
      },
    ],
  },

  // =========================================================================
  // BÀI 10 (TIẾT 3): KHÁI NIỆM SỐ THẬP PHÂN (LUYỆN TẬP)
  // =========================================================================
  'bai-10-tiet-3-luyen-tap': {
    stations: {
      'khoi-hanh': {
        sgkImageUrl: '/images/sgk/b10t3-bai23-chuyen-ps.png',
        sgkImageCaption: 'Bài 2 (SGK Toán 5 KNTT — Tiết 3): Chuyển phân số thành phân số thập phân',
        leveledQuestions: [
          {
            id: 'b10t3-kh-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 2)',
            prompt:
              'Điền số thích hợp để chuyển các phân số $\\frac{7}{20}$; $\\frac{12}{25}$; $\\frac{4}{125}$ thành phân số thập phân:\n• $\\frac{7}{20} = \\frac{?}{100}$ · $\\frac{12}{25} = \\frac{?}{100}$ · $\\frac{4}{125} = \\frac{32}{?}$',
            hint: 'Tìm thừa số phụ: 20 × 5 = 100; 25 × 4 = 100; 4 × 8 = 32 nên nhân cả tử và mẫu với 8.',
            expectedAnswer: '$\\frac{7}{20} = \\frac{35}{100}$; $\\frac{12}{25} = \\frac{48}{100}$; $\\frac{4}{125} = \\frac{32}{1000}$.',
            peerSupportTip:
              'HSG nhắc bạn ghi nhớ 3 cặp nhân quen thuộc: 20 × 5 = 100; 25 × 4 = 100; 125 × 8 = 1 000.',
          },
          {
            id: 'b10t3-kh-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Chuyển phân số $\\frac{7}{20}$ thành một phân số thập phân có mẫu số là 1 000.',
            hint: 'Vì 20 × 50 = 1 000 (hoặc từ $\\frac{35}{100}$ nhân thêm cả tử và mẫu với 10), ta được tử số bằng bao nhiêu?',
            expectedAnswer: '$\\frac{7}{20} = \\frac{7 \\times 50}{20 \\times 50} = \\frac{350}{1000}$.',
            peerSupportTip:
              'HSG cho bạn kiểm tra xem có thể đi qua bước trung gian $\\frac{35}{100} = \\frac{350}{1000}$ để tính nhẩm nhanh hơn không.',
          },
          {
            id: 'b10t3-kh-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Phát biểu thành quy tắc chuyển một phân số thành phân số thập phân.',
            hint: 'Ta cần làm phép tính gì với cả tử số và mẫu số để mẫu số trở thành 10, 100, 1 000,...?',
            expectedAnswer:
              'Muốn chuyển một phân số thành phân số thập phân, ta nhân (hoặc chia) cả tử số và mẫu số của phân số đó với cùng một số tự nhiên khác 0 thích hợp để được mẫu số là 10, 100, 1 000,...',
            peerSupportTip:
              'HSG giúp nhóm bổ sung thêm trường hợp "hoặc chia" (ví dụ $\\frac{6}{20} = \\frac{3}{10}$) để quy tắc đầy đủ nhất.',
          },
        ],
      },
      'tang-toc': {
        sgkImageUrl: '/images/sgk/b10t3-bai23-chuyen-ps.png',
        sgkImageCaption: 'Bài 3 (SGK Toán 5 KNTT — Tiết 3): Chuyển phân số thập phân thành số thập phân',
        leveledQuestions: [
          {
            id: 'b10t3-tt-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 3)',
            prompt:
              'Chuyển các phân số thập phân sau thành số thập phân rồi đọc số thập phân đó:\n$\\frac{48}{10}$; $\\frac{125}{100}$; $\\frac{39}{1000}$.',
            hint: 'Mẫu số 10 → 1 chữ số thập phân; mẫu số 100 → 2 chữ số thập phân; mẫu số 1 000 → 3 chữ số thập phân (chú ý thêm số 0 giữ chỗ với $\\frac{39}{1000}$!).',
            expectedAnswer:
              '$\\frac{48}{10} = 4,8$ (Bốn phẩy tám); $\\frac{125}{100} = 1,25$ (Một phẩy hai mươi lăm); $\\frac{39}{1000} = 0,039$ (Không phẩy không trăm ba mươi chín).',
            peerSupportTip:
              'HSG kiểm tra đặc biệt kết quả $\\frac{39}{1000}$ của bạn để tránh viết sai thành 0,39.',
          },
          {
            id: 'b10t3-tt-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Chuyển các phân số $\\frac{48}{10}$ và $\\frac{125}{100}$ thành hỗn số.',
            hint: 'Chia tử số cho mẫu số để tìm phần nguyên và phần phân số dư.',
            expectedAnswer: '$\\frac{48}{10} = 4\\frac{8}{10}$ và $\\frac{125}{100} = 1\\frac{25}{100}$.',
            peerSupportTip:
              'HSG gợi ý bạn đối chiếu phần nguyên của hỗn số với phần nguyên của số thập phân 4,8 và 1,25.',
          },
          {
            id: 'b10t3-tt-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Chuyển phân số $\\frac{2}{5}$ thành số thập phân (có thể nêu nhiều cách chuyển).',
            hint: 'Đưa $\\frac{2}{5}$ về phân số thập phân có mẫu số là 10 (hoặc 100) trước khi viết thành số thập phân.',
            expectedAnswer:
              'Cách 1: $\\frac{2}{5} = \\frac{4}{10} = 0,4$. Cách 2: $\\frac{2}{5} = \\frac{40}{100} = 0,40$ (hai cách viết 0,4 và 0,40 có giá trị bằng nhau).',
            peerSupportTip:
              'HSG đặt câu hỏi gợi mở: 0,4 và 0,40 đều bằng $\\frac{2}{5}$, vậy chúng có bằng nhau không?',
          },
        ],
      },
      'but-pha': {
        sgkImageUrl: '/images/sgk/b10t3-bai4-the-so.png',
        sgkImageCaption: 'Bài 4 (SGK Toán 5 KNTT — Tiết 3): Lập số thập phân từ bốn thẻ 7; 0; 2; ,',
        leveledQuestions: [
          {
            id: 'b10t3-bp-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 4)',
            prompt:
              'Từ bốn thẻ `[7]`, `[0]`, `[2]`, `[,]`, hãy lập tất cả các số thập phân có phần nguyên gồm một chữ số, phần thập phân gồm hai chữ số.',
            hint: 'Cố định lần lượt từng chữ số 0, 2, 7 ở phần nguyên rồi hoán đổi 2 thẻ còn lại ở phần thập phân để không sót số nào.',
            expectedAnswer: 'Lập được đúng 6 số: `0,27`; `0,72`; `2,07`; `2,70`; `7,02`; `7,20`.',
            peerSupportTip:
              'HSG nhắc nhóm: chữ số 0 được phép đứng ở phần nguyên (0,27) và ở tận cùng phần thập phân (2,70; 7,20).',
          },
          {
            id: 'b10t3-bp-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Nêu giá trị của chữ số `2` ở tất cả các số thập phân vừa lập được ở Câu 1.',
            hint: 'Xác định chữ số 2 đứng ở hàng nào (đơn vị, phần mười hay phần trăm) trong từng số.',
            expectedAnswer:
              '• Trong 2,07 và 2,70: chữ số 2 có giá trị là 2 (hàng đơn vị).\n• Trong 0,27 và 7,20: chữ số 2 có giá trị là 0,2 hay $\\frac{2}{10}$ (hàng phần mười).\n• Trong 0,72 và 7,02: chữ số 2 có giá trị là 0,02 hay $\\frac{2}{100}$ (hàng phần trăm).',
            peerSupportTip:
              'HSG hướng dẫn nhóm gom các số theo 3 nhóm vị trí của chữ số 2 cho khoa học.',
          },
          {
            id: 'b10t3-bp-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Từ bốn thẻ `[7]`, `[0]`, `[2]`, `[,]`, hãy lập tất cả các số thập phân có phần nguyên gồm HAI chữ số.',
            hint: 'Số có dạng `ab,c`. Chữ số hàng chục `a` có thể bằng 0 được không?',
            expectedAnswer:
              'Vì chữ số hàng chục phải khác 0 nên lập được đúng 4 số: `20,7`; `27,0`; `70,2`; `72,0`.',
            peerSupportTip:
              'HSG giải thích cho nhóm vì sao không viết `02,7` hay `07,2` (phần nguyên có 2 chữ số thì hàng chục khác 0).',
          },
        ],
      },
    },
    // Phiếu BTVN Biện pháp 5: Bài 10 (Tiết 3) — Luyện tập chuyển phân số & lập số thập phân
    homeworkStations: {
      'khoi-hanh': [
        {
          id: 'hw-b10t3-kh-1',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 1] Chuyển các phân số $\\frac{7}{20}$ và $\\frac{12}{25}$ thành phân số thập phân có mẫu số 100 ta được:',
          type: 'multiple-choice',
          options: [
            '$\\frac{35}{100}$ và $\\frac{48}{100}$',
            '$\\frac{14}{100}$ và $\\frac{24}{100}$',
            '$\\frac{35}{100}$ và $\\frac{36}{100}$',
            '$\\frac{70}{100}$ và $\\frac{48}{100}$',
          ],
          correctAnswer: '$\\frac{35}{100}$ và $\\frac{48}{100}$',
          explanation: 'Nhân cả tử và mẫu của $\\frac{7}{20}$ với 5 được $\\frac{35}{100}$; nhân cả tử và mẫu của $\\frac{12}{25}$ với 4 được $\\frac{48}{100}$.',
          hint: 'Tìm thừa số phụ: 20 × ? = 100 và 25 × ? = 100 rồi nhân cả tử số và mẫu số với số đó.',
          difficulty: 1,
        },
        {
          id: 'hw-b10t3-kh-2',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 2] Chuyển các phân số thập phân $\\frac{48}{10}$ và $\\frac{125}{100}$ thành số thập phân ta được:',
          type: 'multiple-choice',
          options: ['4,8 và 1,25', '0,48 và 1,25', '4,8 và 12,5', '48,0 và 1,25'],
          correctAnswer: '4,8 và 1,25',
          explanation: '$\\frac{48}{10} = 4,8$ (1 chữ số sau dấu phẩy) và $\\frac{125}{100} = 1,25$ (2 chữ số sau dấu phẩy).',
          hint: 'Đếm số chữ số 0 ở mẫu số để tách phần thập phân từ phải sang trái.',
          difficulty: 1,
        },
        {
          id: 'hw-b10t3-kh-3',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 3] Điền mẫu số thích hợp: $\\frac{4}{125} = \\frac{32}{?}$:',
          type: 'multiple-choice',
          options: ['1 000', '100', '10', '500'],
          correctAnswer: '1 000',
          explanation: 'Vì 4 × 8 = 32 nên nhân mẫu số 125 × 8 = 1 000.',
          hint: 'Tử số 4 nhân mấy để bằng 32? Hãy nhân mẫu số 125 với đúng số đó.',
          difficulty: 1,
        },
      ],
      'tang-toc': [
        {
          id: 'hw-b10t3-tt-1',
          station: 'tang-toc',
          text: '[Nhiệm vụ 1] Chuyển $\\frac{7}{20}$ thành phân số thập phân có mẫu số 1 000 ta được:',
          type: 'multiple-choice',
          options: ['$\\frac{350}{1\\,000}$', '$\\frac{35}{1\\,000}$', '$\\frac{70}{1\\,000}$', '$\\frac{700}{1\\,000}$'],
          correctAnswer: '$\\frac{350}{1\\,000}$',
          explanation: '$\\frac{7}{20} = \\frac{7 \\times 50}{20 \\times 50} = \\frac{350}{1\\,000}$.',
          hint: 'Từ $\\frac{7}{20} = \\frac{35}{100}$, nhân tiếp cả tử và mẫu với 10 để được mẫu 1 000.',
          difficulty: 2,
        },
        {
          id: 'hw-b10t3-tt-2',
          station: 'tang-toc',
          text: '[Nhiệm vụ 2] Chuyển $\\frac{39}{1\\,000}$ thành số thập phân và chuyển $\\frac{2}{5}$ thành số thập phân ta lần lượt được:',
          type: 'multiple-choice',
          options: ['0,039 và 0,4', '0,39 và 0,4', '0,039 và 0,25', '0,0039 và 0,4'],
          correctAnswer: '0,039 và 0,4',
          explanation: '$\\frac{39}{1\\,000} = 0,039$ (mẫu 1 000 cần 3 chữ số thập phân); $\\frac{2}{5} = \\frac{4}{10} = 0,4$.',
          hint: 'Với $\\frac{39}{1\\,000}$ nhớ điền chữ số 0 ở hàng phần mười; với $\\frac{2}{5}$ đưa về mẫu số 10 trước.',
          difficulty: 2,
        },
        {
          id: 'hw-b10t3-tt-3',
          station: 'tang-toc',
          text: '[Nhiệm vụ 3] Hỗn số tương ứng với hai phân số $\\frac{48}{10}$ và $\\frac{125}{100}$ là:',
          type: 'multiple-choice',
          options: [
            '$4\\frac{8}{10}$ và $1\\frac{25}{100}$',
            '$4\\frac{8}{100}$ và $1\\frac{25}{100}$',
            '$4\\frac{8}{10}$ và $12\\frac{5}{100}$',
            '$8\\frac{4}{10}$ và $1\\frac{25}{100}$',
          ],
          correctAnswer: '$4\\frac{8}{10}$ và $1\\frac{25}{100}$',
          explanation: 'Chia tử cho mẫu: 48 : 10 = 4 dư 8 → $4\\frac{8}{10}$; 125 : 100 = 1 dư 25 → $1\\frac{25}{100}$.',
          hint: 'Lấy tử số chia cho mẫu số để tìm phần nguyên (thương) và tử số phần phân số (số dư).',
          difficulty: 2,
        },
      ],
      'but-pha': [
        {
          id: 'hw-b10t3-bp-1',
          station: 'but-pha',
          text: '[Nhiệm vụ 1] Từ bốn thẻ `[7]`, `[0]`, `[2]`, `[,]`, lập được tất cả bao nhiêu số thập phân có phần nguyên 1 chữ số và phần thập phân 2 chữ số?',
          type: 'multiple-choice',
          options: [
            '6 số: 0,27 ; 0,72 ; 2,07 ; 2,70 ; 7,02 ; 7,20',
            '4 số: 2,07 ; 2,70 ; 7,02 ; 7,20',
            '4 số: 0,27 ; 0,72 ; 2,07 ; 7,02',
            '8 số',
          ],
          correctAnswer: '6 số: 0,27 ; 0,72 ; 2,07 ; 2,70 ; 7,02 ; 7,20',
          explanation: 'Cố định lần lượt 0, 2, 7 ở phần nguyên, mỗi trường hợp có 2 cách sắp xếp 2 chữ số còn lại → 6 số.',
          hint: 'Xét lần lượt chữ số phần nguyên là 0, 2, 7 để liệt kê không bị sót.',
          difficulty: 3,
        },
        {
          id: 'hw-b10t3-bp-2',
          station: 'but-pha',
          text: '[Nhiệm vụ 2] Từ bốn thẻ `[7]`, `[0]`, `[2]`, `[,]`, lập được bao nhiêu số thập phân có phần nguyên gồm HAI chữ số?',
          type: 'multiple-choice',
          options: [
            '4 số: 20,7 ; 27,0 ; 70,2 ; 72,0',
            '6 số (gồm cả 02,7 và 07,2)',
            '3 số: 20,7 ; 70,2 ; 72,0',
            '2 số: 27,0 và 72,0',
          ],
          correctAnswer: '4 số: 20,7 ; 27,0 ; 70,2 ; 72,0',
          explanation: 'Phần nguyên có 2 chữ số thì chữ số hàng chục phải khác 0 (chỉ chọn 2 hoặc 7) → có đúng 4 số.',
          hint: 'Số có dạng ab,c — kiểm tra xem chữ số hàng chục a có thể bằng 0 được không nhé.',
          difficulty: 3,
        },
        {
          id: 'hw-b10t3-bp-3',
          station: 'but-pha',
          text: '[Nhiệm vụ 3] Trong các số lập được ở Nhiệm vụ 1 (`0,27; 0,72; 2,07; 2,70; 7,02; 7,20`), những số nào có chữ số `2` mang giá trị $\\frac{2}{100}$?',
          type: 'multiple-choice',
          options: ['0,72 và 7,02', '0,27 và 7,20', '2,07 và 2,70', '0,27 và 0,72'],
          correctAnswer: '0,72 và 7,02',
          explanation: 'Chữ số 2 mang giá trị $\\frac{2}{100}$ khi đứng ở hàng phần trăm (vị trí thứ hai sau dấu phẩy): đó là 0,72 và 7,02.',
          hint: 'Giá trị $\\frac{2}{100}$ ứng với hàng phần trăm (chữ số thứ hai đứng sau dấu phẩy).',
          difficulty: 3,
        },
      ],
    },
    homeworkEssays: [
      {
        id: 'hw-b10t3-e1',
        prompt:
          'Hãy nêu quy tắc chuyển một phân số thành phân số thập phân và giải thích vì sao khi chuyển $\\frac{39}{1\\,000}$ sang số thập phân lại viết là 0,039 chứ không phải 0,39.',
        maxScore: 5,
        suggestedAnswer:
          'Nhân (hoặc chia) cả tử số và mẫu số với cùng một số tự nhiên khác 0 để mẫu số bằng 10, 100, 1 000,... Phân số $\\frac{39}{1\\,000}$ có mẫu số 1 000 (3 chữ số 0) nên phần thập phân phải đủ 3 chữ số, phải viết chữ số 0 ở hàng phần mười là 0,039.',
      },
    ],
  },

  // =========================================================================
  // BÀI 14: LUYỆN TẬP CHUNG (SỐ THẬP PHÂN)
  // =========================================================================
  'bai-14-luyen-tap-chung-so-thap-phan': {
    stations: {
      'khoi-hanh': {
        sgkImageUrl: '/images/sgk/b14-bai1-bang-stp.png',
        sgkImageCaption: 'Bài 1 (SGK Toán 5 KNTT — Bài 14): Bảng viết số thập phân theo cấu tạo hàng',
        leveledQuestions: [
          {
            id: 'b14-kh-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 1)',
            prompt:
              'Nêu số thập phân thích hợp cho bảng:\n• Ba chục, bảy đơn vị, ba phần mười, sáu phần trăm, bốn phần nghìn\n• Năm trăm linh tám đơn vị, bốn mươi hai phần trăm\n• Không đơn vị, hai mươi lăm phần nghìn\n• Một nghìn đơn vị, bảy mươi mốt phần nghìn',
            hint: 'Các hàng phần nghìn phải có đủ 3 chữ số ở phần thập phân — nhớ điền chữ số 0 ở hàng phần mười bị khuyết!',
            expectedAnswer: '37,364 · 508,42 · 0,025 · 1 000,071.',
            peerSupportTip:
              'HSG kiểm tra 2 dòng cuối của bạn xem đã viết đủ chữ số 0 giữ chỗ ở hàng phần mười chưa (0,025 và 1 000,071).',
          },
          {
            id: 'b14-kh-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt:
              'Viết số thập phân khi đổi thứ tự các hàng:\na) 2 phần trăm, 5 chục, 3 phần mười.\nb) 21 phần trăm, 5 chục, 3 phần nghìn.',
            hint: 'Kẻ thứ tự các hàng: chục – đơn vị – , – phần mười – phần trăm – phần nghìn; lưu ý 21 phần trăm = 2 phần mười + 1 phần trăm.',
            expectedAnswer: 'a) 50,32.\nb) 50,213.',
            peerSupportTip:
              'HSG nhắc bạn không quên hàng đơn vị bị khuyết (5 chục = 50, không phải 5).',
          },
          {
            id: 'b14-kh-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Trong số thập phân `35,624`, giá trị chữ số 3 gấp mấy lần giá trị chữ số 6?',
            hint: 'Chữ số 3 ở hàng chục có giá trị 30 (= $\\frac{300}{10}$); chữ số 6 ở hàng phần mười có giá trị 0,6 (= $\\frac{6}{10}$).',
            expectedAnswer: 'Giá trị chữ số 3 là 30; giá trị chữ số 6 là 0,6. Vì 30 : 0,6 = 300 : 6 = 50 nên giá trị chữ số 3 gấp 50 lần giá trị chữ số 6.',
            peerSupportTip:
              'HSG giải thích cách quy đổi cả hai về cùng đơn vị "phần mười" để so sánh dễ dàng.',
          },
        ],
      },
      'tang-toc': {
        sgkImageUrl: '/images/sgk/b14-bai23-doi-lam-tron.png',
        sgkImageCaption: 'Bài 2 (SGK Toán 5 KNTT — Bài 14): Chuyển đổi số đo đại lượng',
        leveledQuestions: [
          {
            id: 'b14-tt-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 2)',
            prompt:
              'a) Tìm số thập phân thích hợp: `3 m 45 cm = ? m`; `4 cm² 6 mm² = ? cm²`; `5 kg 256 g = ? kg`; `518 ml = ? l`.\nb) Số?: `2,35 m = ? m ? cm = ? cm`; `4,75 kg = ? kg ? g = ? g`.',
            hint: 'Chú ý 1 cm² = 100 mm² (2 chữ số thập phân) và 1 kg = 1 000 g (viết 4,75 kg = 4,750 kg trước khi đổi ra gam).',
            expectedAnswer:
              'a) 3,45 m · 4,06 cm² · 5,256 kg · 0,518 l.\nb) 2,35 m = 2 m 35 cm = 235 cm · 4,75 kg = 4 kg 750 g = 4 750 g.',
            peerSupportTip:
              'HSG chú ý sửa 2 lỗi kinh điển cho bạn: `4 cm² 6 mm² = 4,06 cm²` (không phải 4,6) và `4,75 kg = 4 kg 750 g` (không phải 75 g).',
          },
          {
            id: 'b14-tt-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1 (Điền dấu >, <, =)',
            prompt:
              'Điền dấu `>`, `<`, `=` thích hợp:\n• `5,025 kg ... 5 kg 250 g`\n• `7 cm² 8 mm² ... 7,08 cm²`',
            hint: 'Đổi cả hai vế về cùng một đơn vị (cùng kg hoặc cùng cm²) rồi so sánh từng hàng!',
            expectedAnswer:
              '• 5,025 kg < 5 kg 250 g (vì 5 kg 250 g = 5,250 kg; ở hàng phần mười có 0 < 2).\n• 7 cm² 8 mm² = 7,08 cm² (vì 1 cm² = 100 mm² nên 8 mm² = 0,08 cm²).',
            peerSupportTip:
              'HSG gợi ý bạn viết 5,025 kg = 5 kg 25 g để so sánh trực quan ngay với 5 kg 250 g.',
          },
          {
            id: 'b14-tt-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt:
              'Vì sao nhiều bạn dễ nhầm `5,025 kg = 5 kg 250 g` hoặc `4 cm² 6 mm² = 4,6 cm²`? Hãy nêu mẹo kiểm tra để không bao giờ nhầm khi đổi đơn vị đo.',
            hint: 'Liên hệ số chữ số ở phần thập phân với số chữ số 0 trong mối quan hệ hai đơn vị đo (100 → 2 chữ số; 1 000 → 3 chữ số).',
            expectedAnswer:
              'Mẹo kiểm tra: Luôn viết đủ số chữ số phần thập phân bằng số chữ số 0 của mối quan hệ đơn vị (cm²–mm² cần 2 chữ số nên 6 mm² = 0,06 cm²; kg–g cần 3 chữ số nên 0,025 kg = 25 g còn 250 g = 0,250 kg).',
            peerSupportTip:
              'HSG tổng kết mẹo của nhóm để báo cáo trước lớp khi GV gọi chữa bài.',
          },
        ],
      },
      'but-pha': {
        sgkImageUrl: '/images/sgk/b14-bai23-doi-lam-tron.png',
        sgkImageCaption: 'Bài 3 (SGK Toán 5 KNTT — Bài 14): Cân nặng 1 lít chất lỏng & Làm tròn số thập phân',
        leveledQuestions: [
          {
            id: 'b14-bp-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK (Bài 3)',
            prompt:
              'Quan sát bảng cân nặng 1 l chất lỏng (nước biển 1,026; rượu 0,79; mật ong 1,36; dầu ăn 0,9; thủy ngân 13,56; hi-đrô lỏng 0,07085) rồi làm tròn:\na) Đến số tự nhiên gần nhất: dầu ăn, thủy ngân.\nb) Đến hàng phần mười: rượu, mật ong.\nc) Đến hàng phần trăm: nước biển, hi-đrô lỏng.',
            hint: 'Gạch chân hàng cần làm tròn, khoanh chữ số đứng ngay bên phải nó rồi so sánh với mốc 5.',
            expectedAnswer:
              'a) Dầu ăn 0,9 → 1 kg; thủy ngân 13,56 → 14 kg.\nb) Rượu 0,79 → 0,8 kg; mật ong 1,36 → 1,4 kg.\nc) Nước biển 1,026 → 1,03 kg; hi-đrô lỏng 0,07085 → 0,07 kg.',
            peerSupportTip:
              'HSG lưu ý bạn số 0,07085: làm tròn đến hàng phần trăm chỉ xét hàng phần nghìn (chữ số 0 < 5), không nhìn sang chữ số 8!',
          },
          {
            id: 'b14-bp-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt:
              'Sắp xếp tất cả các số thập phân ở Bài 3 (`1,026`; `0,79`; `1,36`; `0,9`; `13,56`; `0,07085`) theo thứ tự từ lớn đến bé.',
            hint: 'So sánh phần nguyên trước (13 > 1 > 0), sau đó so sánh lần lượt hàng phần mười của các số cùng phần nguyên!',
            expectedAnswer: '13,56 > 1,36 > 1,026 > 0,9 > 0,79 > 0,07085.',
            peerSupportTip:
              'HSG giúp bạn tránh lỗi so sánh 0,9 < 0,79 (vì viết 0,9 = 0,90 > 0,79 và 1,36 = 1,360 > 1,026).',
          },
          {
            id: 'b14-bp-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2 (Phát hiện lỗi sai làm tròn)',
            prompt:
              'Một bạn làm tròn số `9,996`: đến hàng phần mười được `10,0`; đến hàng phần trăm được `9,99`. Kết quả nào đúng, kết quả nào sai? Hãy giải thích.',
            hint: 'Khi cộng thêm 1 vào chữ số 9 ở hàng phần trăm, ta nhớ 1 sang hàng phần mười và tiếp tục nhớ sang hàng đơn vị!',
            expectedAnswer:
              '10,0 đúng; 9,99 sai — kết quả đúng khi làm tròn 9,996 đến hàng phần trăm là `10,00` (vì chữ số hàng phần nghìn là 6 ≥ 5 nên phải tăng hàng phần trăm thêm 1 và nhớ liên tiếp).',
            peerSupportTip:
              'HSG hướng dẫn nhóm thực hiện phép cộng nhớ 9,99 + 0,01 = 10,00 để thấy rõ bản chất.',
          },
        ],
      },
    },
    // Phiếu BTVN Biện pháp 5: Chủ đề Số thập phân — Luyện tập tổng hợp
    homeworkStations: {
      'khoi-hanh': [
        {
          id: 'hw-b14-kh-1',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 1] Viết ba số thập phân: (1) 3 đơn vị, 5 phần mười; (2) 7 đơn vị, 2 phần trăm; (3) 4 đơn vị, 0 phần mười, 6 phần trăm:',
          type: 'multiple-choice',
          options: ['3,5 ; 7,02 ; 4,06', '3,5 ; 7,2 ; 4,06', '3,5 ; 7,02 ; 4,6', '3,05 ; 7,02 ; 4,06'],
          correctAnswer: '3,5 ; 7,02 ; 4,06',
          explanation: '7 đơn vị, 2 phần trăm khuyết hàng phần mười nên viết 7,02; 4 đơn vị, 0 phần mười, 6 phần trăm viết 4,06.',
          hint: 'Chú ý số thứ 2 và thứ 3 đều có hàng phần mười bằng 0 — nhớ viết chữ số 0 sau dấu phẩy.',
          difficulty: 1,
        },
        {
          id: 'hw-b14-kh-2',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 2] Điền dấu `>`, `<`, `=` lần lượt cho 4 cặp: `3,5 ... 3,8`; `4,25 ... 4,2`; `0,7 ... 0,70`; `5,09 ... 5,9`:',
          type: 'multiple-choice',
          options: ['< ; > ; = ; <', '< ; > ; < ; <', '< ; < ; = ; <', '< ; > ; = ; >'],
          correctAnswer: '< ; > ; = ; <',
          explanation: '3,5 < 3,8; 4,25 > 4,20; 0,7 = 0,70; 5,09 < 5,90 (hàng phần mười 0 < 9).',
          hint: 'So sánh phần nguyên trước, rồi so sánh từng hàng phần thập phân từ trái sang phải (có thể viết thêm 0 bên phải: 4,2 = 4,20; 5,9 = 5,90).',
          difficulty: 1,
        },
        {
          id: 'hw-b14-kh-3',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 3] Làm tròn các số `3,4`; `7,8`; `12,5` đến số tự nhiên gần nhất ta lần lượt được:',
          type: 'multiple-choice',
          options: ['3 ; 8 ; 13', '3 ; 8 ; 12', '4 ; 8 ; 13', '3 ; 7 ; 13'],
          correctAnswer: '3 ; 8 ; 13',
          explanation: '3,4 (4 < 5) → 3; 7,8 (8 ≥ 5) → 8; 12,5 (5 ≥ 5) → 13.',
          hint: 'Xét chữ số hàng phần mười: bé hơn 5 thì giữ nguyên phần nguyên; từ 5 trở lên thì cộng thêm 1.',
          difficulty: 1,
        },
        {
          id: 'hw-b14-kh-4',
          station: 'khoi-hanh',
          text: '[Nhiệm vụ 4] Viết số đo dưới dạng số thập phân: `2 m 35 cm = ? m` và `3 kg 250 g = ? kg`:',
          type: 'multiple-choice',
          options: ['2,35 m và 3,25 kg', '2,35 m và 3,025 kg', '23,5 m và 3,25 kg', '2,035 m và 3,25 kg'],
          correctAnswer: '2,35 m và 3,25 kg',
          explanation: '2 m 35 cm = 2,35 m; 3 kg 250 g = 3,250 kg = 3,25 kg.',
          hint: 'Nhớ 1 m = 100 cm và 1 kg = 1 000 g (chữ số 0 tận cùng bên phải phần thập phân có thể viết gọn).',
          difficulty: 1,
        },
      ],
      'tang-toc': [
        {
          id: 'hw-b14-tt-1',
          station: 'tang-toc',
          text: '[Nhiệm vụ 1] Viết ba số thập phân: "Ba mươi hai đơn vị, bảy phần mười, sáu phần trăm"; "Năm trăm linh năm đơn vị, hai mươi ba phần nghìn"; "Không đơn vị, bốn mươi lăm phần trăm":',
          type: 'multiple-choice',
          options: ['32,76 ; 505,023 ; 0,45', '32,76 ; 505,23 ; 0,45', '32,76 ; 55,023 ; 0,45', '32,76 ; 505,023 ; 0,045'],
          correctAnswer: '32,76 ; 505,023 ; 0,45',
          explanation: '23 phần nghìn phải có 3 chữ số ở phần thập phân là 023 → 505,023.',
          hint: 'Chú ý cụm "hai mươi ba phần nghìn" cần đủ 3 chữ số ở phần thập phân.',
          difficulty: 2,
        },
        {
          id: 'hw-b14-tt-2',
          station: 'tang-toc',
          text: '[Nhiệm vụ 2] Sắp xếp các số `4,08; 4,8; 4,18; 4,801; 4,1` theo thứ tự từ bé đến lớn:',
          type: 'multiple-choice',
          options: [
            '4,08 ; 4,1 ; 4,18 ; 4,8 ; 4,801',
            '4,1 ; 4,08 ; 4,18 ; 4,8 ; 4,801',
            '4,08 ; 4,18 ; 4,1 ; 4,8 ; 4,801',
            '4,08 ; 4,1 ; 4,18 ; 4,801 ; 4,8',
          ],
          correctAnswer: '4,08 ; 4,1 ; 4,18 ; 4,8 ; 4,801',
          explanation: 'Viết cùng 3 chữ số thập phân: 4,080 < 4,100 < 4,180 < 4,800 < 4,801.',
          hint: 'Viết thêm chữ số 0 ở cuối để cả 5 số đều có 3 chữ số phần thập phân rồi so sánh lần lượt từ hàng phần mười.',
          difficulty: 2,
        },
        {
          id: 'hw-b14-tt-3',
          station: 'tang-toc',
          text: '[Nhiệm vụ 3] Làm tròn đến hàng phần mười (`6,37; 12,84`) và đến hàng phần trăm (`3,146; 8,275`):',
          type: 'multiple-choice',
          options: ['6,4 ; 12,8 · và · 3,15 ; 8,28', '6,3 ; 12,8 · và · 3,15 ; 8,28', '6,4 ; 12,9 · và · 3,15 ; 8,27', '6,4 ; 12,8 · và · 3,14 ; 8,28'],
          correctAnswer: '6,4 ; 12,8 · và · 3,15 ; 8,28',
          explanation: '6,37 → 6,4; 12,84 → 12,8; 3,146 → 3,15; 8,275 → 8,28 (vì 5 ≥ 5).',
          hint: 'Gạch chân hàng cần làm tròn, đối chiếu chữ số ngay bên phải với mốc 5.',
          difficulty: 2,
        },
        {
          id: 'hw-b14-tt-4',
          station: 'tang-toc',
          text: '[Nhiệm vụ 4] Viết số đo dưới dạng số thập phân: `4 m 8 cm = ? m`; `5 kg 256 g = ? kg`; `518 ml = ? l`; `4 cm² 6 mm² = ? cm²`:',
          type: 'multiple-choice',
          options: [
            '4,08 m ; 5,256 kg ; 0,518 l ; 4,06 cm²',
            '4,8 m ; 5,256 kg ; 0,518 l ; 4,6 cm²',
            '4,08 m ; 5,256 kg ; 0,518 l ; 4,6 cm²',
            '4,08 m ; 52,56 kg ; 0,518 l ; 4,06 cm²',
          ],
          correctAnswer: '4,08 m ; 5,256 kg ; 0,518 l ; 4,06 cm²',
          explanation: '1 m = 100 cm nên 4 m 8 cm = 4,08 m; 1 cm² = 100 mm² nên 4 cm² 6 mm² = 4,06 cm².',
          hint: 'Cẩn thận hai đơn vị hơn kém 100 lần (m–cm và cm²–mm²): số đo có 1 chữ số nhỏ như 8 cm hay 6 mm² cần chữ số 0 giữ chỗ!',
          difficulty: 2,
        },
      ],
      'but-pha': [
        {
          id: 'hw-b14-bp-1',
          station: 'but-pha',
          text: '[Nhiệm vụ 1] Từ các chữ số `5; 1; 7; 0` và dấu phẩy (mỗi chữ số chỉ dùng một lần), lập được tất cả bao nhiêu số thập phân bé hơn 1?',
          type: 'multiple-choice',
          options: [
            '6 số: 0,157 ; 0,175 ; 0,517 ; 0,571 ; 0,715 ; 0,751',
            '4 số: 0,157 ; 0,175 ; 0,517 ; 0,751',
            '3 số: 0,157 ; 0,517 ; 0,715',
            '8 số',
          ],
          correctAnswer: '6 số: 0,157 ; 0,175 ; 0,517 ; 0,571 ; 0,715 ; 0,751',
          explanation: 'Số bé hơn 1 có phần nguyên bằng 0; hoán vị 3 chữ số 1, 5, 7 ở phần thập phân được 6 số.',
          hint: 'Số thập phân bé hơn 1 phải có phần nguyên bằng 0; hãy cố định chữ số phần mười là 1, 5 hoặc 7 rồi đổi chỗ 2 chữ số còn lại.',
          difficulty: 3,
        },
        {
          id: 'hw-b14-bp-2',
          station: 'but-pha',
          text: '[Nhiệm vụ 2] Không thực hiện phép tính, điền dấu lần lượt cho `6,305 ... 6,35`; `8,090 ... 8,09`; `12,099 ... 12,1`:',
          type: 'multiple-choice',
          options: ['< ; = ; <', '> ; = ; >', '< ; > ; <', '< ; = ; >'],
          correctAnswer: '< ; = ; <',
          explanation: '6,305 < 6,350 (phần trăm 0 < 5); 8,090 = 8,09; 12,099 < 12,100 (phần mười 0 < 1).',
          hint: 'So sánh lần lượt từng hàng từ trái sang phải (chú ý 12,099 và 12,1 xét ngay ở hàng phần mười!).',
          difficulty: 3,
        },
        {
          id: 'hw-b14-bp-3',
          station: 'but-pha',
          text: '[Nhiệm vụ 3] Một bạn làm tròn số `9,996`: đến hàng phần mười được `10,0`; đến hàng phần trăm được `9,99`. Nhận xét nào đúng?',
          type: 'multiple-choice',
          options: [
            '10,0 đúng; 9,99 sai (kết quả đúng khi làm tròn đến hàng phần trăm là 10,00)',
            'Cả hai kết quả đều đúng',
            '10,0 sai; 9,99 đúng',
            'Cả hai kết quả đều sai',
          ],
          correctAnswer: '10,0 đúng; 9,99 sai (kết quả đúng khi làm tròn đến hàng phần trăm là 10,00)',
          explanation: 'Khi làm tròn 9,996 đến hàng phần trăm, chữ số hàng phần nghìn là 6 ≥ 5 nên phải tăng hàng phần trăm thêm 1 → 10,00.',
          hint: 'Xét chữ số hàng phần nghìn (6) so với 5; khi cộng thêm 1 vào 9,99 có nhớ liên tiếp sang các hàng trước.',
          difficulty: 3,
        },
        {
          id: 'hw-b14-bp-4',
          station: 'but-pha',
          text: '[Nhiệm vụ 4] Ba chai mật ong cân nặng: Chai A `1,256 kg`, Chai B `1,3 kg`, Chai C `1,275 kg`. Chai nào nặng nhất và làm tròn mỗi chai đến hàng phần trăm được:',
          type: 'multiple-choice',
          options: [
            'Chai B lớn nhất · A: 1,26 kg; B: 1,30 kg; C: 1,28 kg',
            'Chai C lớn nhất · A: 1,26 kg; B: 1,30 kg; C: 1,28 kg',
            'Chai B lớn nhất · A: 1,25 kg; B: 1,30 kg; C: 1,27 kg',
            'Chai A lớn nhất · A: 1,26 kg; B: 1,30 kg; C: 1,28 kg',
          ],
          correctAnswer: 'Chai B lớn nhất · A: 1,26 kg; B: 1,30 kg; C: 1,28 kg',
          explanation: 'Viết cùng 3 chữ số thập phân: 1,300 > 1,275 > 1,256 nên chai B nặng nhất. Làm tròn đến hàng phần trăm: A → 1,26; B → 1,30; C → 1,28.',
          hint: 'Viết 1,3 = 1,300 để so sánh trước, rồi nhìn chữ số hàng phần nghìn của từng chai để làm tròn đến hàng phần trăm.',
          difficulty: 3,
        },
      ],
    },
    homeworkEssays: [
      {
        id: 'hw-b14-e1',
        prompt:
          '[Nhiệm vụ 2 & 3 — Trạm Bứt phá] Giải thích vì sao 4,5 = 4,50 nhưng 4,5 không bằng 4,05. Sau đó giải thích vì sao khi làm tròn số 9,996 đến hàng phần trăm kết quả 9,99 là sai và kết quả đúng là bao nhiêu.',
        maxScore: 5,
        suggestedAnswer:
          '4,5 = 4,50 vì thêm chữ số 0 ở tận cùng bên phải phần thập phân không làm thay đổi giá trị; 4,5 khác 4,05 vì chữ số 5 đứng ở hai hàng khác nhau (hàng phần mười và hàng phần trăm). Làm tròn 9,996 đến hàng phần trăm: chữ số hàng phần nghìn là 6 ≥ 5 nên tăng hàng phần trăm thêm 1 và nhớ liên tiếp → kết quả đúng là 10,00.',
      },
      {
        id: 'hw-b14-e2',
        prompt:
          '[Nhiệm vụ 4 — Vận dụng thực tế] Một cửa hàng có ba chai mật ong: Chai A nặng 1,256 kg; Chai B nặng 1,3 kg; Chai C nặng 1,275 kg. Hãy nêu chai nào có khối lượng lớn nhất, làm tròn khối lượng mỗi chai đến hàng phần trăm và viết một câu giải thích cách em so sánh.',
        maxScore: 5,
        suggestedAnswer:
          'Chai B (1,3 kg) nặng nhất. Làm tròn đến hàng phần trăm: Chai A → 1,26 kg; Chai B → 1,30 kg; Chai C → 1,28 kg. Giải thích: Ba số cùng phần nguyên là 1, so sánh hàng phần mười có 3 > 2 nên 1,3 kg lớn nhất.',
      },
    ],
  },

  // =========================================================================
  // BÀI 21: SO SÁNH CÁC SỐ THẬP PHÂN (Chuẩn hóa 3 mức mỗi trạm để chạy đồng nhất)
  // =========================================================================
  'bai-21-so-sanh-so-thap-phan': {
    stations: {
      'khoi-hanh': {
        leveledQuestions: [
          {
            id: 'b21-kh-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK',
            prompt:
              'Quan sát chiều dài 3 cây cầu: Cầu Long Biên (2,29 km), Cầu An Đông (3,5 km), Cầu Cần Thơ (2,75 km). Nêu phần nguyên của mỗi số và cho biết cây cầu nào dài nhất.',
            hint: 'Dùng bảng tách hàng để so sánh phần nguyên của 2,29; 3,5 và 2,75.',
            expectedAnswer: 'Phần nguyên lần lượt là 2; 3; 2. Vì 3 > 2 nên Cầu An Đông (3,5 km) dài nhất.',
            peerSupportTip: 'HSG nhắc bạn luôn nhìn phần nguyên trước, không đếm số chữ số.',
          },
          {
            id: 'b21-kh-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Điền dấu `>`, `<`, `=` và giải thích ngắn gọn: `4,8 ... 3,95` và `6,4 ... 6,40`.',
            hint: 'Cặp 1 khác phần nguyên; cặp 2 có thêm chữ số 0 tận cùng bên phải phần thập phân.',
            expectedAnswer: '4,8 > 3,95 (vì phần nguyên 4 > 3); 6,4 = 6,40 (thêm 0 bên phải phần thập phân không đổi giá trị).',
            peerSupportTip: 'HSG hỏi bạn: 4,8 ít chữ số hơn 3,95 nhưng vì sao vẫn lớn hơn?',
          },
          {
            id: 'b21-kh-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Một bạn nói: "2,29 > 3,5 vì 2,29 có nhiều chữ số hơn và 29 > 5". Nhóm em hãy phân tích chỗ sai của bạn.',
            hint: 'So sánh số thập phân có được đếm số chữ số như số tự nhiên không?',
            expectedAnswer: 'Bạn sai vì so sánh số thập phân phải xét phần nguyên trước (2 < 3 nên 2,29 < 3,5).',
            peerSupportTip: 'HSG gợi ý đổi 2,29 km = 2 290 m và 3,5 km = 3 500 m để thuyết phục bạn.',
          },
        ],
      },
      'tang-toc': {
        leveledQuestions: [
          {
            id: 'b21-tt-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK',
            prompt: 'Sắp xếp chiều dài 3 cây cầu (`2,29 km`; `3,5 km`; `2,75 km`) theo thứ tự từ dài nhất đến ngắn nhất và giải thích cách so sánh 2,29 với 2,75.',
            hint: '2,29 và 2,75 có cùng phần nguyên là 2 nên xét sang hàng phần mười (2 và 7).',
            expectedAnswer: '3,5 km > 2,75 km > 2,29 km (vì cùng phần nguyên 2, ở hàng phần mười 7 > 2 nên 2,75 > 2,29).',
            peerSupportTip: 'HSG cho bạn thực hành bấm sắp xếp trực tiếp trên học cụ trạm Tăng tốc.',
          },
          {
            id: 'b21-tt-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Sắp xếp các số `7,38`; `7,8`; `7,309`; `7,39` theo thứ tự từ bé đến lớn.',
            hint: 'Viết thêm chữ số 0 bên phải để cả 4 số đều có 3 chữ số thập phân: 7,380; 7,800; 7,309; 7,390.',
            expectedAnswer: '7,309 < 7,38 < 7,39 < 7,8.',
            peerSupportTip: 'HSG nhắc bạn so sánh từng hàng từ trái sang phải (phần mười → phần trăm → phần nghìn).',
          },
          {
            id: 'b21-tt-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Tìm tất cả các chữ số x thích hợp sao cho `5,6x8 > 5,679`.',
            hint: 'Phần nguyên và hàng phần mười đều bằng nhau (5,6); nếu x = 7 thì 5,678 < 5,679.',
            expectedAnswer: 'x = 8 hoặc x = 9.',
            peerSupportTip: 'HSG thử cùng bạn trường hợp x = 7 để thấy vì sao phải loại x = 7.',
          },
        ],
      },
      'but-pha': {
        leveledQuestions: [
          {
            id: 'b21-bp-lv1',
            level: 1,
            label: 'Câu 1 — Bài tập SGK & Kiểm chứng',
            prompt: 'Đặt 3 số `2,29`; `2,75`; `3,5` lên trục số và kiểm chứng bằng cách đổi cả ba độ dài cây cầu ra mét (m).',
            hint: '1 km = 1 000 m; số nào nằm xa hơn về phía bên phải trục số thì lớn hơn.',
            expectedAnswer: '2,29 km = 2 290 m; 2,75 km = 2 750 m; 3,5 km = 3 500 m. Trên trục số: 2,29 ở bên trái nhất, 3,5 ở bên phải nhất.',
            peerSupportTip: 'HSG hướng dẫn bạn đặt điểm trên trục số tương tác.',
          },
          {
            id: 'b21-bp-lv2',
            level: 2,
            label: 'Câu 2 — Mở rộng mức 1',
            prompt: 'Trong giải chạy 60 m, Hùng hết 9,42 giây, Minh hết 9,38 giây, Khoa hết 9,4 giây. Bạn nào chạy nhanh nhất? Giải thích.',
            hint: 'Cùng quãng đường, người chạy nhanh nhất là người hết ít thời gian nhất!',
            expectedAnswer: 'Minh chạy nhanh nhất vì 9,38 < 9,40 < 9,42.',
            peerSupportTip: 'HSG nhắc cả nhóm tránh nhầm "số lớn hơn là nhanh hơn".',
          },
          {
            id: 'b21-bp-lv3',
            level: 3,
            label: 'Câu 3 — Mở rộng mức 2',
            prompt: 'Có bao nhiêu số thập phân có hai chữ số ở phần thập phân lớn hơn `2,5` và bé hơn `2,6`? Hãy liệt kê đầy đủ.',
            hint: 'Viết 2,5 = 2,50 và 2,6 = 2,60.',
            expectedAnswer: 'Có 9 số: 2,51; 2,52; 2,53; 2,54; 2,55; 2,56; 2,57; 2,58; 2,59.',
            peerSupportTip: 'HSG đặt câu hỏi nâng cao: nếu không giới hạn 2 chữ số thập phân thì có bao nhiêu số ở giữa 2,5 và 2,6?',
          },
        ],
      },
    },
  },
};

/**
 * Helper gắn dữ liệu phân hóa 3 mức/trạm + ảnh SGK + phiếu BTVN Biện pháp 5 vào bài học mẫu.
 */
export function applyBtEnrichment<
  T extends {
    id: string;
    stationTasks: Record<
      StationTier,
      {
        sgkImageUrl?: string;
        sgkImageCaption?: string;
        teacherGuidance?: string;
        leveledQuestions?: StationLevelQuestion[];
      }
    >;
    homeworkStations?: Record<StationTier, Question[]>;
    homeworkEssays?: HomeworkEssaySpec[];
  },
>(lesson: T): T {
  const enrich = BT_LESSON_ENRICHMENTS[lesson.id];
  if (!enrich) return lesson;
  return {
    ...lesson,
    stationTasks: {
      'khoi-hanh': {
        ...lesson.stationTasks['khoi-hanh'],
        ...enrich.stations['khoi-hanh'],
        teacherGuidance: enrich.stations['khoi-hanh'].teacherGuidance ?? lesson.stationTasks['khoi-hanh'].teacherGuidance,
      },
      'tang-toc': {
        ...lesson.stationTasks['tang-toc'],
        ...enrich.stations['tang-toc'],
        teacherGuidance: enrich.stations['tang-toc'].teacherGuidance ?? lesson.stationTasks['tang-toc'].teacherGuidance,
      },
      'but-pha': {
        ...lesson.stationTasks['but-pha'],
        ...enrich.stations['but-pha'],
        teacherGuidance: enrich.stations['but-pha'].teacherGuidance ?? lesson.stationTasks['but-pha'].teacherGuidance,
      },
    },
    homeworkStations: enrich.homeworkStations ?? lesson.homeworkStations,
    homeworkEssays: enrich.homeworkEssays ?? lesson.homeworkEssays,
  };
}
