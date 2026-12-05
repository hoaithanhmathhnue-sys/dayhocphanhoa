import type { DifferentiatedLesson, Student } from '../types/education';
import { applyBtEnrichment } from './btUploadedData';

/**
 * Kịch bản mẫu trọng tâm trích xuất chính xác 100% từ văn bản Biện pháp 3.docx:
 * Bài 21: “So sánh các số thập phân” — Toán 5, bộ Kết nối tri thức với cuộc sống
 */
export const LESSON_21_DECIMAL_COMPARE: DifferentiatedLesson = {
  id: 'bai-21-so-sanh-so-thap-phan',
  lessonCode: 'Bài 21',
  title: 'So sánh các số thập phân',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 4: Số thập phân',
  objectives: [
    'Nắm được quy tắc so sánh hai số thập phân (so sánh phần nguyên trước, sau đó so sánh từng hàng phần thập phân từ trái sang phải).',
    'Biết so sánh và sắp xếp các số thập phân theo thứ tự từ bé đến lớn hoặc từ lớn đến bé.',
    'Vận dụng giải quyết tình huống thực tiễn (so sánh chiều dài các cây cầu nổi tiếng Việt Nam) và phát triển năng lực lập luận toán học.',
  ],
  centralQuestion:
    'Cầu Long Biên dài 2,29 km; Cầu An Đông dài 3,5 km; Cầu Cần Thơ dài 2,75 km. Cây cầu nào dài nhất?',
  contextStory:
    'Đất nước Việt Nam có nhiều cây cầu đẹp gắn liền với lịch sử và sự phát triển của các vùng miền. Quan sát thông tin chiều dài của ba cây cầu dưới đây, theo các em: Nếu muốn biết cây cầu nào dài nhất, chúng ta cần làm gì?',
  situationItems: [
    {
      id: 'cau-long-bien',
      title: 'Cầu Long Biên',
      location: 'Thủ đô Hà Nội',
      valueLabel: '2,29 km',
      numericValue: 2.29,
      unit: 'km',
      imageUrl: '/images/cau-long-bien.png',
      accentColor: 'amber',
    },
    {
      id: 'cau-an-dong',
      title: 'Cầu An Đông',
      location: 'Tỉnh Ninh Thuận',
      valueLabel: '3,5 km',
      numericValue: 3.5,
      unit: 'km',
      imageUrl: '/images/cau-an-dong.png',
      accentColor: 'sky',
    },
    {
      id: 'cau-can-tho',
      title: 'Cầu Cần Thơ',
      location: 'Vùng Tây Nam Bộ',
      valueLabel: '2,75 km',
      numericValue: 2.75,
      unit: 'km',
      imageUrl: '/images/cau-can-tho.png',
      accentColor: 'indigo',
    },
  ],
  stationTasks: {
    'khoi-hanh': {
      station: 'khoi-hanh',
      stationName: 'Trạm Khởi hành',
      subtitle: 'Khám phá trực quan qua bảng tách phần nguyên & phần thập phân',
      corePrompt:
        'Em hãy quan sát chiều dài 3 cây cầu (2,29 km; 3,5 km; 2,75 km), điền phần nguyên của từng số vào bảng trực quan và cho biết cây cầu nào dài nhất.',
      progressiveHints: [
        'Gợi ý bước 1: Em hãy nhìn chữ số đứng trước dấu phẩy của ba số 2,29; 3,5 và 2,75. Phần nguyên của mỗi số là bao nhiêu?',
        'Gợi ý bước 2: Khi phần nguyên của hai số thập phân khác nhau (số 3 và số 2), em có thể dựa ngay vào phần nguyên để so sánh độ lớn không?',
        'Gợi ý bước 3: Tiếp theo, với hai số có cùng phần nguyên là 2 (2,29 và 2,75), em hãy nhìn chữ số đầu tiên sau dấu phẩy (hàng phần mười) để xem cầu nào dài hơn nhé!',
      ],
      expectedProduct:
        'Xác định đúng phần nguyên của 3 số và nêu được cây cầu dài nhất nhờ so sánh phần nguyên.',
      teacherGuidance:
        'Dùng bảng tách hàng trực quan trên màn hình để dẫn dắt từng bước; tuyệt đối không nói ngay đáp án Cầu An Đông.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng tốc',
      subtitle: 'Tự đề xuất cách so sánh & sắp xếp thứ tự ba cây cầu',
      corePrompt:
        'Nhóm hãy tự thảo luận đề xuất cách so sánh ba số 2,29; 3,5; 2,75 để tìm cây cầu dài nhất, sau đó sắp xếp cả 3 cây cầu theo thứ tự từ dài nhất đến ngắn nhất và giải thích vì sao.',
      progressiveHints: [
        'Gợi ý 1: Sau khi tìm được số có phần nguyên lớn nhất, hai số còn lại đều có phần nguyên bằng 2. Nhóm sẽ so sánh tiếp chữ số ở hàng nào?',
        'Gợi ý 2: Hãy viết rõ lời giải thích từng bước để chuẩn bị bảo vệ cách làm trước lớp nhé!',
      ],
      expectedProduct:
        'Giải thích rõ: 3,5 > 2,75 > 2,29 (so sánh phần nguyên trước, cùng phần nguyên thì so sánh hàng phần mười 7 > 2).',
      teacherGuidance:
        'Khuyến khích học sinh tự trình bày lập luận bằng lời và phản biện lẫn nhau trong nhóm.',
      interactiveWidget: 'symbol-compare',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt phá',
      subtitle: 'Kiểm chứng bằng nhiều cách khác nhau & Biểu diễn trên trục số',
      corePrompt:
        'Ngoài cách so sánh phần nguyên, nhóm hãy tìm thêm ít nhất 1 cách khác để kiểm chứng kết quả (ví dụ: đổi đơn vị đo hoặc đặt vị trí 3 số 2,29; 2,75; 3,5 lên trục số tương tác và giải thích vị trí của chúng).',
      progressiveHints: [
        'Gợi ý mở rộng 1: 1 km bằng bao nhiêu mét? Nếu đổi 2,29 km; 3,5 km và 2,75 km ra đơn vị mét (m) thì bài toán trở thành so sánh loại số quen thuộc nào?',
        'Gợi ý mở rộng 2: Trên tia số nằm ngang từ 2 đến 4, số nằm bên phải so với số nằm bên trái có quan hệ lớn hơn hay bé hơn?',
      ],
      expectedProduct:
        'Đưa ra được 2–3 phương án kiểm chứng (so sánh hàng số thập phân, đổi sang mét: 3500 m > 2750 m > 2290 m, biểu diễn đúng vị trí trên trục số).',
      teacherGuidance:
        'Mời nhóm đăng các cách giải khác nhau lên Bức tường đa cách giải để dẫn dắt Bước 4 cho cả lớp.',
      interactiveWidget: 'number-line',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'So sánh phần nguyên trước',
      content:
        'Trong hai số thập phân có phần nguyên khác nhau, số thập phân nào có phần nguyên lớn hơn thì số đó lớn hơn.',
      example: '3,5 > 2,75 (vì phần nguyên 3 > 2)',
    },
    {
      stepNumber: 2,
      title: 'Phần nguyên bằng nhau → So sánh lần lượt từng hàng phần thập phân',
      content:
        'Nếu phần nguyên của hai số thập phân bằng nhau, ta so sánh chữ số ở hàng phần mười; nếu bằng nhau tiếp tục so sánh hàng phần trăm, hàng phần nghìn... từ trái sang phải.',
      example: '2,75 > 2,29 (phần nguyên cùng bằng 2; ở hàng phần mười có 7 > 2)',
    },
    {
      stepNumber: 3,
      title: 'Hai số thập phân bằng nhau',
      content:
        'Nếu phần nguyên và các chữ số ở từng hàng của phần thập phân đều bằng nhau thì hai số thập phân đó bằng nhau (viết thêm chữ số 0 vào bên phải phần thập phân không làm thay đổi giá trị).',
      example: '3,5 = 3,50 = 3,500',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b21-1',
      authorName: 'Đại diện trạm Khởi hành & Tăng tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 1: So sánh phần nguyên rồi đến hàng phần mười',
      content:
        'Ta thấy 3,5 có phần nguyên là 3; còn 2,29 và 2,75 có phần nguyên là 2. Vì 3 > 2 nên 3,5 lớn nhất (Cầu An Đông dài nhất). So sánh tiếp 2,75 và 2,29 có hàng phần mười 7 > 2 nên 2,75 > 2,29.',
      stars: 6,
      isMisconception: false,
      teacherComment: 'Nhanh gọn, đi thẳng vào quy tắc trọng tâm của bài học!',
      createdAt: 'Hoạt động khám phá',
    },
    {
      id: 'post-b21-2',
      authorName: 'Nhóm 1 — Trạm Bứt phá',
      station: 'but-pha',
      methodTitle: 'Cách 2: Chuyển đổi đơn vị từ ki-lô-mét (km) sang mét (m)',
      content:
        'Đổi: 2,29 km = 2290 m; 3,5 km = 3500 m; 2,75 km = 2750 m. Vì 3500 m > 2750 m > 2290 m nên Cầu An Đông (3,5 km) dài nhất, tiếp đến là Cầu Cần Thơ (2,75 km) và Cầu Long Biên (2,29 km).',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Liên hệ rất tốt với kiến thức đổi đơn vị đo độ dài và so sánh số tự nhiên!',
      createdAt: 'Hoạt động khám phá',
    },
    {
      id: 'post-b21-3',
      authorName: 'Nhóm 2 — Trạm Bứt phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Biểu diễn vị trí ba số trên trục số',
      content:
        'Trên tia số từ 2 km đến 4 km: điểm 2,29 và 2,75 nằm trong khoảng từ 2 đến 3; còn điểm 3,5 nằm ở chính giữa 3 và 4 (xa nhất về phía bên phải) nên 3,5 là số lớn nhất.',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Cách biểu diễn trực quan tuyệt vời giúp nhìn thấy ngay độ lớn của các số!',
      createdAt: 'Hoạt động khám phá',
    },
    {
      id: 'post-b21-misconception',
      authorName: 'Tình huống gợi mở thảo luận',
      station: 'khoi-hanh',
      methodTitle: '🤔 Thử tài phát hiện nhầm lẫn: 2,29 có lớn hơn 3,5 không?',
      content:
        'Có một bạn nhỏ suy nghĩ rằng: "Số 2,29 có tận 3 chữ số (và 29 > 5), còn số 3,5 chỉ có 2 chữ số nên 2,29 > 3,5". Theo các em, bạn ấy đã nhầm ở điểm nào?',
      stars: 5,
      isMisconception: true,
      teacherComment: 'Câu hỏi vàng giúp cả lớp khắc sâu: Không đếm số lượng chữ số như số tự nhiên!',
      createdAt: 'Câu hỏi thảo luận GV',
    },
  ],
  practiceQuestions: [
    {
      id: 'b21-kh-1',
      station: 'khoi-hanh',
      text: 'Điền dấu thích hợp vào chỗ chấm: 4,8 ... 3,95',
      type: 'multiple-choice',
      options: ['4,8 > 3,95', '4,8 < 3,95', '4,8 = 3,95', 'Không so sánh được'],
      correctAnswer: '4,8 > 3,95',
      explanation:
        'Hai số thập phân có phần nguyên khác nhau: phần nguyên của 4,8 là 4; phần nguyên của 3,95 là 3. Vì 4 > 3 nên 4,8 > 3,95 (không phụ thuộc số chữ số ở phần thập phân).',
      hint: 'Em hãy so sánh phần nguyên đứng trước dấu phẩy (4 và 3) trước nhé!',
      difficulty: 1,
    },
    {
      id: 'b21-kh-2',
      station: 'khoi-hanh',
      text: 'Trong các số thập phân: 1,85; 5,2; 3,14 — số nào lớn nhất?',
      type: 'multiple-choice',
      options: ['1,85', '5,2', '3,14', 'Ba số bằng nhau'],
      correctAnswer: '5,2',
      explanation:
        'So sánh phần nguyên của ba số: 1, 5 và 3. Vì 5 lớn nhất nên 5,2 là số thập phân lớn nhất.',
      hint: 'Nhìn vào phần nguyên của mỗi số: 1; 5; 3.',
      difficulty: 1,
    },
    {
      id: 'b21-kh-3',
      station: 'khoi-hanh',
      text: 'Hai số thập phân 6,4 và 6,40 có quan hệ như thế nào?',
      type: 'multiple-choice',
      options: ['6,4 < 6,40', '6,4 > 6,40', '6,4 = 6,40', '6,40 lớn gấp 10 lần 6,4'],
      correctAnswer: '6,4 = 6,40',
      explanation:
        'Khi viết thêm chữ số 0 vào bên phải phần thập phân của một số thập phân thì được một số thập phân bằng nó: 6,4 = 6,40.',
      hint: 'Phần nguyên đều là 6, hàng phần mười đều là 4, hàng phần trăm của 6,4 cũng chính là 0.',
      difficulty: 1,
    },
    {
      id: 'b21-tt-1',
      station: 'tang-toc',
      text: 'So sánh hai số thập phân có cùng phần nguyên: 2,29 và 2,75',
      type: 'multiple-choice',
      options: ['2,29 > 2,75', '2,29 < 2,75', '2,29 = 2,75', 'Chưa đủ dữ kiện'],
      correctAnswer: '2,29 < 2,75',
      explanation:
        'Hai số có cùng phần nguyên là 2. Ta so sánh chữ số ở hàng phần mười: 2 < 7 nên 2,29 < 2,75.',
      hint: 'Phần nguyên cùng bằng 2 rồi, em hãy so sánh chữ số ngay sau dấu phẩy (hàng phần mười).',
      difficulty: 2,
    },
    {
      id: 'b21-tt-2',
      station: 'tang-toc',
      text: 'Sắp xếp các số thập phân 7,38; 7,8; 7,309; 7,39 theo thứ tự từ bé đến lớn:',
      type: 'multiple-choice',
      options: [
        '7,309 ; 7,38 ; 7,39 ; 7,8',
        '7,8 ; 7,38 ; 7,39 ; 7,309',
        '7,38 ; 7,39 ; 7,309 ; 7,8',
        '7,309 ; 7,39 ; 7,38 ; 7,8',
      ],
      correctAnswer: '7,309 ; 7,38 ; 7,39 ; 7,8',
      explanation:
        'Cả 4 số có cùng phần nguyên là 7. Xét hàng phần mười: 7,8 có chữ số 8 lớn nhất. Ba số còn lại cùng hàng phần mười là 3 → xét hàng phần trăm: 0 < 8 < 9 nên 7,309 < 7,38 < 7,39 < 7,8.',
      hint: 'Cả 4 số đều có phần nguyên là 7. Hãy viết 7,8 thành 7,800 để dễ nhìn từng hàng từ trái sang phải nhé!',
      difficulty: 2,
    },
    {
      id: 'b21-tt-3',
      station: 'tang-toc',
      text: 'Chữ số x thích hợp để 5,6x8 > 5,679 là:',
      type: 'multiple-choice',
      options: ['x = 6', 'x = 7', 'x = 8 hoặc x = 9', 'x = 5'],
      correctAnswer: 'x = 8 hoặc x = 9',
      explanation:
        'Phần nguyên đều là 5, hàng phần mười đều là 6. Ở hàng phần nghìn có 8 < 9 nên nếu x = 7 thì 5,678 < 5,679. Vậy hàng phần trăm x phải lớn hơn 7, tức là x = 8 hoặc x = 9.',
      hint: 'Hãy thử kiểm tra cẩn thận trường hợp x = 7 xem 5,678 có lớn hơn 5,679 không nhé!',
      difficulty: 2,
    },
    {
      id: 'b21-bp-1',
      station: 'but-pha',
      text: 'Tìm một độ dài cây cầu (viết dưới dạng số thập phân gọn nhất) nằm giữa Cầu Long Biên (2,29 km) và Cầu Cần Thơ (2,75 km), đồng thời lớn hơn 2,7 km:',
      type: 'multiple-choice',
      options: ['2,295 km', '2,68 km', '2,72 km', '2,755 km'],
      correctAnswer: '2,72 km',
      explanation:
        'Số cần tìm phải vừa lớn hơn 2,7 (tức 2,70) vừa bé hơn 2,75. Trong 4 phương án, chỉ có 2,72 thỏa mãn 2,70 < 2,72 < 2,75.',
      hint: 'Viết 2,7 thành 2,70 để tìm số nằm giữa 2,70 và 2,75 nhé!',
      difficulty: 3,
    },
    {
      id: 'b21-bp-2',
      station: 'but-pha',
      text: 'Trong giải chạy 60 m lớp 5A: Hùng chạy hết 9,42 giây; Minh hết 9,38 giây; Khoa hết 9,4 giây. Bạn nào chạy nhanh nhất (về đích đầu tiên)?',
      type: 'multiple-choice',
      options: ['Bạn Hùng (9,42 giây)', 'Bạn Minh (9,38 giây)', 'Bạn Khoa (9,4 giây)', 'Hùng và Khoa bằng nhau'],
      correctAnswer: 'Bạn Minh (9,38 giây)',
      explanation:
        'Cẩn thận bẫy thực tế! Trong thi chạy cùng quãng đường, ai hết ít thời gian hơn thì người đó chạy nhanh hơn. Ta có 9,38 < 9,40 < 9,42 nên bạn Minh (9,38 giây) về đích đầu tiên!',
      hint: 'Trong cuộc thi chạy, người về nhất là người có số giây lớn nhất hay bé nhất nhỉ?',
      difficulty: 3,
    },
    {
      id: 'b21-bp-3',
      station: 'but-pha',
      text: 'Có bao nhiêu số thập phân có hai chữ số ở phần thập phân mà lớn hơn 2,5 và bé hơn 2,6?',
      type: 'multiple-choice',
      options: ['Không có số nào', '8 số', '9 số', '10 số'],
      correctAnswer: '9 số',
      explanation:
        'Viết 2,5 = 2,50 và 2,6 = 2,60. Các số có hai chữ số ở phần thập phân nằm giữa 2,50 và 2,60 là: 2,51; 2,52; 2,53; 2,54; 2,55; 2,56; 2,57; 2,58; 2,59 — có tất cả 9 số.',
      hint: 'Hãy đổi 2,5 thành 2,50 và 2,6 thành 2,60 rồi liệt kê thử nhé!',
      difficulty: 3,
    },
  ],
  passingScore: 75,
  isApprovedByTeacher: true,
};

export const LESSON_19_ROUNDING_DECIMALS: DifferentiatedLesson = {
  id: 'bai-19-lam-tron-so-thap-phan',
  lessonCode: 'Bài 19',
  title: 'Làm tròn số thập phân',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 4: Số thập phân',
  objectives: [
    'Làm tròn được một số thập phân đến số tự nhiên gần nhất hoặc đến hàng phần mười, hàng phần trăm.',
    'Vận dụng làm tròn số thập phân để ước lượng nhanh kết quả trong các tình huống thực tế.',
  ],
  centralQuestion:
    'Ba quả bưởi cân nặng lần lượt 1,24 kg; 1,5 kg và 1,78 kg. Nếu làm tròn đến số tự nhiên gần nhất thì mỗi quả nặng khoảng mấy ki-lô-gam?',
  contextStory:
    'Trong buổi hội chợ nông sản của trường Tiểu học, các bạn học sinh lớp 5A giúp bác nông dân ghi phiếu cân nặng ước lượng của các quả bưởi da xanh để dễ tính nhẩm.',
  situationItems: [
    {
      id: 'buoi-1',
      title: 'Quả bưởi thứ nhất',
      location: 'Gian hàng Tổ 1',
      valueLabel: '1,24 kg',
      numericValue: 1.24,
      unit: 'kg',
      accentColor: 'teal',
    },
    {
      id: 'buoi-2',
      title: 'Quả bưởi thứ hai',
      location: 'Gian hàng Tổ 2',
      valueLabel: '1,5 kg',
      numericValue: 1.5,
      unit: 'kg',
      accentColor: 'amber',
    },
    {
      id: 'buoi-3',
      title: 'Quả bưởi thứ ba',
      location: 'Gian hàng Tổ 3',
      valueLabel: '1,78 kg',
      numericValue: 1.78,
      unit: 'kg',
      accentColor: 'indigo',
    },
  ],
  stationTasks: {
    'khoi-hanh': {
      station: 'khoi-hanh',
      stationName: 'Trạm Khởi hành',
      subtitle: 'Quan sát chữ số hàng phần mười để quyết định làm tròn lên hay giữ nguyên',
      corePrompt:
        'Em hãy tìm chữ số ở hàng phần mười của mỗi số 1,24; 1,5; 1,78 rồi làm tròn đến số tự nhiên gần nhất.',
      progressiveHints: [
        'Gợi ý 1: Khi làm tròn đến số tự nhiên gần nhất, ta nhìn vào chữ số ở hàng phần mười (ngay sau dấu phẩy).',
        'Gợi ý 2: Nếu chữ số hàng phần mười bé hơn 5 (0; 1; 2; 3; 4) thì giữ nguyên phần nguyên; nếu từ 5 trở lên (5; 6; 7; 8; 9) thì cộng thêm 1 vào phần nguyên.',
      ],
      expectedProduct: 'Làm tròn đúng: 1,24 → 1; 1,5 → 2; 1,78 → 2.',
      teacherGuidance: 'Tô màu chữ số hàng phần mười để học sinh không nhìn nhầm sang hàng phần trăm.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng tốc',
      subtitle: 'Làm tròn đến số tự nhiên gần nhất và đến hàng phần mười',
      corePrompt:
        'Nhóm hãy làm tròn hai số 1,24 và 1,78 vừa đến số tự nhiên gần nhất, vừa đến hàng phần mười, rồi nêu quy tắc chung.',
      progressiveHints: [
        'Gợi ý: Muốn làm tròn đến hàng nào thì ta đối chiếu chữ số ngay bên phải hàng đó với số 5.',
      ],
      expectedProduct: 'Làm tròn đến hàng phần mười: 1,24 → 1,2; 1,78 → 1,8.',
      teacherGuidance: 'Yêu cầu học sinh đối chiếu sự khác nhau giữa làm tròn đến hàng đơn vị và hàng phần mười.',
      interactiveWidget: 'general',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt phá',
      subtitle: 'Truy tìm khoảng giá trị ban đầu từ số đã làm tròn',
      corePrompt:
        'Một quả dưa hấu có cân nặng (viết đến hàng phần mười) sau khi làm tròn đến số tự nhiên gần nhất thì được 3 kg. Đố nhóm tìm được tất cả các cân nặng có thể của quả dưa hấu đó!',
      progressiveHints: [
        'Gợi ý 1: Có thể là số lớn hơn 2 nhưng làm tròn lên 3, hoặc số lớn hơn 3 nhưng làm tròn xuống 3 không?',
      ],
      expectedProduct: 'Tìm được dãy: 2,5; 2,6; 2,7; 2,8; 2,9; 3,0; 3,1; 3,2; 3,3; 3,4 (kg).',
      teacherGuidance: 'Khuyến khích học sinh biểu diễn đoạn từ 2,5 đến 3,4 trên tia số.',
      interactiveWidget: 'number-line',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'Làm tròn đến số tự nhiên gần nhất',
      content: 'So sánh chữ số hàng phần mười với 5: bé hơn 5 thì giữ nguyên phần nguyên; lớn hơn hoặc bằng 5 thì tăng phần nguyên thêm 1 đơn vị rồi bỏ phần thập phân.',
      example: '1,24 → 1 (vì 2 < 5); 1,78 → 2 (vì 7 ≥ 5)',
    },
    {
      stepNumber: 2,
      title: 'Làm tròn đến hàng phần mười (hoặc phần trăm)',
      content: 'So sánh chữ số ngay bên phải hàng cần làm tròn với 5 để quyết định giữ nguyên hay cộng thêm 1 vào chữ số ở hàng làm tròn.',
      example: '1,78 làm tròn đến hàng phần mười được 1,8 (vì 8 ≥ 5)',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b19-1',
      authorName: 'Đại diện trạm Tăng tốc',
      station: 'tang-toc',
      methodTitle: 'Mẹo nhớ nhanh "Mốc số 5"',
      content: 'Cứ xác định hàng cần giữ lại, khoanh tròn chữ số đứng ngay bên phải nó: dưới 5 giữ nguyên, từ 5 trở lên cộng 1!',
      stars: 5,
      createdAt: 'Hoạt động khám phá',
    },
  ],
  practiceQuestions: [
    {
      id: 'b19-1',
      station: 'khoi-hanh',
      text: 'Làm tròn số 4,3 đến số tự nhiên gần nhất ta được:',
      type: 'multiple-choice',
      options: ['4', '5', '4,5', '3'],
      correctAnswer: '4',
      explanation: 'Chữ số hàng phần mười là 3 < 5 nên ta giữ nguyên phần nguyên là 4.',
      hint: 'Chữ số hàng phần mười là 3, bé hơn 5.',
      difficulty: 1,
    },
    {
      id: 'b19-2',
      station: 'tang-toc',
      text: 'Làm tròn số 12,468 đến hàng phần mười ta được:',
      type: 'multiple-choice',
      options: ['12,4', '12,5', '12,47', '12'],
      correctAnswer: '12,5',
      explanation: 'Hàng cần làm tròn là hàng phần mười (chữ số 4). Chữ số ngay bên phải là hàng phần trăm bằng 6 ≥ 5 nên làm tròn lên thành 12,5.',
      hint: 'Nhìn chữ số hàng phần trăm đứng ngay sau chữ số 4.',
      difficulty: 2,
    },
    {
      id: 'b19-3',
      station: 'but-pha',
      text: 'Số thập phân bé nhất có một chữ số ở phần thập phân mà khi làm tròn đến số tự nhiên gần nhất được 8 là:',
      type: 'multiple-choice',
      options: ['8,1', '7,9', '7,5', '7,4'],
      correctAnswer: '7,5',
      explanation: 'Với một chữ số ở phần thập phân, các số làm tròn thành 8 gồm 7,5; 7,6; ...; 8,4. Số bé nhất trong đó là 7,5.',
      hint: '7,4 làm tròn thành 7 mất rồi, vậy bắt đầu từ số nào sẽ làm tròn lên 8?',
      difficulty: 3,
    },
  ],
  passingScore: 75,
  isApprovedByTeacher: true,
};

export const LESSON_22_ADDING_DECIMALS: DifferentiatedLesson = {
  id: 'bai-22-phep-cong-so-thap-phan',
  lessonCode: 'Bài 22',
  title: 'Phép cộng hai số thập phân',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 5: Các phép tính với số thập phân',
  objectives: [
    'Thực hiện được phép cộng hai số thập phân (đặt tính thẳng cột các hàng và dấu phẩy).',
    'Vận dụng giải các bài toán thực tế có liên quan đến phép cộng số thập phân.',
  ],
  centralQuestion:
    'Đoạn đường từ nhà Mai đến hiệu sách dài 1,35 km, từ hiệu sách đến trường dài 0,8 km. Hỏi quãng đường Mai đi từ nhà qua hiệu sách đến trường dài bao nhiêu ki-lô-mét?',
  contextStory:
    'Sáng thứ Hai, bạn Mai đạp xe từ nhà ghé qua hiệu sách mua vở mới rồi mới tới trường. Cả lớp hãy giúp Mai tính tổng quãng đường bạn ấy đã đi nhé!',
  situationItems: [
    {
      id: 'doan-1',
      title: 'Nhà Mai → Hiệu sách',
      location: 'Chặng thứ nhất',
      valueLabel: '1,35 km',
      numericValue: 1.35,
      unit: 'km',
      accentColor: 'teal',
    },
    {
      id: 'doan-2',
      title: 'Hiệu sách → Trường học',
      location: 'Chặng thứ hai',
      valueLabel: '0,8 km',
      numericValue: 0.8,
      unit: 'km',
      accentColor: 'amber',
    },
    {
      id: 'doan-tong',
      title: 'Tổng quãng đường cần tìm',
      location: '1,35 km + 0,8 km = ?',
      valueLabel: '? km',
      numericValue: 2.15,
      unit: 'km',
      accentColor: 'indigo',
    },
  ],
  stationTasks: {
    'khoi-hanh': {
      station: 'khoi-hanh',
      stationName: 'Trạm Khởi hành',
      subtitle: 'Đặt tính thẳng hàng dấu phẩy và thêm chữ số 0 cho đủ hàng',
      corePrompt:
        'Em hãy viết 0,8 thành số có hai chữ số ở phần thập phân (0,80), sau đó đặt tính thẳng cột với 1,35 để tìm kết quả.',
      progressiveHints: [
        'Gợi ý 1: Hai dấu phẩy của 1,35 và 0,80 phải đặt thẳng cột với nhau.',
        'Gợi ý 2: Cộng như cộng hai số tự nhiên từ phải sang trái rồi viết dấu phẩy ở tổng thẳng cột với các dấu phẩy trên.',
      ],
      expectedProduct: 'Đặt tính đúng và tính được 1,35 + 0,80 = 2,15 (km).',
      teacherGuidance: 'Lưu ý học sinh tránh lỗi đặt chữ số 8 thẳng cột với chữ số 5.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng tốc',
      subtitle: 'Khám phá quy tắc đặt tính cộng hai số thập phân bất kỳ',
      corePrompt:
        'Nhóm tự thực hiện phép cộng 1,35 + 0,8 và rút ra 3 bước đặt tính rồi tính hai số thập phân.',
      progressiveHints: [
        'Gợi ý: Tại sao chữ số 8 của 0,8 phải đặt dưới chữ số 3 của 1,35 mà không đặt dưới chữ số 5?',
      ],
      expectedProduct: 'Nêu đủ 3 bước quy tắc và giải thích đúng bản chất cộng các đơn vị cùng hàng.',
      teacherGuidance: 'Khuyến khích học sinh chỉ ra lỗi sai nếu đặt lệch dấu phẩy.',
      interactiveWidget: 'general',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt phá',
      subtitle: 'Tính bằng cách thuận tiện & Giải bài toán nhiều bước',
      corePrompt:
        'Kiểm tra lại kết quả bằng cách đổi sang đơn vị mét, đồng thời tính nhanh biểu thức: 1,35 + 2,4 + 2,65 + 1,6 bằng cách thuận tiện nhất!',
      progressiveHints: [
        'Gợi ý: Hãy ghép cặp hai số thập phân có phần thập phân cộng lại tròn 1 đơn vị!',
      ],
      expectedProduct: '(1,35 + 2,65) + (2,4 + 1,6) = 4 + 4 = 8.',
      teacherGuidance: 'Khai thác tính chất giao hoán và kết hợp của phép cộng số thập phân.',
      interactiveWidget: 'general',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'Đặt tính thẳng hàng',
      content: 'Viết số hạng này dưới số hạng kia sao cho các chữ số ở cùng một hàng và dấu phẩy đặt thẳng cột với nhau.',
      example: 'Chữ số 8 (hàng phần mười) đặt thẳng dưới chữ số 3 (hàng phần mười).',
    },
    {
      stepNumber: 2,
      title: 'Cộng như số tự nhiên & Đặt dấu phẩy thẳng cột',
      content: 'Cộng như cộng các số tự nhiên từ phải sang trái, sau đó viết dấu phẩy ở tổng thẳng cột với các dấu phẩy của các số hạng.',
      example: '1,35 + 0,8 = 2,15',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b22-mis',
      authorName: 'Tình huống bắt bệnh lỗi sai',
      station: 'khoi-hanh',
      methodTitle: '⚠️ Cẩn thận lỗi đặt lệch cột: 1,35 + 0,8 = 1,43 (!?)',
      content: 'Nếu đặt chữ số 8 thẳng dưới chữ số 5 (hàng phần trăm) sẽ ra 1,43 — sai vì cộng nhầm hàng phần mười với hàng phần trăm!',
      stars: 6,
      isMisconception: true,
      createdAt: 'Thảo luận cả lớp',
    },
  ],
  practiceQuestions: [
    {
      id: 'b22-1',
      station: 'khoi-hanh',
      text: 'Kết quả của phép tính 2,4 + 1,5 là:',
      type: 'multiple-choice',
      options: ['3,9', '3,09', '2,55', '4,9'],
      correctAnswer: '3,9',
      explanation: 'Đặt tính thẳng cột: 4 phần mười + 5 phần mười = 9 phần mười; 2 + 1 = 3. Kết quả là 3,9.',
      hint: 'Đặt dấu phẩy thẳng cột rồi cộng từng hàng.',
      difficulty: 1,
    },
    {
      id: 'b22-2',
      station: 'tang-toc',
      text: 'Tính tổng: 4,28 + 3,9 = ?',
      type: 'multiple-choice',
      options: ['4,67', '8,18', '7,18', '8,08'],
      correctAnswer: '8,18',
      explanation: 'Viết 3,9 = 3,90. Ta có 4,28 + 3,90 = 8,18 (nhớ 1 từ hàng phần mười sang phần nguyên).',
      hint: 'Viết 3,9 thành 3,90 để không đặt lệch cột nhé!',
      difficulty: 2,
    },
    {
      id: 'b22-3',
      station: 'but-pha',
      text: 'Tính bằng cách thuận tiện nhất: 3,27 + 4,5 + 6,73 + 5,5 = ?',
      type: 'multiple-choice',
      options: ['19', '20', '21', '19,5'],
      correctAnswer: '20',
      explanation: 'Nhóm (3,27 + 6,73) + (4,5 + 5,5) = 10 + 10 = 20.',
      hint: 'Ghép 3,27 với 6,73 và 4,5 với 5,5.',
      difficulty: 3,
    },
  ],
  passingScore: 75,
  isApprovedByTeacher: true,
};

/**
 * Kịch bản mẫu Bài 10 (Tiết 1): “Khái niệm số thập phân” — Toán 5, bộ Kết nối tri thức với cuộc sống
 * Bám sát Kế hoạch bài dạy Bài 10 Tiết 1 (Tiết 20/175) và SGK Toán 5 KNTT trang 32–34:
 * Video Rô-bốt đo đồ vật (60 cm; 125 cm; 172 mm), thông số Cầu Nhật Tân, tia số 0–1 và đổi đơn vị đo.
 */
export const LESSON_10_T1_DECIMAL_CONCEPT: DifferentiatedLesson = {
  id: 'bai-10-tiet-1-khai-niem-so-thap-phan',
  lessonCode: 'Bài 10 (Tiết 1)',
  title: 'Khái niệm số thập phân',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 2: Số thập phân',
  objectives: [
    'Nhận biết được số thập phân thông qua việc chuyển đổi các số đo đại lượng biểu diễn dưới dạng phân số thập phân hoặc hỗn số có phần phân số là phân số thập phân.',
    'Xác định được phần nguyên, phần thập phân ngăn cách bởi dấu phẩy; đọc, viết được các số thập phân đơn giản và biểu diễn trên tia số.',
    'Vận dụng chuyển đổi số đo độ dài, khối lượng, dung tích sang số thập phân và ngược lại trong các tình huống thực tế (đo đồ vật, Cầu Nhật Tân).',
  ],
  centralQuestion:
    'Từ các số đo Rô-bốt cùng các bạn đo được: 60 cm ($\\frac{6}{10}$ m), 125 cm ($1\\frac{25}{100}$ m) và 172 mm ($\\frac{172}{1\\,000}$ m), ta viết thành số thập phân 0,6 m; 1,25 m; 0,172 m như thế nào? Mỗi số thập phân gồm mấy phần?',
  contextStory:
    'Khởi động Tiết 1: Rô-bốt nhờ các bạn về nhà đo độ dài đồ vật. Việt đo chiều rộng mặt bàn được 60 cm, Mi đo chiều dài chiếc bàn được 125 cm, Nam đo chiều dài quyển sổ nhật kí được 172 mm. Rô-bốt muốn cả lớp đổi các số đo này sang mét và viết dưới dạng số thập phân.',
  situationItems: [
    {
      id: 'b10t1-mat-ban',
      title: 'Chiều rộng mặt bàn (Việt đo)',
      location: '60 cm = $\\frac{6}{10}$ m',
      valueLabel: '0,6 m',
      numericValue: 0.6,
      unit: 'm',
      imageUrl: '/images/b10-mat-ban.jpg',
      accentColor: 'teal',
    },
    {
      id: 'b10t1-chiec-ban',
      title: 'Chiều dài chiếc bàn (Mi đo)',
      location: '125 cm = $1\\frac{25}{100}$ m',
      valueLabel: '1,25 m',
      numericValue: 1.25,
      unit: 'm',
      imageUrl: '/images/b10-chiec-ban.jpg',
      accentColor: 'amber',
    },
    {
      id: 'b10t1-so-nhat-ki',
      title: 'Chiều dài sổ nhật kí (Nam đo)',
      location: '172 mm = $\\frac{172}{1\\,000}$ m',
      valueLabel: '0,172 m',
      numericValue: 0.172,
      unit: 'm',
      imageUrl: '/images/b10-so-nhat-ki.jpg',
      accentColor: 'indigo',
    },
  ],
  stationTasks: {
    'khoi-hanh': {
      station: 'khoi-hanh',
      stationName: 'Trạm Khởi hành',
      subtitle: 'Nhận biết dấu phẩy, tách phần nguyên & phần thập phân trực quan',
      corePrompt:
        'Em hãy mở bảng tách hàng của ba số 0,6 m; 1,25 m; 0,172 m để nhận biết dấu phẩy chia mỗi số thành phần nguyên và phần thập phân, rồi đọc lại các số thập phân tìm thấy trong video Cầu Nhật Tân (9,17; 3,9; 1,5; 5,27).',
      progressiveHints: [
        'Gợi ý bước 1: Dấu phẩy chia số thập phân làm hai phần: những chữ số bên trái dấu phẩy thuộc phần nguyên, những chữ số bên phải dấu phẩy thuộc phần thập phân.',
        'Gợi ý bước 2: Quan sát $\\frac{6}{10}$ m → 0,6 m (mẫu số 10 có 1 chữ số 0 nên sau dấu phẩy có 1 chữ số). Tương tự với $1\\frac{25}{100}$ m và $\\frac{172}{1\\,000}$ m.',
        'Gợi ý bước 3: Khi đọc số thập phân, em đọc phần nguyên trước, đọc "phẩy", rồi đọc phần thập phân (ví dụ 9,17 đọc là chín phẩy mười bảy).',
      ],
      expectedProduct:
        'Xác định đúng phần nguyên, phần thập phân của 0,6; 1,25; 0,172 và đọc đúng các số đo Cầu Nhật Tân.',
      teacherGuidance:
        'Cho HS chạm tách từng dòng trên bảng tách hàng; nhấn mạnh vai trò phân cách của dấu phẩy và chưa đòi hỏi thuật ngữ chuyên sâu ngay ở bước đầu.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng tốc',
      subtitle: 'Liên hệ phân số thập phân ↔ số thập phân & sắp xếp độ dài 3 đồ vật',
      corePrompt:
        'Nhóm hãy đối chiếu số chữ số 0 ở mẫu số của $\\frac{6}{10}$; $\\frac{25}{100}$; $\\frac{172}{1\\,000}$ với số chữ số ở phần thập phân của 0,6; 1,25; 0,172; phân biệt cách đọc 0,4 với 0,04 rồi sắp xếp độ dài 3 đồ vật từ dài nhất đến ngắn nhất.',
      progressiveHints: [
        'Gợi ý bước 1: Đếm số chữ số 0 ở mẫu số 10, 100, 1 000 rồi so với số chữ số đứng sau dấu phẩy của 0,6; 1,25; 0,172.',
        'Gợi ý bước 2: Số 0,4 ứng với $\\frac{4}{10}$ còn 0,04 ứng với $\\frac{4}{100}$ — khi đọc 0,04 cần đọc đủ chữ số 0 sau dấu phẩy như thế nào?',
        'Gợi ý bước 3: Nhớ 0,6 m = 60 cm còn 0,172 m = 17,2 cm khi sắp xếp độ dài 3 đồ vật nhé!',
      ],
      expectedProduct:
        'Rút ra quy luật mẫu số 10, 100, 1 000 ứng với 1, 2, 3 chữ số thập phân; đọc đúng 0,04 (không phẩy không bốn); sắp xếp 1,25 m > 0,6 m > 0,172 m.',
      teacherGuidance:
        'Khuyến khích HS giải thích bằng lời mối liên hệ giữa phân số thập phân và số thập phân khi đổi ở Bài 2 SGK trang 34.',
      interactiveWidget: 'symbol-compare',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt phá',
      subtitle: 'Biểu diễn trên tia số, kiểm chứng đổi đơn vị & mở rộng vô số số thập phân',
      corePrompt:
        'Nhóm đặt ba số 0,172; 0,6; 1,25 lên trục số, kiểm chứng bằng cách đổi sang mi-li-mét, sau đó thảo luận câu hỏi mở rộng Tiết 1: vị trí của 0,04 nằm ở đâu trên tia số từ 0 đến 1 và giữa hai số tự nhiên 0 và 1 có bao nhiêu số thập phân?',
      progressiveHints: [
        'Gợi ý mở rộng 1: Chia đoạn từ 0 đến 0,1 thành 10 phần bằng nhau thì mỗi vạch nhỏ ứng với $\\frac{1}{100} = 0,01$. Vậy 0,04 nằm giữa hai mốc nào?',
        'Gợi ý mở rộng 2: Nếu tiếp tục chia nhỏ thành phần trăm, phần nghìn, phần chục nghìn... ta có đếm hết được các số thập phân nằm giữa 0 và 1 không?',
      ],
      expectedProduct:
        'Đặt đúng 3 điểm trên tia số, đổi được 600 mm, 1 250 mm, 172 mm; chỉ ra 0,04 nằm giữa 0 và 0,1 và kết luận giữa hai số tự nhiên có vô số số thập phân.',
      teacherGuidance:
        'Mời đại diện trạm Bứt phá chia sẻ phát hiện trên tia số để dẫn dắt chốt kiến thức mở rộng cuối Bài 1 Tiết 1.',
      interactiveWidget: 'number-line',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'Nhận biết số thập phân từ phân số thập phân và hỗn số',
      content:
        'Mỗi phân số thập phân hoặc hỗn số có chứa phân số thập phân đều viết được thành số thập phân. Mẫu số 10, 100, 1 000 có bao nhiêu chữ số 0 thì phần thập phân có bấy nhiêu chữ số.',
      example: '9 dm = $\\frac{9}{10}$ m = 0,9 m; 118 cm = $1\\frac{18}{100}$ m = 1,18 m; 172 mm = $\\frac{172}{1\\,000}$ m = 0,172 m.',
    },
    {
      stepNumber: 2,
      title: 'Cấu tạo hai phần của số thập phân',
      content:
        'Mỗi số thập phân gồm hai phần: phần nguyên và phần thập phân, chúng được phân cách bởi dấu phẩy. Những chữ số bên trái dấu phẩy thuộc phần nguyên, những chữ số bên phải dấu phẩy thuộc phần thập phân.',
      example: 'Cầu Nhật Tân dài 9,17 km có phần nguyên là 9, phần thập phân là 17; đọc là chín phẩy mười bảy.',
    },
    {
      stepNumber: 3,
      title: 'Đổi đơn vị đo đại lượng hai chiều & Tia số thập phân',
      content:
        'Khi đổi đơn vị đo đại lượng sang số thập phân (và ngược lại), cần xác định đúng mối quan hệ giữa hai đơn vị đo. Trên tia số, giữa hai số tự nhiên bất kì có vô số các số thập phân.',
      example: '1 g = 0,001 kg; 2,3 km = $2\\frac{3}{10}$ km = 2 300 m; 0,04 nằm giữa 0 và 0,1.',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b10t1-1',
      authorName: 'Đại diện trạm Khởi hành',
      station: 'khoi-hanh',
      methodTitle: 'Cách 1: Dùng dấu phẩy tách phần nguyên và phần thập phân (Cầu Nhật Tân)',
      content:
        'Ghi lại 4 số đo Cầu Nhật Tân từ video: 9,17 km (phần nguyên 9, phần thập phân 17); 3,9 km (phần nguyên 3, phần thập phân 9); 1,5 km (phần nguyên 1, phần thập phân 5); 5,27 km (phần nguyên 5, phần thập phân 27).',
      stars: 6,
      isMisconception: false,
      teacherComment: 'Nhận diện rất chính xác số thập phân gắn với số liệu thực tế!',
      createdAt: 'Hoạt động khám phá',
    },
    {
      id: 'post-b10t1-2',
      authorName: 'Nhóm 1 — Trạm Tăng tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 2: Dựa vào phân số thập phân và hỗn số để đổi đơn vị đo độ dài',
      content:
        '60 cm = $\\frac{6}{10}$ m = 0,6 m (1 chữ số thập phân); 125 cm = $1\\frac{25}{100}$ m = 1,25 m (2 chữ số thập phân); 172 mm = $\\frac{172}{1\\,000}$ m = 0,172 m (3 chữ số thập phân). Ngược lại: 3,2 m = $3\\frac{2}{10}$ m = 3 m 200 mm = 3 200 mm.',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Hiểu rõ bản chất đổi hai chiều giữa phân số thập phân/hỗn số và số thập phân!',
      createdAt: 'Hoạt động luyện tập',
    },
    {
      id: 'post-b10t1-3',
      authorName: 'Nhóm 2 — Trạm Bứt phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Xác định vị trí 0,04 trên tia số và phát hiện vô số số thập phân',
      content:
        'Trên tia số từ 0 đến 1, các vạch phần mười là 0,1; 0,2; ...; 0,9. Chia nhỏ đoạn từ 0 đến 0,1 thành 10 phần bằng nhau thì 0,04 ở vạch thứ 4 (nhỏ hơn 0,1). Tiếp tục chia nhỏ mãi nên giữa 0 và 1 có vô số số thập phân!',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Lập luận trực quan xuất sắc giúp cả lớp hình dung rõ vị trí của phần trăm trên tia số!',
      createdAt: 'Hoạt động mở rộng',
    },
    {
      id: 'post-b10t1-misconception',
      authorName: 'Tình huống gợi mở thảo luận',
      station: 'khoi-hanh',
      methodTitle: '🤔 Bắt bệnh lỗi sai: 0,04 đọc giống 0,4 hay 564 m = 5,64 km (!?)',
      content:
        'Có bạn đọc cả 0,4 và 0,04 đều là "không phẩy bốn", và đổi 564 m = 5,64 km. Theo em, bạn đã nhầm ở đâu khi đọc số thập phân và khi xác định mối quan hệ giữa mét (m) với ki-lô-mét (km)?',
      stars: 5,
      isMisconception: true,
      teacherComment:
        '0,4 đọc là "không phẩy bốn" (= $\\frac{4}{10}$), còn 0,04 đọc là "không phẩy không bốn" (= $\\frac{4}{100}$). Vì 1 km = 1 000 m nên 564 m = $\\frac{564}{1\\,000}$ km = 0,564 km!',
      createdAt: 'Câu hỏi thảo luận GV',
    },
  ],
  practiceQuestions: [
    {
      id: 'b10t1-kh-1',
      station: 'khoi-hanh',
      text: 'Chiều cao của bạn Mi là 118 cm và của Rô-bốt là 9 dm. Viết hai số đo này dưới dạng số thập phân theo đơn vị mét là:',
      type: 'multiple-choice',
      options: ['1,18 m và 0,9 m', '11,8 m và 0,9 m', '1,18 m và 0,09 m', '0,118 m và 0,9 m'],
      correctAnswer: '1,18 m và 0,9 m',
      explanation:
        'Ta có 118 cm = $\\frac{118}{100}$ m = $1\\frac{18}{100}$ m = 1,18 m; 9 dm = $\\frac{9}{10}$ m = 0,9 m.',
      hint: 'Nhớ lại 1 m = 100 cm và 1 m = 10 dm để viết thành phân số thập phân trước nhé!',
      difficulty: 1,
    },
    {
      id: 'b10t1-kh-2',
      station: 'khoi-hanh',
      text: 'Cầu Nhật Tân (Hà Nội) có tổng chiều dài 9,17 km. Phần nguyên và phần thập phân của số 9,17 lần lượt là:',
      type: 'multiple-choice',
      options: [
        'Phần nguyên là 9, phần thập phân là 17',
        'Phần nguyên là 91, phần thập phân là 7',
        'Phần nguyên là 17, phần thập phân là 9',
        'Phần nguyên là 9, phần thập phân là 7',
      ],
      correctAnswer: 'Phần nguyên là 9, phần thập phân là 17',
      explanation:
        'Dấu phẩy phân cách số thập phân thành hai phần: bên trái dấu phẩy là phần nguyên (9), bên phải dấu phẩy là phần thập phân (17). Số 9,17 đọc là chín phẩy mười bảy.',
      hint: 'Quan sát vị trí dấu phẩy trong số 9,17: chữ số bên trái thuộc phần nguyên, bên phải thuộc phần thập phân.',
      difficulty: 1,
    },
    {
      id: 'b10t1-kh-3',
      station: 'khoi-hanh',
      text: 'Trên tia số từ 0 đến 1 chia làm 10 phần bằng nhau, hai vạch ứng với phân số $\\frac{4}{10}$ và $\\frac{7}{10}$ viết dưới dạng số thập phân là:',
      type: 'multiple-choice',
      options: ['0,4 và 0,7', '0,04 và 0,07', '4,0 và 7,0', '0,4 và 7,1'],
      correctAnswer: '0,4 và 0,7',
      explanation:
        'Phân số thập phân có mẫu số 10 ứng với một chữ số ở phần thập phân: $\\frac{4}{10} = 0,4$ và $\\frac{7}{10} = 0,7$.',
      hint: 'Các vạch liên tiếp trên tia số là 0,1; 0,2; 0,3; ... Em đếm tiếp đến vạch thứ 4 và vạch thứ 7 nhé!',
      difficulty: 1,
    },
    {
      id: 'b10t1-tt-1',
      station: 'tang-toc',
      text: 'Cách đọc đúng của hai số thập phân 0,04 và 0,05 là:',
      type: 'multiple-choice',
      options: [
        'Không phẩy không bốn và Không phẩy không năm',
        'Không phẩy bốn và Không phẩy năm',
        'Không phẩy bốn mươi và Không phẩy năm mươi',
        'Bốn phần mười và Năm phần mười',
      ],
      correctAnswer: 'Không phẩy không bốn và Không phẩy không năm',
      explanation:
        'Khi đọc số thập phân có chữ số 0 ở phần thập phân, phải đọc đầy đủ từng chữ số sau dấu phẩy: 0,04 đọc là "không phẩy không bốn"; 0,05 đọc là "không phẩy không năm".',
      hint: 'Chú ý đừng bỏ qua chữ số 0 đứng ngay sau dấu phẩy để không nhầm với 0,4 và 0,5!',
      difficulty: 2,
    },
    {
      id: 'b10t1-tt-2',
      station: 'tang-toc',
      text: 'Đổi các số đo sau sang số thập phân (Bài 2a SGK): 1 kg = ? tấn và 564 m = ? km',
      type: 'multiple-choice',
      options: [
        '0,001 tấn và 0,564 km',
        '0,01 tấn và 0,564 km',
        '0,001 tấn và 5,64 km',
        '0,1 tấn và 0,0564 km',
      ],
      correctAnswer: '0,001 tấn và 0,564 km',
      explanation:
        'Vì 1 tấn = 1 000 kg nên 1 kg = $\\frac{1}{1\\,000}$ tấn = 0,001 tấn. Vì 1 km = 1 000 m nên 564 m = $\\frac{564}{1\\,000}$ km = 0,564 km.',
      hint: 'Cả hai cặp đơn vị (tấn – kg và km – m) đều hơn kém nhau 1 000 lần (mẫu số 1 000 → 3 chữ số phần thập phân).',
      difficulty: 2,
    },
    {
      id: 'b10t1-tt-3',
      station: 'tang-toc',
      text: 'Đổi các số đo sau ra đơn vị nhỏ hơn (Bài 2b SGK): 3,2 m = ? mm và 4,5 kg = ? g',
      type: 'multiple-choice',
      options: [
        '3 200 mm và 4 500 g',
        '320 mm và 450 g',
        '3 020 mm và 4 050 g',
        '32 mm và 45 g',
      ],
      correctAnswer: '3 200 mm và 4 500 g',
      explanation:
        'Ta có 3,2 m = $3\\frac{2}{10}$ m = 3 m 200 mm = 3 200 mm (vì 1 m = 1 000 mm). Tương tự 4,5 kg = $4\\frac{5}{10}$ kg = 4 kg 500 g = 4 500 g (vì 1 kg = 1 000 g).',
      hint: 'Dùng cách mẫu 2,3 km = $2\\frac{3}{10}$ km = 2 km 300 m = 2 300 m để đổi nhé!',
      difficulty: 2,
    },
    {
      id: 'b10t1-bp-1',
      station: 'but-pha',
      text: 'Chiếc bút máy dài 132 mm và chiếc xà đơn cao 165 cm (Bài 3 SGK). Đổi lần lượt ra xăng-ti-mét (cm) và mét (m) dưới dạng số thập phân ta được:',
      type: 'multiple-choice',
      options: ['13,2 cm và 1,65 m', '1,32 cm và 1,65 m', '13,2 cm và 16,5 m', '132,0 cm và 0,165 m'],
      correctAnswer: '13,2 cm và 1,65 m',
      explanation:
        'Vì 1 cm = 10 mm nên 132 mm = $\\frac{132}{10}$ cm = $13\\frac{2}{10}$ cm = 13,2 cm. Vì 1 m = 100 cm nên 165 cm = $\\frac{165}{100}$ m = $1\\frac{65}{100}$ m = 1,65 m.',
      hint: 'Xác định mối quan hệ: 1 cm = 10 mm và 1 m = 100 cm.',
      difficulty: 3,
    },
    {
      id: 'b10t1-bp-2',
      station: 'but-pha',
      text: 'Giữa hai số tự nhiên 0 và 1 có bao nhiêu số thập phân, và số thập phân 0,04 nằm ở vị trí nào trên tia số?',
      type: 'multiple-choice',
      options: [
        'Có vô số số thập phân; 0,04 nằm giữa 0 và 0,1',
        'Có đúng 9 số thập phân; 0,04 trùng với vạch 0,4',
        'Có đúng 10 số thập phân; 0,04 nằm giữa 0,4 và 0,5',
        'Có 99 số thập phân; 0,04 nằm giữa 0,1 và 0,2',
      ],
      correctAnswer: 'Có vô số số thập phân; 0,04 nằm giữa 0 và 0,1',
      explanation:
        'Giữa hai số tự nhiên 0 và 1 có vô số số thập phân (phần mười, phần trăm, phần nghìn...). Vì $0,04 = \\frac{4}{100} < \\frac{10}{100} = 0,1$ nên 0,04 nằm trong khoảng từ 0 đến 0,1.',
      hint: 'So sánh $\\frac{4}{100}$ với $\\frac{1}{10}$ (= $\\frac{10}{100}$) để xác định vị trí của 0,04 trên tia số.',
      difficulty: 3,
    },
    {
      id: 'b10t1-bp-3',
      station: 'but-pha',
      text: 'Cầu Nhật Tân có phần cầu chính dài 3,9 km và phần cầu dẫn dài 5,27 km. Đổi cả hai độ dài này ra mét (m) ta được:',
      type: 'multiple-choice',
      options: ['3 900 m và 5 270 m', '390 m và 527 m', '3 090 m và 5 027 m', '3 900 m và 527 m'],
      correctAnswer: '3 900 m và 5 270 m',
      explanation:
        'Vì 1 km = 1 000 m nên 3,9 km = 3 km 900 m = 3 900 m; 5,27 km = 5 km 270 m = 5 270 m.',
      hint: 'Chú ý 0,9 km = 900 m và 0,27 km = 270 m (không phải 27 m)!',
      difficulty: 3,
    },
  ],
  passingScore: 75,
  isApprovedByTeacher: true,
};

/**
 * Kịch bản mẫu Bài 10 (Tiết 2): “Hàng của số thập phân. Đọc, viết số thập phân” — Toán 5, bộ Kết nối tri thức
 * Bám sát Kế hoạch bài dạy Bài 10 Tiết 2 (Tiết 21/175) và SGK Toán 5 KNTT trang 35–36:
 * Mô hình ô vuông 2,38, bảng hàng 325,431, quy tắc đọc/viết số có chữ số 0 và Bài 3 chú hải cẩu.
 */
export const LESSON_10_T2_PLACE_VALUE_READ_WRITE: DifferentiatedLesson = {
  id: 'bai-10-tiet-2-hang-doc-viet-so-thap-phan',
  lessonCode: 'Bài 10 (Tiết 2)',
  title: 'Hàng của số thập phân. Đọc, viết số thập phân',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 2: Số thập phân',
  objectives: [
    'Xác định được hàng của từng chữ số và nêu được giá trị của mỗi chữ số trong số thập phân có không quá ba chữ số ở phần thập phân (hàng trăm, chục, đơn vị, phần mười, phần trăm, phần nghìn).',
    'Đọc và viết được các số thập phân theo cấu tạo hàng, đặc biệt các số có chữ số 0 ở phần thập phân.',
    'Chuyển đổi được các phân số thập phân có mẫu số 10, 100, 1 000 thành số thập phân tương ứng (Bài 3 chú hải cẩu) và phát hiện lỗi sai khi bỏ nhầm chữ số 0.',
  ],
  centralQuestion:
    'Quan sát ba số thập phân tiêu biểu của Tiết 2: 0,35 ($\\frac{35}{100}$), 1,675 ($\\frac{1\\,675}{1\\,000}$) và mô hình 2,38. Mỗi chữ số đứng ở hàng nào, có giá trị là bao nhiêu và ta đọc, viết số thập phân theo trình tự nào?',
  contextStory:
    'Sau trò chơi khởi động “Câu cá cùng Doraemon”, lớp 5A cùng khám phá cấu tạo hàng của số thập phân qua mô hình ô vuông (2,38), bảng hàng (325,431) và thử thách ghép bóng số thập phân cho các chú hải cẩu (0,35; 1,675; 2,36; 14,9).',
  situationItems: [
    {
      id: 'b10t2-bong-035',
      title: 'Quả bóng hải cẩu ($\\frac{35}{100}$)',
      location: '0 đơn vị, 3 phần mười, 5 phần trăm',
      valueLabel: '0,35 đơn vị',
      numericValue: 0.35,
      unit: 'đơn vị',
      imageUrl: '/images/b10t2-hai-cau.jpg',
      accentColor: 'sky',
    },
    {
      id: 'b10t2-bang-1675',
      title: 'Mẫu bảng hàng ($\\frac{1\\,675}{1\\,000}$)',
      location: '1 đơn vị, 6 phần mười, 7 phần trăm, 5 phần nghìn',
      valueLabel: '1,675 đơn vị',
      numericValue: 1.675,
      unit: 'đơn vị',
      imageUrl: '/images/b10t2-bang-hang.jpg',
      accentColor: 'indigo',
    },
    {
      id: 'b10t2-mohinh-238',
      title: 'Mô hình ô vuông khám phá',
      location: '2 đơn vị, 3 phần mười, 8 phần trăm',
      valueLabel: '2,38 đơn vị',
      numericValue: 2.38,
      unit: 'đơn vị',
      imageUrl: '/images/b10t2-mo-hinh-238.jpg',
      accentColor: 'teal',
    },
  ],
  stationTasks: {
    'khoi-hanh': {
      station: 'khoi-hanh',
      stationName: 'Trạm Khởi hành',
      subtitle: 'Tách từng hàng trên bảng trực quan & Tập đọc, viết đúng thứ tự',
      corePrompt:
        'Em hãy chạm tách ba số 0,35; 1,675; 2,38 trên bảng tách hàng để nêu rõ từng hàng (đơn vị, phần mười, phần trăm, phần nghìn), rồi đọc to lần lượt từng số thập phân (và luyện viết 325,431 từ bảng hàng SGK).',
      progressiveHints: [
        'Gợi ý bước 1: Ngay sau dấu phẩy từ trái sang phải là các hàng: phần mười (chữ số 1), phần trăm (chữ số 2), phần nghìn (chữ số 3).',
        'Gợi ý bước 2: Muốn đọc số thập phân, em đọc phần nguyên trước, đọc "phẩy", rồi đọc phần thập phân.',
        'Gợi ý bước 3: Muốn viết số thập phân, em viết phần nguyên, viết dấu phẩy, rồi viết từng hàng của phần thập phân theo đúng thứ tự.',
      ],
      expectedProduct:
        'Tách đúng từng hàng của 0,35; 1,675; 2,38; viết được 325,431 và đọc chuẩn: không phẩy ba mươi lăm; một phẩy sáu trăm bảy mươi lăm; hai phẩy ba mươi tám.',
      teacherGuidance:
        'Phát thẻ số (3, 2, 5, 4, 3, 1) cho nhóm xếp trực tiếp vào bảng hàng để củng cố vị trí từng hàng.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng tốc',
      subtitle: 'Nêu giá trị từng chữ số, viết số khi khuyết hàng & sắp xếp giá trị',
      corePrompt:
        'Nhóm hãy nêu giá trị chữ số 3 trong 0,35 và 2,38, nêu giá trị hai chữ số 3 trong 325,431; sắp xếp ba số 0,35; 1,675; 2,38 từ lớn đến bé, và đọc chính xác các số có chữ số 0: 4,05; 12,004; 25,009.',
      progressiveHints: [
        'Gợi ý bước 1: Mỗi chữ số có giá trị phụ thuộc vào hàng mà nó đứng — chữ số 3 ở hàng trăm có giá trị 300, còn chữ số 3 ở hàng phần trăm có giá trị là bao nhiêu?',
        'Gợi ý bước 2: Khi đọc số có nhiều chữ số 0 sau dấu phẩy như 12,004, ta đọc lần lượt từng chữ số 0 ở phần thập phân nhé!',
      ],
      expectedProduct:
        'Xác định đúng giá trị từng chữ số theo hàng; sắp xếp 2,38 > 1,675 > 0,35; đọc đúng 4,05 (bốn phẩy không năm), 12,004 (mười hai phẩy không không bốn).',
      teacherGuidance:
        'Chú ý nhấn mạnh quy tắc: hàng nào không có đơn vị nào thì phải viết chữ số 0 để đảm bảo giá trị của số.',
      interactiveWidget: 'symbol-compare',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt phá',
      subtitle: 'Đặt điểm trên tia số, kiểm chứng phần nghìn & thử thách đảo thứ tự hàng',
      corePrompt:
        'Nhóm đặt 0,35; 1,675; 2,38 lên tia số và kiểm chứng đổi ra phần nghìn, sau đó giải hai thử thách mở rộng Tiết 2: (1) Viết số thập phân gồm "2 phần trăm, 5 chục, 3 phần mười"; (2) Giải thích vì sao không thể bỏ chữ số 0 trong 327,106 thành 327,16.',
      progressiveHints: [
        'Gợi ý mở rộng 1: Khi đề bài đảo thứ tự các hàng ("2 phần trăm, 5 chục, 3 phần mười"), nhóm hãy sắp lại đúng bảng hàng: Chục → Đơn vị → , → Phần mười → Phần trăm. Hàng nào bị khuyết thì điền số mấy?',
        'Gợi ý mở rộng 2: So sánh hàng và giá trị của chữ số 6 trong 327,106 với chữ số 6 trong 327,16!',
      ],
      expectedProduct:
        'Đặt đúng 3 điểm trên tia số (350; 1 675; 2 380 phần nghìn); viết đúng 50,32 (hàng đơn vị khuyết ghi 0); chứng minh 327,106 ≠ 327,16 vì chữ số 6 đổi từ $\\frac{6}{1\\,000}$ sang $\\frac{6}{100}$.',
      teacherGuidance:
        'Mời đại diện trạm Bứt phá đăng cách giải "đảo thứ tự hàng" và "bắt bệnh bỏ số 0" lên Bức tường đa cách giải ở Bước 4.',
      interactiveWidget: 'number-line',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'Các hàng của số thập phân & Giá trị chữ số',
      content:
        'Từ dấu phẩy sang trái là hàng đơn vị, chục, trăm... Từ dấu phẩy sang phải là hàng phần mười ($\\frac{1}{10}$), hàng phần trăm ($\\frac{1}{100}$), hàng phần nghìn ($\\frac{1}{1\\,000}$)... Giá trị của mỗi chữ số phụ thuộc vào hàng mà nó đứng.',
      example: 'Trong 325,431: chữ số 3 bên trái là 3 trăm (300); chữ số 3 bên phải là 3 phần trăm ($\\frac{3}{100}$).',
    },
    {
      stepNumber: 2,
      title: 'Quy tắc đọc và viết số thập phân',
      content:
        'Muốn viết một số thập phân, trước hết viết phần nguyên, viết dấu phẩy, sau đó viết phần thập phân. Muốn đọc một số thập phân, trước hết đọc phần nguyên, đọc dấu phẩy, sau đó đọc phần thập phân.',
      example: '2,38 đọc là: Hai phẩy ba mươi tám; 12,004 đọc là: Mười hai phẩy không không bốn.',
    },
    {
      stepNumber: 3,
      title: 'Chữ số 0 giữ chỗ ở các hàng khuyết',
      content:
        'Khi viết số thập phân từ cấu tạo hàng, nếu một hàng không có đơn vị nào thì bắt buộc viết chữ số 0 ở vị trí hàng đó; khi đọc phải đọc đầy đủ các chữ số 0 ở phần thập phân.',
      example: '26 đơn vị và 408 phần nghìn → 26,408; 5 chục, 3 phần mười, 2 phần trăm → 50,32.',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b10t2-1',
      authorName: 'Đại diện trạm Khởi hành',
      station: 'khoi-hanh',
      methodTitle: 'Cách 1: Xếp thẻ số vào bảng hàng để viết đúng 325,431 và 2,38',
      content:
        'Điền lần lượt từng hàng từ trái sang phải: phần nguyên gồm 3 trăm, 2 chục, 5 đơn vị viết 325; đặt dấu phẩy; phần thập phân gồm 4 phần mười, 3 phần trăm, 1 phần nghìn viết 431 → được 325,431.',
      stars: 6,
      isMisconception: false,
      teacherComment: 'Thao tác xếp thẻ số trực quan giúp cả lớp nắm rất chắc thứ tự từng hàng!',
      createdAt: 'Hoạt động khám phá',
    },
    {
      id: 'post-b10t2-2',
      authorName: 'Nhóm 1 — Trạm Tăng tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 2: Tách hỗn số để ghép bóng cho các chú hải cẩu (Bài 3)',
      content:
        'Mẫu: $\\frac{1\\,675}{1\\,000} = 1\\frac{675}{1\\,000} = 1,675$. Tương tự: $\\frac{236}{100} = 2\\frac{36}{100} = 2,36$; $\\frac{149}{10} = 14\\frac{9}{10} = 14,9$; $\\frac{35}{100} = 0,35$. Cứ căn cứ mẫu số 10, 100, 1 000 để đặt dấu phẩy chuẩn xác!',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Giải thích rất mạch lạc cách tách phần nguyên từ phân số thập phân lớn hơn 1!',
      createdAt: 'Hoạt động luyện tập',
    },
    {
      id: 'post-b10t2-3',
      authorName: 'Nhóm 2 — Trạm Bứt phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Mẹo xử lý bài đảo thứ tự hàng ("2 phần trăm, 5 chục, 3 phần mười")',
      content:
        'Không viết nối đuôi 253 hay 5,32! Hãy vẽ nhanh khung [Chục | Đơn vị , Phần mười | Phần trăm] rồi điền đúng ô: 5 chục, 0 đơn vị (khuyết nên ghi 0), 3 phần mười, 2 phần trăm → kết quả là 50,32!',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Chiến lược cực hay giúp không bao giờ viết sót chữ số 0 ở hàng đơn vị!',
      createdAt: 'Hoạt động mở rộng',
    },
    {
      id: 'post-b10t2-misconception',
      authorName: 'Tình huống mở rộng Bài 2 (GA Tiết 2)',
      station: 'khoi-hanh',
      methodTitle: '🤔 Bắt bệnh lỗi sai: Bỏ chữ số 0 trong 327,106 thành 327,16 có bằng nhau không?',
      content:
        'Có bạn nghĩ chữ số 0 trong 327,106 không có giá trị nên bỏ đi thành 327,16 vẫn không đổi. Theo các em, nếu bỏ chữ số 0 đó thì giá trị của chữ số 6 đã thay đổi như thế nào?',
      stars: 5,
      isMisconception: true,
      teacherComment:
        'Không giữ nguyên giá trị! Trong 327,106 chữ số 6 ở hàng phần nghìn ($\\frac{6}{1\\,000}$); bỏ chữ số 0 thành 327,16 thì chữ số 6 nhảy sang hàng phần trăm ($\\frac{6}{100}$), tăng gấp 10 lần!',
      createdAt: 'Câu hỏi thảo luận GV',
    },
  ],
  practiceQuestions: [
    {
      id: 'b10t2-kh-1',
      station: 'khoi-hanh',
      text: 'Số thập phân gồm "2 đơn vị, 3 phần mười, 8 phần trăm" được viết và đọc là:',
      type: 'multiple-choice',
      options: [
        '2,38 — Hai phẩy ba mươi tám',
        '23,8 — Hai mươi ba phẩy tám',
        '2,038 — Hai phẩy không trăm ba mươi tám',
        '2,83 — Hai phẩy tám mươi ba',
      ],
      correctAnswer: '2,38 — Hai phẩy ba mươi tám',
      explanation:
        'Phần nguyên là 2 đơn vị (viết 2), đặt dấu phẩy, phần thập phân gồm 3 phần mười và 8 phần trăm (viết 38) → 2,38, đọc là "Hai phẩy ba mươi tám".',
      hint: 'Viết phần nguyên trước, dấu phẩy, rồi lần lượt hàng phần mười và hàng phần trăm.',
      difficulty: 1,
    },
    {
      id: 'b10t2-kh-2',
      station: 'khoi-hanh',
      text: 'Số thập phân gồm "3 trăm, 2 chục, 5 đơn vị, 4 phần mười, 3 phần trăm, 1 phần nghìn" viết là:',
      type: 'multiple-choice',
      options: ['325,431', '32,5431', '325,134', '352,431'],
      correctAnswer: '325,431',
      explanation:
        'Phần nguyên gồm 3 trăm, 2 chục, 5 đơn vị nên viết 325; phần thập phân gồm 4 phần mười, 3 phần trăm, 1 phần nghìn nên viết 431 → 325,431.',
      hint: 'Ghép 3 hàng của phần nguyên trước dấu phẩy rồi ghép 3 hàng của phần thập phân sau dấu phẩy.',
      difficulty: 1,
    },
    {
      id: 'b10t2-kh-3',
      station: 'khoi-hanh',
      text: 'Số thập phân gồm "0 đơn vị, 7 phần mười, 3 phần trăm" (Bài 1 SGK) viết và đọc là:',
      type: 'multiple-choice',
      options: [
        '0,73 — Không phẩy bảy mươi ba',
        '0,073 — Không phẩy không trăm bảy mươi ba',
        '7,3 — Bảy phẩy ba',
        '0,37 — Không phẩy ba mươi bảy',
      ],
      correctAnswer: '0,73 — Không phẩy bảy mươi ba',
      explanation:
        'Phần nguyên là 0, phần thập phân gồm 7 phần mười và 3 phần trăm nên viết 0,73; đọc là "Không phẩy bảy mươi ba".',
      hint: 'Phần nguyên bằng 0, sau dấu phẩy lần lượt là chữ số 7 (phần mười) và chữ số 3 (phần trăm).',
      difficulty: 1,
    },
    {
      id: 'b10t2-tt-1',
      station: 'tang-toc',
      text: 'Viết hai số thập phân (Bài 1 SGK): "116 đơn vị, 7 phần mười, 1 phần trăm, 5 phần nghìn" và "26 đơn vị và 408 phần nghìn":',
      type: 'multiple-choice',
      options: ['116,715 và 26,408', '116,715 và 26,048', '116,751 và 26,408', '11,6715 và 26,48'],
      correctAnswer: '116,715 và 26,408',
      explanation:
        'Số thứ nhất có phần nguyên 116 và phần thập phân 715 → 116,715. Số thứ hai có phần nguyên 26 và 408 phần nghìn (= 4 phần mười, 0 phần trăm, 8 phần nghìn) → 26,408.',
      hint: '408 phần nghìn gồm 4 phần mười, 0 phần trăm và 8 phần nghìn.',
      difficulty: 2,
    },
    {
      id: 'b10t2-tt-2',
      station: 'tang-toc',
      text: 'Cách đọc đúng của hai số thập phân 4,05 và 12,004 (Bài 2b SGK) là:',
      type: 'multiple-choice',
      options: [
        'Bốn phẩy không năm và Mười hai phẩy không không bốn',
        'Bốn phẩy năm và Mười hai phẩy bốn',
        'Bốn phẩy không năm và Mười hai phẩy không bốn',
        'Bốn phẩy năm mươi và Mười hai phẩy không trăm bốn',
      ],
      correctAnswer: 'Bốn phẩy không năm và Mười hai phẩy không không bốn',
      explanation:
        'Khi đọc số thập phân phải đọc đầy đủ các chữ số 0 ở phần thập phân: 4,05 đọc là "Bốn phẩy không năm"; 12,004 đọc là "Mười hai phẩy không không bốn".',
      hint: 'Đếm kĩ số lượng chữ số 0 ngay sau dấu phẩy của 4,05 (một số 0) và 12,004 (hai số 0).',
      difficulty: 2,
    },
    {
      id: 'b10t2-tt-3',
      station: 'tang-toc',
      text: 'Trong số thập phân 327,106, chữ số 6 thuộc hàng nào và có giá trị là bao nhiêu?',
      type: 'multiple-choice',
      options: [
        'Hàng phần nghìn, giá trị là $\\frac{6}{1\\,000}$ (hay 0,006)',
        'Hàng phần trăm, giá trị là $\\frac{6}{100}$ (hay 0,06)',
        'Hàng phần mười, giá trị là $\\frac{6}{10}$ (hay 0,6)',
        'Hàng đơn vị, giá trị là 6',
      ],
      correctAnswer: 'Hàng phần nghìn, giá trị là $\\frac{6}{1\\,000}$ (hay 0,006)',
      explanation:
        'Sau dấu phẩy của 327,106: chữ số 1 ở hàng phần mười, chữ số 0 ở hàng phần trăm, chữ số 6 đứng thứ ba nên thuộc hàng phần nghìn và có giá trị là $\\frac{6}{1\\,000}$ (tức 0,006).',
      hint: 'Đếm từ trái sang phải ngay sau dấu phẩy: phần mười (1), phần trăm (0), phần nghìn (6).',
      difficulty: 2,
    },
    {
      id: 'b10t2-bp-1',
      station: 'but-pha',
      text: 'Giúp các chú hải cẩu chọn đúng bóng số thập phân (Bài 3 SGK): các phân số $\\frac{236}{100}$ ; $\\frac{149}{10}$ ; $\\frac{35}{100}$ lần lượt tương ứng với:',
      type: 'multiple-choice',
      options: ['2,36 ; 14,9 ; 0,35', '23,6 ; 1,49 ; 0,35', '2,36 ; 1,49 ; 3,5', '0,236 ; 14,9 ; 0,35'],
      correctAnswer: '2,36 ; 14,9 ; 0,35',
      explanation:
        'Ta có $\\frac{236}{100} = 2\\frac{36}{100} = 2,36$ (mẫu 100 → 2 chữ số thập phân); $\\frac{149}{10} = 14\\frac{9}{10} = 14,9$ (mẫu 10 → 1 chữ số thập phân); $\\frac{35}{100} = 0,35$.',
      hint: 'Đếm số chữ số 0 ở mẫu số (100 → tách 2 chữ số; 10 → tách 1 chữ số từ phải sang trái).',
      difficulty: 3,
    },
    {
      id: 'b10t2-bp-2',
      station: 'but-pha',
      text: 'Thử thách đảo thứ tự hàng (Mở rộng Bài 1): Số thập phân gồm "2 phần trăm, 5 chục, 3 phần mười" được viết là:',
      type: 'multiple-choice',
      options: ['50,32', '5,32', '50,23', '25,3'],
      correctAnswer: '50,32',
      explanation:
        'Xếp đúng thứ tự các hàng: 5 chục, 0 đơn vị (hàng đơn vị khuyết nên ghi 0), dấu phẩy, 3 phần mười, 2 phần trăm → ta được số 50,32.',
      hint: 'Đặt từng chữ số vào đúng các ô: chục – đơn vị – phần mười – phần trăm; đừng quên hàng đơn vị không có đơn vị nào nhé!',
      difficulty: 3,
    },
    {
      id: 'b10t2-bp-3',
      station: 'but-pha',
      text: 'Nếu bỏ chữ số 0 trong số 327,106 để viết thành 327,16 thì giá trị của chữ số 6 thay đổi như thế nào?',
      type: 'multiple-choice',
      options: [
        'Tăng gấp 10 lần (từ $\\frac{6}{1\\,000}$ ở hàng phần nghìn lên $\\frac{6}{100}$ ở hàng phần trăm)',
        'Không thay đổi vì chữ số 0 không có giá trị',
        'Giảm đi 10 lần (từ $\\frac{6}{100}$ xuống $\\frac{6}{1\\,000}$)',
        'Tăng thêm 10 đơn vị',
      ],
      correctAnswer: 'Tăng gấp 10 lần (từ $\\frac{6}{1\\,000}$ ở hàng phần nghìn lên $\\frac{6}{100}$ ở hàng phần trăm)',
      explanation:
        'Trong 327,106, chữ số 6 thuộc hàng phần nghìn ($\\frac{6}{1\\,000}$). Khi bỏ chữ số 0 ở hàng phần trăm thành 327,16, chữ số 6 chuyển sang hàng phần trăm ($\\frac{6}{100}$), lớn gấp 10 lần $\\frac{6}{1\\,000}$.',
      hint: 'So sánh vị trí và giá trị chữ số 6 trong 327,106 với 327,16.',
      difficulty: 3,
    },
  ],
  passingScore: 75,
  isApprovedByTeacher: true,
};

/**
 * Kịch bản mẫu Bài 10 (Tiết 3): “Luyện tập” — Toán 5, bộ Kết nối tri thức với cuộc sống
 * Bám sát Kế hoạch bài dạy Bài 10 Tiết 3 (Tiết 23/175), SGK Toán 5 KNTT trang 37 và Biện pháp 4:
 * Khởi động “Mật mã bí ẩn” thiết kế góc vườn xanh (4,8 m; 1,25 m; 0,935 m), Bài 1–4 trang 37.
 */
export const LESSON_10_T3_DECIMAL_PRACTICE: DifferentiatedLesson = {
  id: 'bai-10-tiet-3-luyen-tap',
  lessonCode: 'Bài 10 (Tiết 3)',
  title: 'Khái niệm số thập phân (Luyện tập)',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 2: Số thập phân',
  objectives: [
    'Đọc và viết thành thạo các số thập phân theo cách đọc cho trước và ngược lại; phát hiện, sửa lỗi khi bỏ nhầm chữ số 0 ở phần thập phân.',
    'Chuyển đổi được các phân số (7/20; 12/25; 4/125; 2/5) thành phân số thập phân có mẫu số 10, 100 hoặc 1 000 rồi viết thành số thập phân và đọc đúng.',
    'Tìm và liệt kê được đầy đủ, có hệ thống tất cả các số thập phân thỏa mãn điều kiện từ các thẻ chữ số đã cho (Bài 4 SGK trang 37).',
  ],
  centralQuestion:
    'Trong dự án thiết kế Góc vườn xanh, lớp 5A có ba số đo: luống hoa dài "Bốn phẩy tám mét" (4,8 m), dây trang trí dài $\\frac{125}{100}$ m (1,25 m) và khoảng cách giữa hai luống là 0,935 m. Ta đọc, viết, chuyển đổi và so sánh ba số đo này như thế nào?',
  contextStory:
    'Khởi động Tiết 3 (“Mật mã bí ẩn”): Lớp 5A đang thiết kế Góc vườn xanh của trường nhưng phiếu đo đạc còn 3 thử thách cần giải mã: viết số đo "Bốn phẩy tám mét", đổi đoạn dây trang trí $\\frac{125}{100}$ m sang số thập phân và đọc khoảng cách 0,935 m giữa hai luống hoa.',
  situationItems: [
    {
      id: 'b10t3-luong-hoa',
      title: 'Chiều dài luống hoa',
      location: 'Thử thách 1: "Bốn phẩy tám mét"',
      valueLabel: '4,8 m',
      numericValue: 4.8,
      unit: 'm',
      imageUrl: '/images/b10t3-luong-hoa.jpg',
      accentColor: 'teal',
    },
    {
      id: 'b10t3-day-trang-tri',
      title: 'Đoạn dây trang trí',
      location: 'Thử thách 2: $\\frac{125}{100}$ m',
      valueLabel: '1,25 m',
      numericValue: 1.25,
      unit: 'm',
      imageUrl: '/images/b10t3-day-trang-tri.jpg',
      accentColor: 'amber',
    },
    {
      id: 'b10t3-khoang-cach',
      title: 'Khoảng cách hai luống hoa',
      location: 'Thử thách 3: Đọc số đo 0,935 m',
      valueLabel: '0,935 m',
      numericValue: 0.935,
      unit: 'm',
      imageUrl: '/images/b10t3-khoang-cach.jpg',
      accentColor: 'indigo',
    },
  ],
  stationTasks: {
    'khoi-hanh': {
      station: 'khoi-hanh',
      stationName: 'Trạm Khởi hành',
      subtitle: 'Tách hàng trực quan, ghép đúng đọc – viết & chuyển đổi cơ bản',
      corePrompt:
        'Em hãy mở bảng tách hàng của ba số đo góc vườn xanh (4,8 m; 1,25 m; 0,935 m), luyện đọc chuẩn 0,935 m và hoàn thành nối số thập phân với cách đọc (415,2; 71,84; 0,935; 3,1416) cùng chuyển $\\frac{48}{10}$; $\\frac{125}{100}$ sang số thập phân.',
      progressiveHints: [
        'Gợi ý bước 1: Số 0,935 có 3 chữ số ở phần thập phân nên đọc phần nguyên trước ("Không"), đọc "phẩy", rồi đọc "chín trăm ba mươi lăm".',
        'Gợi ý bước 2: Khi chuyển $\\frac{48}{10}$ và $\\frac{125}{100}$ thành số thập phân, đếm số chữ số 0 ở mẫu số để tách phần thập phân từ phải sang trái.',
        'Gợi ý bước 3: Nhớ kiểm tra kĩ chữ số 0 ở phần thập phân để không viết thiếu hàng nhé!',
      ],
      expectedProduct:
        'Tách đúng hàng của 4,8; 1,25; 0,935; ghép đúng cả 4 cặp đọc – viết ở Bài 1 và chuyển được $\\frac{48}{10} = 4,8$; $\\frac{125}{100} = 1,25$.',
      teacherGuidance:
        'Hỗ trợ HS dùng bảng gợi ý thừa số phụ (20 × 5 = 100; 25 × 4 = 100) khi sang Bài 2.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng tốc',
      subtitle: 'Sắp xếp số đo, đưa phân số về mẫu 100 hoặc 1 000 & xử lý chữ số 0 giữ chỗ',
      corePrompt:
        'Nhóm sắp xếp ba số đo góc vườn xanh từ lớn đến bé, sau đó chuyển các phân số $\\frac{7}{20}$; $\\frac{12}{25}$; $\\frac{4}{125}$ thành phân số thập phân rồi chuyển $\\frac{39}{1\\,000}$ thành số thập phân (giải thích vì sao phải viết chữ số 0 sau dấu phẩy).',
      progressiveHints: [
        'Gợi ý bước 1: Nhân cả tử và mẫu của $\\frac{7}{20}$ với 5, của $\\frac{12}{25}$ với 4, của $\\frac{4}{125}$ với 8 để được mẫu số 100 hoặc 1 000.',
        'Gợi ý bước 2: Phân số $\\frac{39}{1\\,000}$ có mẫu số 1 000 (3 chữ số 0) trong khi tử số 39 chỉ có 2 chữ số — ta cần bổ sung chữ số 0 ở hàng nào?',
      ],
      expectedProduct:
        'Sắp xếp đúng 4,8 m > 1,25 m > 0,935 m; đổi đúng $\\frac{7}{20} = \\frac{35}{100}$; $\\frac{12}{25} = \\frac{48}{100}$; $\\frac{4}{125} = \\frac{32}{1\\,000}$ và $\\frac{39}{1\\,000} = 0,039$.',
      teacherGuidance:
        'Yêu cầu HS đổi phiếu chữa bài theo cặp và giải thích vì sao $\\frac{39}{1\\,000} = 0,039$ chứ không phải 0,39.',
      interactiveWidget: 'symbol-compare',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt phá',
      subtitle: 'Đặt điểm tia số, đổi đơn vị & lập số có hệ thống từ 4 thẻ [7], [0], [2], [,]',
      corePrompt:
        'Nhóm đặt 0,935; 1,25; 4,8 lên tia số và kiểm chứng đổi sang mi-li-mét, sau đó giải Bài 4 SGK trang 37: từ bốn thẻ [7], [0], [2], [,] lập tất cả các số thập phân có phần nguyên 1 chữ số, phần thập phân 2 chữ số (và mở rộng: phần nguyên 2 chữ số, phần thập phân 1 chữ số).',
      progressiveHints: [
        'Gợi ý mở rộng 1: Với yêu cầu phần nguyên 1 chữ số, cố định lần lượt 0; 2; 7 ở phần nguyên rồi hoán đổi 2 thẻ còn lại ở phần thập phân để không bỏ sót.',
        'Gợi ý mở rộng 2: Với yêu cầu mở rộng phần nguyên 2 chữ số (ab,c), chữ số hàng chục (a) có thể là chữ số 0 được không?',
      ],
      expectedProduct:
        'Đặt đúng 3 điểm trên tia số (935 mm; 1 250 mm; 4 800 mm); lập đủ 6 số (0,27; 0,72; 2,07; 2,70; 7,02; 7,20) và 4 số mở rộng (20,7; 27,0; 70,2; 72,0).',
      teacherGuidance:
        'Mời nhóm trình bày chiến lược liệt kê có hệ thống và mở rộng thảo luận chuyển $\\frac{2}{5}$ thành 0,4 hay 0,40 để dẫn sang bài sau.',
      interactiveWidget: 'number-line',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'Chuyển phân số thành phân số thập phân',
      content:
        'Muốn chuyển một phân số thành phân số thập phân, ta nhân (hoặc chia) cả tử số và mẫu số với cùng một số tự nhiên thích hợp để được mẫu số là 10, 100 hoặc 1 000.',
      example: '$\\frac{7}{20} = \\frac{35}{100}$ (× 5); $\\frac{12}{25} = \\frac{48}{100}$ (× 4); $\\frac{4}{125} = \\frac{32}{1\\,000}$ (× 8).',
    },
    {
      stepNumber: 2,
      title: 'Viết đủ các chữ số 0 ở phần thập phân',
      content:
        'Khi chuyển phân số thập phân sang số thập phân hoặc viết theo cách đọc, cần đếm đủ số chữ số ở phần thập phân theo mẫu số 10, 100, 1 000; tuyệt đối không bỏ chữ số 0 đứng ở giữa phần thập phân.',
      example: '$\\frac{39}{1\\,000} = 0,039$ (đủ 3 chữ số thập phân); 0,035 ≠ 0,35 và 4,305 ≠ 4,35.',
    },
    {
      stepNumber: 3,
      title: 'Lập số có hệ thống để không bỏ sót',
      content:
        'Khi lập tất cả các số thập phân từ các thẻ chữ số theo điều kiện cho trước, cần xét lần lượt từng khả năng ở phần nguyên rồi sắp xếp các chữ số còn lại theo thứ tự để đảm bảo không trùng và không bỏ sót.',
      example: 'Từ [7], [0], [2], [,] lập được đủ 6 số dạng a,bc: 0,27; 0,72; 2,07; 2,70; 7,02; 7,20.',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b10t3-1',
      authorName: 'Đại diện trạm Khởi hành & Tăng tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 1: Cặp số nhân nhanh đưa phân số về mẫu 100 hoặc 1 000 (Bài 2 & 3)',
      content:
        'Ghi nhớ 3 cặp nhân quen thuộc: 20 × 5 = 100 nên $\\frac{7}{20} = \\frac{35}{100} = 0,35$; 25 × 4 = 100 nên $\\frac{12}{25} = \\frac{48}{100} = 0,48$; 125 × 8 = 1 000 nên $\\frac{4}{125} = \\frac{32}{1\\,000} = 0,032$.',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Mẹo ghi nhớ 3 cặp thừa số phụ giúp làm cực nhanh dạng bài đổi phân số!',
      createdAt: 'Hoạt động luyện tập',
    },
    {
      id: 'post-b10t3-2',
      authorName: 'Nhóm 1 — Trạm Bứt phá',
      station: 'but-pha',
      methodTitle: 'Cách 2: Hai cách chuyển phân số $\\frac{2}{5}$ thành số thập phân (Mở rộng Bài 3)',
      content:
        'Cách A: nhân cả tử và mẫu với 2 được $\\frac{4}{10} = 0,4$. Cách B: nhân cả tử và mẫu với 20 được $\\frac{40}{100} = 0,40$. Cả hai đều biểu diễn cùng một phân số $\\frac{2}{5}$ — gợi mở tìm hiểu hai số thập phân bằng nhau ở bài sau!',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Kết nối tuyệt vời sang kiến thức "Số thập phân bằng nhau"!',
      createdAt: 'Hoạt động mở rộng',
    },
    {
      id: 'post-b10t3-3',
      authorName: 'Nhóm 2 — Trạm Bứt phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Liệt kê có hệ thống 6 số (và 4 số mở rộng) từ bộ thẻ [7], [0], [2], [,]',
      content:
        'Phần nguyên 1 chữ số (a,bc): cố định a = 0 → 0,27; 0,72; cố định a = 2 → 2,07; 2,70; cố định a = 7 → 7,02; 7,20 (6 số). Mở rộng phần nguyên 2 chữ số (ab,c): vì hàng chục a ≠ 0 nên chỉ có 20,7; 27,0; 70,2; 72,0 (4 số)!',
      stars: 9,
      isMisconception: false,
      teacherComment: 'Rất tỉnh táo khi loại trường hợp hàng chục bằng 0 ở câu mở rộng!',
      createdAt: 'Hoạt động vận dụng',
    },
    {
      id: 'post-b10t3-misconception',
      authorName: 'Tình huống phát hiện lỗi sai (GA Tiết 3 & Biện pháp 4)',
      station: 'khoi-hanh',
      methodTitle: '🤔 Bắt bệnh lỗi sai: Bạn An viết 0,035 thành 0,35 (và 4,305 thành 4,35)',
      content:
        'Bạn An cho rằng "chữ số 0 ở phần thập phân không quan trọng nên có thể bỏ đi", vì vậy bạn viết 0,035 thành 0,35 và nói 4,305 = 4,35. Theo em, bạn An đúng hay sai? Hãy chứng minh bằng cấu tạo hàng!',
      stars: 6,
      isMisconception: true,
      teacherComment:
        'Bạn An sai! Chữ số 0 nằm giữa phần thập phân có vai trò giữ chỗ hàng ($0,035 = \\frac{3}{100} + \\frac{5}{1\\,000}$ khác hẳn $0,35 = \\frac{3}{10} + \\frac{5}{100}$). Chỉ bỏ được chữ số 0 tận cùng bên phải!',
      createdAt: 'Câu hỏi thảo luận GV',
    },
  ],
  practiceQuestions: [
    {
      id: 'b10t3-kh-1',
      station: 'khoi-hanh',
      text: 'Hai cách đọc "Bốn trăm mười lăm phẩy hai" và "Không phẩy chín trăm ba mươi lăm" (Bài 1 SGK) tương ứng với cặp số thập phân nào?',
      type: 'multiple-choice',
      options: ['415,2 và 0,935', '41,52 và 0,935', '415,2 và 9,35', '415,02 và 0,935'],
      correctAnswer: '415,2 và 0,935',
      explanation:
        '"Bốn trăm mười lăm phẩy hai" có phần nguyên 415, phần thập phân 2 → 415,2. "Không phẩy chín trăm ba mươi lăm" có phần nguyên 0, phần thập phân 935 → 0,935.',
      hint: 'Tách rõ phần đọc trước chữ "phẩy" (phần nguyên) và phần đọc sau chữ "phẩy" (phần thập phân).',
      difficulty: 1,
    },
    {
      id: 'b10t3-kh-2',
      station: 'khoi-hanh',
      text: 'Chuyển các phân số $\\frac{7}{20}$ và $\\frac{12}{25}$ thành phân số thập phân có mẫu số 100 (Bài 2 SGK) ta lần lượt được:',
      type: 'multiple-choice',
      options: [
        '$\\frac{35}{100}$ và $\\frac{48}{100}$',
        '$\\frac{14}{100}$ và $\\frac{24}{100}$',
        '$\\frac{35}{100}$ và $\\frac{36}{100}$',
        '$\\frac{70}{100}$ và $\\frac{48}{100}$',
      ],
      correctAnswer: '$\\frac{35}{100}$ và $\\frac{48}{100}$',
      explanation:
        'Nhân cả tử và mẫu của $\\frac{7}{20}$ với 5 được $\\frac{35}{100}$. Nhân cả tử và mẫu của $\\frac{12}{25}$ với 4 được $\\frac{48}{100}$.',
      hint: 'Tìm số nhân với 20 được 100 (là 5) và số nhân với 25 được 100 (là 4).',
      difficulty: 1,
    },
    {
      id: 'b10t3-kh-3',
      station: 'khoi-hanh',
      text: 'Chuyển các phân số thập phân $\\frac{48}{10}$ và $\\frac{125}{100}$ thành số thập phân (Bài 3 SGK) ta lần lượt được:',
      type: 'multiple-choice',
      options: ['4,8 và 1,25', '0,48 và 1,25', '4,8 và 12,5', '48,0 và 1,25'],
      correctAnswer: '4,8 và 1,25',
      explanation:
        'Ta có $\\frac{48}{10} = 4\\frac{8}{10} = 4,8$ (1 chữ số thập phân) và $\\frac{125}{100} = 1\\frac{25}{100} = 1,25$ (2 chữ số thập phân).',
      hint: 'Mẫu số 10 ứng với 1 chữ số thập phân, mẫu số 100 ứng với 2 chữ số thập phân.',
      difficulty: 1,
    },
    {
      id: 'b10t3-tt-1',
      station: 'tang-toc',
      text: 'Số thập phân 3,1416 (Bài 1 SGK) được đọc đúng là:',
      type: 'multiple-choice',
      options: [
        'Ba phẩy một nghìn bốn trăm mười sáu',
        'Ba phẩy mười bốn nghìn mười sáu',
        'Ba trăm mười bốn phẩy mười sáu',
        'Ba mươi mốt phẩy bốn trăm mười sáu',
      ],
      correctAnswer: 'Ba phẩy một nghìn bốn trăm mười sáu',
      explanation:
        'Phần nguyên là 3 (đọc là "Ba"), đến dấu phẩy, rồi đọc phần thập phân 1 416 ("một nghìn bốn trăm mười sáu").',
      hint: 'Đọc phần nguyên là "Ba", đọc "phẩy", rồi đọc cả cụm 1416 như số tự nhiên.',
      difficulty: 2,
    },
    {
      id: 'b10t3-tt-2',
      station: 'tang-toc',
      text: 'Chuyển phân số $\\frac{4}{125}$ thành phân số thập phân (Bài 2) và chuyển $\\frac{39}{1\\,000}$ thành số thập phân (Bài 3) ta lần lượt được:',
      type: 'multiple-choice',
      options: [
        '$\\frac{32}{1\\,000}$ và 0,039',
        '$\\frac{32}{100}$ và 0,039',
        '$\\frac{32}{1\\,000}$ và 0,39',
        '$\\frac{16}{1\\,000}$ và 0,039',
      ],
      correctAnswer: '$\\frac{32}{1\\,000}$ và 0,039',
      explanation:
        'Nhân cả tử và mẫu của $\\frac{4}{125}$ với 8 ta được $\\frac{32}{1\\,000}$. Phân số $\\frac{39}{1\\,000}$ có mẫu 1 000 (3 chữ số 0) nên viết thành số thập phân có 3 chữ số ở phần thập phân là 0,039.',
      hint: 'Kiểm tra 125 × 8 = 1 000, và với $\\frac{39}{1\\,000}$ đừng quên chữ số 0 ở hàng phần mười!',
      difficulty: 2,
    },
    {
      id: 'b10t3-tt-3',
      station: 'tang-toc',
      text: 'Viết phân số $\\frac{7}{20}$ thành một phân số thập phân có mẫu số 1 000 (Mở rộng Bài 2) và chuyển phân số $\\frac{2}{5}$ thành số thập phân (Mở rộng Bài 3):',
      type: 'multiple-choice',
      options: [
        '$\\frac{350}{1\\,000}$ và 0,4',
        '$\\frac{35}{1\\,000}$ và 0,4',
        '$\\frac{350}{1\\,000}$ và 0,25',
        '$\\frac{700}{1\\,000}$ và 0,4',
      ],
      correctAnswer: '$\\frac{350}{1\\,000}$ và 0,4',
      explanation:
        'Ta có $\\frac{7}{20} = \\frac{35}{100} = \\frac{350}{1\\,000}$ (nhân cả tử và mẫu của $\\frac{7}{20}$ với 50). Phân số $\\frac{2}{5} = \\frac{4}{10} = 0,4$.',
      hint: 'Từ $\\frac{7}{20} = \\frac{35}{100}$, nhân thêm cả tử và mẫu với 10 để được mẫu 1 000; còn $\\frac{2}{5}$ nhân cả tử và mẫu với 2.',
      difficulty: 2,
    },
    {
      id: 'b10t3-bp-1',
      station: 'but-pha',
      text: 'Từ bốn thẻ [7], [0], [2] và dấu phẩy [,] (Bài 4 SGK), lập được tất cả bao nhiêu số thập phân có phần nguyên gồm một chữ số và phần thập phân gồm hai chữ số?',
      type: 'multiple-choice',
      options: ['6 số', '4 số', '8 số', '9 số'],
      correctAnswer: '6 số',
      explanation:
        'Cố định lần lượt từng chữ số làm phần nguyên: với 0 ta có 0,27 và 0,72; với 2 ta có 2,07 và 2,70; với 7 ta có 7,02 và 7,20. Có tất cả 2 + 2 + 2 = 6 số thỏa mãn.',
      hint: 'Chữ số 0 hoàn toàn có thể đứng ở phần nguyên (0,27) hoặc tận cùng phần thập phân (2,70)!',
      difficulty: 3,
    },
    {
      id: 'b10t3-bp-2',
      station: 'but-pha',
      text: 'Mở rộng Bài 4 (GA Tiết 3): Từ bốn thẻ [7], [0], [2] và dấu phẩy [,], lập được bao nhiêu số thập phân có phần nguyên gồm hai chữ số và phần thập phân gồm một chữ số?',
      type: 'multiple-choice',
      options: [
        '4 số (20,7 ; 27,0 ; 70,2 ; 72,0)',
        '6 số (gồm cả 02,7 và 07,2)',
        '3 số (27,0 ; 72,0 ; 70,2)',
        '2 số (20,7 và 70,2)',
      ],
      correctAnswer: '4 số (20,7 ; 27,0 ; 70,2 ; 72,0)',
      explanation:
        'Phần nguyên có hai chữ số thì chữ số hàng chục phải khác 0 (chỉ có thể chọn 2 hoặc 7). Với hàng chục là 2 ta lập được 20,7 và 27,0; với hàng chục là 7 ta lập được 70,2 và 72,0 — có tất cả 4 số.',
      hint: 'Chú ý quy tắc viết số tự nhiên ở phần nguyên: chữ số hàng chục có được là 0 không nhỉ?',
      difficulty: 3,
    },
    {
      id: 'b10t3-bp-3',
      station: 'but-pha',
      text: 'Bạn An nói: "Trong số 4,305, chữ số 0 ở phần thập phân không có giá trị nên bỏ đi thành 4,35 vẫn bằng nhau". Nhận định nào sau đây đúng?',
      type: 'multiple-choice',
      options: [
        'An sai, vì $4,305 = 4 + \\frac{3}{10} + \\frac{5}{1\\,000}$ khác $4,35 = 4 + \\frac{3}{10} + \\frac{5}{100}$',
        'An đúng, vì mọi chữ số 0 ở phần thập phân đều bỏ được',
        'An sai, vì 4,305 lớn hơn 4,35',
        'An đúng, vì cả hai số đều có chữ số 4, 3 và 5',
      ],
      correctAnswer: 'An sai, vì $4,305 = 4 + \\frac{3}{10} + \\frac{5}{1\\,000}$ khác $4,35 = 4 + \\frac{3}{10} + \\frac{5}{100}$',
      explanation:
        'Chỉ có thể bỏ chữ số 0 tận cùng bên phải phần thập phân. Ở số 4,305, chữ số 0 giữ chỗ hàng phần trăm để chữ số 5 ở hàng phần nghìn (0,005); nếu bỏ đi thành 4,35 thì 5 nhảy sang hàng phần trăm (0,05) làm giá trị bị sai lệch.',
      hint: 'Hãy phân tích cấu tạo theo hàng của 4,305 và 4,35 để so sánh giá trị chữ số 5 trong hai số.',
      difficulty: 3,
    },
  ],
  passingScore: 75,
  isApprovedByTeacher: true,
};

/**
 * Kịch bản mẫu Bài 14: “Luyện tập chung” — Toán 5, bộ Kết nối tri thức với cuộc sống
 * Bám sát Kế hoạch bài dạy Bài 14 và SGK Toán 5 KNTT trang 51 (cấu tạo hàng, đổi đơn vị đo,
 * bảng cân nặng 1 lít chất lỏng & làm tròn số thập phân, lập số thập phân bé hơn 1).
 */
export const LESSON_14_DECIMAL_REVIEW: DifferentiatedLesson = {
  id: 'bai-14-luyen-tap-chung-so-thap-phan',
  lessonCode: 'Bài 14',
  title: 'Luyện tập chung (Số thập phân)',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 2: Số thập phân',
  objectives: [
    'Viết được số thập phân từ cách biểu diễn theo cấu tạo hàng và xác định đúng giá trị của từng chữ số.',
    'Chuyển đổi được các số đo độ dài, khối lượng, diện tích, dung tích từ dạng nhiều đơn vị về dạng số thập phân với một đơn vị đo và ngược lại.',
    'Làm tròn được số thập phân đến số tự nhiên gần nhất, hàng phần mười hoặc hàng phần trăm; lập đủ các số thập phân thỏa mãn điều kiện trong tình huống thực tế.',
  ],
  centralQuestion:
    'Quan sát cân nặng 1 lít của ba loại chất lỏng: rượu (0,79 kg), nước biển (1,026 kg) và mật ong (1,36 kg). Chất lỏng nào nặng nhất? Nếu làm tròn cân nặng từng chất lỏng đến hàng phần mười hoặc hàng phần trăm thì ta được số nào?',
  contextStory:
    'Trong phòng thí nghiệm Khoa học lớp 5, các bạn nhỏ cân thử 1 lít của ba loại chất lỏng quen thuộc theo bảng số liệu SGK Toán 5 trang 51: 1 lít rượu nặng 0,79 kg; 1 lít nước biển nặng 1,026 kg; 1 lít mật ong nặng 1,36 kg. Cả lớp hãy vận dụng tổng hợp kiến thức Chủ đề 2 để tách hàng, đổi đơn vị, so sánh và làm tròn các số thập phân này nhé!',
  situationItems: [
    {
      id: 'b14-ruou',
      title: 'Rượu (1 lít)',
      location: 'Mẫu thí nghiệm số 1',
      valueLabel: '0,79 kg',
      numericValue: 0.79,
      unit: 'kg',
      imageUrl: '/images/b14-ruou.jpg',
      accentColor: 'sky',
    },
    {
      id: 'b14-nuoc-bien',
      title: 'Nước biển (1 lít)',
      location: 'Mẫu thí nghiệm số 2',
      valueLabel: '1,026 kg',
      numericValue: 1.026,
      unit: 'kg',
      imageUrl: '/images/b14-nuoc-bien.jpg',
      accentColor: 'teal',
    },
    {
      id: 'b14-mat-ong',
      title: 'Mật ong (1 lít)',
      location: 'Mẫu thí nghiệm số 3',
      valueLabel: '1,36 kg',
      numericValue: 1.36,
      unit: 'kg',
      imageUrl: '/images/b14-mat-ong.jpg',
      accentColor: 'amber',
    },
  ],
  stationTasks: {
    'khoi-hanh': {
      station: 'khoi-hanh',
      stationName: 'Trạm Khởi hành',
      subtitle: 'Tách hàng số thập phân & làm tròn từng bước theo mốc số 5',
      corePrompt:
        'Em hãy mở bảng tách hàng của ba số 0,79; 1,026; 1,36 để xác định chữ số hàng phần mười, hàng phần trăm, hàng phần nghìn; sau đó làm tròn cân nặng rượu (0,79 kg) và mật ong (1,36 kg) đến hàng phần mười.',
      progressiveHints: [
        'Gợi ý bước 1: Muốn làm tròn một số thập phân đến hàng phần mười, em cần nhìn vào chữ số đứng ngay bên phải nó — đó là chữ số ở hàng nào?',
        'Gợi ý bước 2: Ở số 0,79 hàng phần trăm là 9; ở số 1,36 hàng phần trăm là 6. Cả 9 và 6 đều lớn hơn hay bé hơn 5?',
        'Gợi ý bước 3: Khi chữ số hàng ngay bên phải từ 5 trở lên, ta cộng thêm 1 vào chữ số hàng cần làm tròn rồi bỏ các chữ số phía sau nhé!',
      ],
      expectedProduct:
        'Tách đúng các hàng của 3 số và làm tròn đến hàng phần mười: 0,79 → 0,8 (kg); 1,36 → 1,4 (kg).',
      teacherGuidance:
        'Nhấn mạnh mẹo gạch chân hàng cần làm tròn và khoanh chữ số ngay bên phải; lưu ý chữ số 0 ở hàng phần mười của 1,026.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng tốc',
      subtitle: 'Sắp xếp cân nặng, làm tròn đến hàng phần trăm & đổi đơn vị đo',
      corePrompt:
        'Nhóm hãy sắp xếp 3 chất lỏng theo thứ tự từ nặng nhất đến nhẹ nhất, làm tròn cân nặng nước biển (1,026 kg) đến hàng phần trăm, đồng thời đổi 1,026 kg và 1,36 kg sang dạng hỗn hợp ki-lô-gam và gam (… kg … g).',
      progressiveHints: [
        'Gợi ý bước 1: Khi so sánh 1,026 và 1,36 (cùng phần nguyên là 1), nhóm hãy so sánh hàng phần mười (0 và 3) trước khi nhìn số lượng chữ số!',
        'Gợi ý bước 2: Để làm tròn 1,026 đến hàng phần trăm (chữ số 2), em đối chiếu chữ số hàng phần nghìn đứng ngay bên phải (chữ số 6) với số 5.',
        'Gợi ý bước 3: Vì 1 kg = 1 000 g nên hãy viết 1,36 kg thành 1,360 kg trước khi tách sang gam nhé!',
      ],
      expectedProduct:
        'Thứ tự: 1,36 kg > 1,026 kg > 0,79 kg; làm tròn 1,026 → 1,03 (kg); đổi đơn vị: 1,026 kg = 1 kg 26 g; 1,36 kg = 1 kg 360 g.',
      teacherGuidance:
        'Gợi mở để HS tự tránh bẫy viết 1,36 kg thành 1 kg 36 g và bảo vệ lý do 1,36 > 1,026.',
      interactiveWidget: 'symbol-compare',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt phá',
      subtitle: 'Định vị trên tia số, kiểm chứng đổi gam & lập tất cả số thập phân bé hơn 1',
      corePrompt:
        'Nhóm đặt 0,79; 1,026; 1,36 lên tia số để kiểm chứng kết quả làm tròn đến số tự nhiên gần nhất, rồi giải thử thách SGK (Bài 4): từ năm thẻ [5], [1], [7], [0], [,], lập tất cả các số thập phân bé hơn 1 và giải thích cách tìm không bỏ sót.',
      progressiveHints: [
        'Gợi ý mở rộng 1: Một số thập phân bé hơn 1 thì phần nguyên của nó bắt buộc phải là chữ số nào?',
        'Gợi ý mở rộng 2: Sau khi đặt chữ số 0 ở phần nguyên và dấu phẩy (0,…), còn lại ba thẻ [1], [5], [7] xếp vào 3 hàng phần thập phân. Hãy cố định từng chữ số ở hàng phần mười rồi hoán đổi hai chữ số còn lại!',
      ],
      expectedProduct:
        'Đặt đúng 3 điểm trên tia số (cả ba đều gần mốc 1 kg nhất); lập đủ 6 số bé hơn 1: 0,157; 0,175; 0,517; 0,571; 0,715; 0,751.',
      teacherGuidance:
        'Mời nhóm trình bày chiến lược lập số có hệ thống ở Bước 4 và mở rộng câu hỏi làm tròn đường chéo ti vi 32 inch = 81,28 cm.',
      interactiveWidget: 'number-line',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'Viết số thập phân theo cấu tạo hàng',
      content:
        'Viết lần lượt các hàng từ lớn đến bé; nếu một hàng ở giữa khuyết đơn vị thì bắt buộc ghi chữ số 0 giữ chỗ để không làm thay đổi giá trị các chữ số còn lại.',
      example: 'Không đơn vị, hai mươi lăm phần nghìn → 0,025; Một nghìn đơn vị, bảy mươi mốt phần nghìn → 1 000,071.',
    },
    {
      stepNumber: 2,
      title: 'Đổi đơn vị đo đại lượng hai chiều',
      content:
        'Xác định chính xác mối quan hệ giữa hai đơn vị đo: 1 m = 100 cm; 1 cm² = 100 mm² (diện tích liên tiếp hơn kém 100 lần); 1 kg = 1 000 g; 1 l = 1 000 ml.',
      example: '4 cm² 6 mm² = 4,06 cm²; 2,35 m = 2 m 35 cm = 235 cm; 4,75 kg = 4 kg 750 g = 4 750 g.',
    },
    {
      stepNumber: 3,
      title: 'Làm tròn số thập phân theo mốc số 5',
      content:
        'Xác định hàng cần làm tròn rồi xét chữ số đứng ngay bên phải nó: bé hơn 5 (0; 1; 2; 3; 4) thì giữ nguyên; từ 5 trở lên (5; 6; 7; 8; 9) thì cộng thêm 1 vào hàng làm tròn và bỏ các chữ số phía sau.',
      example: '1,026 → 1,03 (hàng phần trăm, vì 6 ≥ 5); 0,07085 → 0,07 (hàng phần trăm, vì hàng phần nghìn là 0 < 5).',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b14-1',
      authorName: 'Đại diện trạm Khởi hành',
      station: 'khoi-hanh',
      methodTitle: 'Cách 1: Xác định hàng làm tròn bằng quy tắc "Mốc số 5"',
      content:
        'Gạch chân hàng cần làm tròn rồi khoanh chữ số ngay bên phải: 0,79 (hàng phần trăm 9 ≥ 5) → 0,8; 1,36 (hàng phần trăm 6 ≥ 5) → 1,4; 1,026 làm tròn đến hàng phần trăm (hàng phần nghìn 6 ≥ 5) → 1,03.',
      stars: 6,
      isMisconception: false,
      teacherComment: 'Cách đánh dấu rõ ràng giúp tránh nhầm sang các hàng xa hơn!',
      createdAt: 'Hoạt động luyện tập',
    },
    {
      id: 'post-b14-2',
      authorName: 'Nhóm 1 — Trạm Tăng tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 2: Đổi sang đơn vị gam (g) để kiểm chứng so sánh và tách đơn vị',
      content:
        'Vì 1 kg = 1 000 g nên: Rượu 0,79 kg = 790 g; Nước biển 1,026 kg = 1 026 g = 1 kg 26 g; Mật ong 1,36 kg = 1 360 g = 1 kg 360 g. Ta thấy ngay 1 360 g > 1 026 g > 790 g nên mật ong nặng nhất!',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Kết hợp rất khéo kiến thức đổi đơn vị đo khối lượng với so sánh số thập phân!',
      createdAt: 'Hoạt động luyện tập',
    },
    {
      id: 'post-b14-3',
      authorName: 'Nhóm 2 — Trạm Bứt phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Chiến lược lập đủ 6 số thập phân bé hơn 1 từ 5 thẻ [5], [1], [7], [0], [,]',
      content:
        'Vì số cần tìm bé hơn 1 nên phần nguyên bắt buộc là 0. Chọn lần lượt chữ số hàng phần mười là 1, 5 hoặc 7 rồi đổi chỗ 2 chữ số còn lại: 0,157; 0,175; 0,517; 0,571; 0,715; 0,751 — có tất cả 6 số!',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Lập luận ngắn gọn, chặt chẽ, chứng minh được không thể có số thứ 7!',
      createdAt: 'Hoạt động vận dụng',
    },
    {
      id: 'post-b14-misconception',
      authorName: 'Tình huống gợi mở thảo luận',
      station: 'tang-toc',
      methodTitle: '🤔 Thử tài bắt bệnh lỗi sai: 4,75 kg = 4 kg 75 g và 4 cm² 6 mm² = 4,6 cm² (!?)',
      content:
        'Trong bài đổi đơn vị đo, bạn Nam viết 4,75 kg = 4 kg 75 g, còn bạn Hoa viết 4 cm² 6 mm² = 4,6 cm². Theo các em, hai bạn đã nhầm ở điểm quan trọng nào về mối quan hệ giữa các đơn vị đo?',
      stars: 5,
      isMisconception: true,
      teacherComment:
        'Vì 1 kg = 1 000 g nên 4,75 kg = 4,750 kg = 4 kg 750 g (không phải 75 g). Vì 1 cm² = 100 mm² nên 4 cm² 6 mm² = $4\\frac{6}{100}$ cm² = 4,06 cm² (không phải 4,6 cm²)!',
      createdAt: 'Câu hỏi thảo luận GV',
    },
  ],
  practiceQuestions: [
    {
      id: 'b14-kh-1',
      station: 'khoi-hanh',
      text: 'Số thập phân gồm "Ba chục, bảy đơn vị, ba phần mười, sáu phần trăm, bốn phần nghìn" viết là:',
      type: 'multiple-choice',
      options: ['37,364', '373,64', '37,463', '3,7364'],
      correctAnswer: '37,364',
      explanation:
        'Phần nguyên gồm 3 chục, 7 đơn vị là 37; phần thập phân gồm 3 phần mười, 6 phần trăm, 4 phần nghìn là 364. Số cần tìm là 37,364.',
      hint: 'Ghép phần nguyên trước dấu phẩy rồi ghép lần lượt phần mười, phần trăm, phần nghìn sau dấu phẩy.',
      difficulty: 1,
    },
    {
      id: 'b14-kh-2',
      station: 'khoi-hanh',
      text: 'Viết số đo 3 m 45 cm dưới dạng số thập phân có đơn vị mét (m) ta được:',
      type: 'multiple-choice',
      options: ['3,45 m', '3,045 m', '34,5 m', '0,345 m'],
      correctAnswer: '3,45 m',
      explanation:
        'Vì 1 m = 100 cm nên 45 cm = $\\frac{45}{100}$ m = 0,45 m. Do đó 3 m 45 cm = $3\\frac{45}{100}$ m = 3,45 m.',
      hint: '1 m bằng 100 cm nên 45 cm ứng với $\\frac{45}{100}$ m.',
      difficulty: 1,
    },
    {
      id: 'b14-kh-3',
      station: 'khoi-hanh',
      text: 'Biết 1 lít dầu ăn nặng 0,9 kg và 1 lít thủy ngân nặng 13,56 kg. Làm tròn hai số đo này đến số tự nhiên gần nhất ta lần lượt được:',
      type: 'multiple-choice',
      options: ['1 kg và 14 kg', '0 kg và 13 kg', '1 kg và 13 kg', '0 kg và 14 kg'],
      correctAnswer: '1 kg và 14 kg',
      explanation:
        'Làm tròn đến số tự nhiên gần nhất ta xét chữ số hàng phần mười: 0,9 có hàng phần mười là 9 ≥ 5 nên làm tròn lên 1; 13,56 có hàng phần mười là 5 ≥ 5 nên làm tròn lên 14.',
      hint: 'Xem chữ số ngay sau dấu phẩy (9 và 5) rồi đối chiếu với mốc số 5 nhé!',
      difficulty: 1,
    },
    {
      id: 'b14-tt-1',
      station: 'tang-toc',
      text: 'Viết hai số thập phân gồm: "Không đơn vị, hai mươi lăm phần nghìn" và "Một nghìn đơn vị, bảy mươi mốt phần nghìn":',
      type: 'multiple-choice',
      options: [
        '0,025 và 1 000,071',
        '0,25 và 1 000,71',
        '0,025 và 100,071',
        '0,0025 và 1 000,071',
      ],
      correctAnswer: '0,025 và 1 000,071',
      explanation:
        'Phần nghìn ứng với 3 chữ số ở phần thập phân: 25 phần nghìn = 025 (hàng phần mười là 0) nên viết 0,025; 71 phần nghìn = 071 nên viết 1 000,071.',
      hint: 'Cả hai số đều là "phần nghìn" nên phần thập phân phải có đủ 3 chữ số, đừng quên chữ số 0 giữ chỗ ở hàng phần mười!',
      difficulty: 2,
    },
    {
      id: 'b14-tt-2',
      station: 'tang-toc',
      text: 'Cặp chuyển đổi đơn vị đo nào sau đây đúng hoàn toàn?',
      type: 'multiple-choice',
      options: [
        '4 cm² 6 mm² = 4,06 cm² và 518 ml = 0,518 l',
        '4 cm² 6 mm² = 4,6 cm² và 518 ml = 0,518 l',
        '4 cm² 6 mm² = 4,06 cm² và 518 ml = 5,18 l',
        '4 cm² 6 mm² = 4,006 cm² và 518 ml = 0,518 l',
      ],
      correctAnswer: '4 cm² 6 mm² = 4,06 cm² và 518 ml = 0,518 l',
      explanation:
        'Vì 1 cm² = 100 mm² nên 4 cm² 6 mm² = $4\\frac{6}{100}$ cm² = 4,06 cm². Vì 1 l = 1 000 ml nên 518 ml = $\\frac{518}{1\\,000}$ l = 0,518 l.',
      hint: 'Nhớ 1 cm² = 100 mm² (2 chữ số thập phân) và 1 l = 1 000 ml (3 chữ số thập phân).',
      difficulty: 2,
    },
    {
      id: 'b14-tt-3',
      station: 'tang-toc',
      text: 'Đổi số đo 2,35 m ra mét, xăng-ti-mét và đổi 4,75 kg ra ki-lô-gam, gam ta được:',
      type: 'multiple-choice',
      options: [
        '2 m 35 cm (= 235 cm) và 4 kg 750 g (= 4 750 g)',
        '2 m 35 cm (= 235 cm) và 4 kg 75 g (= 4 075 g)',
        '2 m 350 cm (= 2 350 cm) và 4 kg 750 g (= 4 750 g)',
        '2 m 3,5 cm (= 23,5 cm) và 4 kg 750 g (= 4 750 g)',
      ],
      correctAnswer: '2 m 35 cm (= 235 cm) và 4 kg 750 g (= 4 750 g)',
      explanation:
        'Ta có 2,35 m = $2\\frac{35}{100}$ m = 2 m 35 cm = 235 cm (vì 1 m = 100 cm). Tương tự 4,75 kg = 4,750 kg = $4\\frac{750}{1\\,000}$ kg = 4 kg 750 g = 4 750 g (vì 1 kg = 1 000 g).',
      hint: 'Viết 4,75 kg thành 4,750 kg trước khi tách sang gam (g) để tránh nhầm thành 75 g!',
      difficulty: 2,
    },
    {
      id: 'b14-bp-1',
      station: 'but-pha',
      text: 'Biết 1 lít nước biển nặng 1,026 kg và 1 lít hi-đrô lỏng nặng 0,07085 kg. Làm tròn hai số đo này đến hàng phần trăm ta lần lượt được:',
      type: 'multiple-choice',
      options: ['1,03 kg và 0,07 kg', '1,02 kg và 0,07 kg', '1,03 kg và 0,08 kg', '1,0 kg và 0,1 kg'],
      correctAnswer: '1,03 kg và 0,07 kg',
      explanation:
        'Để làm tròn đến hàng phần trăm ta xét chữ số hàng phần nghìn: ở 1,026 chữ số phần nghìn là 6 ≥ 5 nên làm tròn lên 1,03; ở 0,07085 chữ số phần nghìn là 0 < 5 nên giữ nguyên thành 0,07.',
      hint: 'Với 0,07085, chữ số đứng ngay sau hàng phần trăm (chữ số 7) là chữ số 0 — chỉ xét đúng hàng kế tiếp, không nhìn sang chữ số 8!',
      difficulty: 3,
    },
    {
      id: 'b14-bp-2',
      station: 'but-pha',
      text: 'Hoa đo đường chéo chiếc ti vi 32 inch được kết quả 81,28 cm. Làm tròn 81,28 cm đến số tự nhiên gần nhất và đến hàng phần mười lần lượt được:',
      type: 'multiple-choice',
      options: ['81 cm và 81,3 cm', '82 cm và 81,3 cm', '81 cm và 81,2 cm', '81 cm và 81,28 cm'],
      correctAnswer: '81 cm và 81,3 cm',
      explanation:
        'Làm tròn đến số tự nhiên gần nhất: hàng phần mười là 2 < 5 nên giữ nguyên 81 cm. Làm tròn đến hàng phần mười: hàng phần trăm là 8 ≥ 5 nên cộng 1 vào hàng phần mười, được 81,3 cm.',
      hint: 'Mỗi yêu cầu làm tròn cần kiểm tra một hàng khác nhau: hàng phần mười (2) và hàng phần trăm (8).',
      difficulty: 3,
    },
    {
      id: 'b14-bp-3',
      station: 'but-pha',
      text: 'Từ năm thẻ [5], [1], [7], [0] và dấu phẩy [,], lập được bao nhiêu số thập phân bé hơn 1, và số lớn nhất trong các số lập được là số nào?',
      type: 'multiple-choice',
      options: [
        '6 số; số lớn nhất là 0,751',
        '6 số; số lớn nhất là 0,715',
        '8 số; số lớn nhất là 0,751',
        '4 số; số lớn nhất là 0,571',
      ],
      correctAnswer: '6 số; số lớn nhất là 0,751',
      explanation:
        'Vì số bé hơn 1 nên phần nguyên phải là 0. Xếp 3 chữ số 1, 5, 7 vào phần thập phân ta lập được đúng 6 số: 0,157; 0,175; 0,517; 0,571; 0,715; 0,751. Số lớn nhất là 0,751.',
      hint: 'Số thập phân bé hơn 1 bắt đầu bằng "0,". Muốn được số lớn nhất hãy xếp ba chữ số 7, 5, 1 theo thứ tự giảm dần sau dấu phẩy.',
      difficulty: 3,
    },
  ],
  passingScore: 75,
  isApprovedByTeacher: true,
};

export const SAMPLE_LESSONS: DifferentiatedLesson[] = [
  applyBtEnrichment(LESSON_21_DECIMAL_COMPARE),
  applyBtEnrichment(LESSON_10_T1_DECIMAL_CONCEPT),
  applyBtEnrichment(LESSON_10_T2_PLACE_VALUE_READ_WRITE),
  applyBtEnrichment(LESSON_10_T3_DECIMAL_PRACTICE),
  applyBtEnrichment(LESSON_14_DECIMAL_REVIEW),
  LESSON_19_ROUNDING_DECIMALS,
  LESSON_22_ADDING_DECIMALS,
];

export const INITIAL_STUDENTS_5A: Student[] = [
  // Trạm Khởi hành (7 HS)
  { id: 'hs-01', name: 'Nguyễn Minh An', avatar: '🐼', groupTable: 'Tổ 1', station: 'khoi-hanh', status: 'working', stars: 6, xp: 80, badges: ['effort'], hintsUsed: 1, completedExercises: 2 },
  { id: 'hs-02', name: 'Trần Bảo Châu', avatar: '🐰', groupTable: 'Tổ 1', station: 'khoi-hanh', status: 'need-hint', stars: 5, xp: 65, badges: [], hintsUsed: 2, completedExercises: 1 },
  { id: 'hs-03', name: 'Lê Hoàng Dũng', avatar: '🐻', groupTable: 'Tổ 2', station: 'khoi-hanh', status: 'struggling', stars: 4, xp: 50, badges: ['effort'], hintsUsed: 2, completedExercises: 1 },
  { id: 'hs-04', name: 'Phạm Ngọc Hân', avatar: '🐱', groupTable: 'Tổ 2', station: 'khoi-hanh', status: 'working', stars: 6, xp: 75, badges: ['teamwork'], hintsUsed: 1, completedExercises: 2 },
  { id: 'hs-05', name: 'Vũ Tuấn Kiệt', avatar: '🐶', groupTable: 'Tổ 3', station: 'khoi-hanh', status: 'completed', stars: 8, xp: 95, badges: ['effort'], hintsUsed: 1, completedExercises: 3 },
  { id: 'hs-06', name: 'Đặng Phương Linh', avatar: '🐨', groupTable: 'Tổ 4', station: 'khoi-hanh', status: 'working', stars: 5, xp: 70, badges: [], hintsUsed: 1, completedExercises: 2 },

  // Trạm Tăng tốc (11 HS)
  { id: 'hs-07', name: 'Hoàng Gia Bảo', avatar: '🦊', groupTable: 'Tổ 1', station: 'tang-toc', status: 'completed', stars: 9, xp: 120, badges: ['explain'], hintsUsed: 0, completedExercises: 3 },
  { id: 'hs-08', name: 'Bùi Khánh Chi', avatar: '🐹', groupTable: 'Tổ 1', station: 'tang-toc', status: 'working', stars: 8, xp: 105, badges: ['teamwork'], hintsUsed: 0, completedExercises: 2 },
  { id: 'hs-09', name: 'Đỗ Minh Đức', avatar: '🐯', groupTable: 'Tổ 1', station: 'tang-toc', status: 'working', stars: 7, xp: 95, badges: [], hintsUsed: 1, completedExercises: 2 },
  { id: 'hs-10', name: 'Ngô Thanh Hà', avatar: '🐸', groupTable: 'Tổ 2', station: 'tang-toc', status: 'completed', stars: 10, xp: 130, badges: ['explain', 'teamwork'], hintsUsed: 0, completedExercises: 4 },
  { id: 'hs-11', name: 'Dương Quốc Hưng', avatar: '🦁', groupTable: 'Tổ 2', station: 'tang-toc', status: 'need-hint', stars: 7, xp: 90, badges: [], hintsUsed: 1, completedExercises: 2 },
  { id: 'hs-12', name: 'Lý Mai Hương', avatar: '🦄', groupTable: 'Tổ 3', station: 'tang-toc', status: 'completed', stars: 9, xp: 115, badges: ['teamwork'], hintsUsed: 0, completedExercises: 3 },
  { id: 'hs-13', name: 'Trịnh Nam Khánh', avatar: '🐵', groupTable: 'Tổ 3', station: 'tang-toc', status: 'working', stars: 8, xp: 100, badges: [], hintsUsed: 0, completedExercises: 2 },
  { id: 'hs-14', name: 'Đinh Thảo My', avatar: '🐥', groupTable: 'Tổ 3', station: 'tang-toc', status: 'completed', stars: 9, xp: 125, badges: ['explain'], hintsUsed: 0, completedExercises: 3 },
  { id: 'hs-15', name: 'Phan Hải Nam', avatar: '🐧', groupTable: 'Tổ 4', station: 'tang-toc', status: 'working', stars: 7, xp: 95, badges: [], hintsUsed: 0, completedExercises: 2 },
  { id: 'hs-16', name: 'Võ Bảo Ngọc', avatar: '🦋', groupTable: 'Tổ 4', station: 'tang-toc', status: 'completed', stars: 10, xp: 135, badges: ['sharp'], hintsUsed: 0, completedExercises: 4 },

  // Trạm Bứt phá (6 HS)
  { id: 'hs-17', name: 'Nguyễn Minh Khôi', avatar: '🦅', groupTable: 'Tổ 1', station: 'but-pha', status: 'completed', stars: 14, xp: 180, badges: ['creative', 'explain'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-18', name: 'Trần Tuệ Lâm', avatar: '🦉', groupTable: 'Tổ 2', station: 'but-pha', status: 'completed', stars: 15, xp: 195, badges: ['creative', 'sharp'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-19', name: 'Lê Đăng Khoa', avatar: '🐬', groupTable: 'Tổ 2', station: 'but-pha', status: 'working', stars: 12, xp: 155, badges: ['creative'], hintsUsed: 0, completedExercises: 4 },
  { id: 'hs-20', name: 'Phạm Hà Phương', avatar: '🦢', groupTable: 'Tổ 3', station: 'but-pha', status: 'completed', stars: 13, xp: 170, badges: ['sharp', 'teamwork'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-21', name: 'Hoàng Thiên Phúc', avatar: '🦖', groupTable: 'Tổ 4', station: 'but-pha', status: 'completed', stars: 14, xp: 175, badges: ['creative'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-22', name: 'Vũ Quỳnh Anh', avatar: '🐿️', groupTable: 'Tổ 4', station: 'but-pha', status: 'working', stars: 11, xp: 145, badges: ['explain'], hintsUsed: 0, completedExercises: 4 },
];
