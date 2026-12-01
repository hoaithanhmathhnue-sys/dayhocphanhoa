import type { DifferentiatedLesson, Student } from '../types/education';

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
      stationName: 'Trạm Khởi Hành',
      subtitle: 'Khám phá trực quan qua bảng tách phần nguyên & phần thập phân',
      corePrompt:
        'Em hãy quan sát chiều dài 3 cây cầu (2,29 km; 3,5 km; 2,75 km), điền phần nguyên của từng số vào bảng trực quan và cho biết cây cầu nào dài nhất.',
      progressiveHints: [
        'Gợi ý bước 1: Em hãy nhìn chữ số đứng TRƯỚC dấu phẩy của ba số 2,29; 3,5 và 2,75. Phần nguyên của mỗi số là bao nhiêu?',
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
      stationName: 'Trạm Tăng Tốc',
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
      stationName: 'Trạm Bứt Phá',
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
        'Mời nhóm đăng các cách giải khác nhau lên Bức tường Đa Cách Giải để dẫn dắt Bước 4 cho cả lớp.',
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
      authorName: 'Đại diện Trạm Khởi Hành & Tăng Tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 1: So sánh phần nguyên rồi đến hàng phần mười',
      content:
        'Ta thấy 3,5 có phần nguyên là 3; còn 2,29 và 2,75 có phần nguyên là 2. Vì 3 > 2 nên 3,5 lớn nhất (Cầu An Đông dài nhất). So sánh tiếp 2,75 và 2,29 có hàng phần mười 7 > 2 nên 2,75 > 2,29.',
      stars: 6,
      isMisconception: false,
      teacherComment: 'Nhanh gọn, đi thẳng vào quy tắc trọng tâm của bài học!',
      createdAt: 'Hoạt động Khám phá',
    },
    {
      id: 'post-b21-2',
      authorName: 'Nhóm 1 — Trạm Bứt Phá',
      station: 'but-pha',
      methodTitle: 'Cách 2: Chuyển đổi đơn vị từ ki-lô-mét (km) sang mét (m)',
      content:
        'Đổi: 2,29 km = 2290 m; 3,5 km = 3500 m; 2,75 km = 2750 m. Vì 3500 m > 2750 m > 2290 m nên Cầu An Đông (3,5 km) dài nhất, tiếp đến là Cầu Cần Thơ (2,75 km) và Cầu Long Biên (2,29 km).',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Liên hệ rất tốt với kiến thức đổi đơn vị đo độ dài và so sánh số tự nhiên!',
      createdAt: 'Hoạt động Khám phá',
    },
    {
      id: 'post-b21-3',
      authorName: 'Nhóm 2 — Trạm Bứt Phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Biểu diễn vị trí ba số trên trục số',
      content:
        'Trên tia số từ 2 km đến 4 km: điểm 2,29 và 2,75 nằm trong khoảng từ 2 đến 3; còn điểm 3,5 nằm ở chính giữa 3 và 4 (xa nhất về phía bên phải) nên 3,5 là số lớn nhất.',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Cách biểu diễn trực quan tuyệt vời giúp nhìn thấy ngay độ lớn của các số!',
      createdAt: 'Hoạt động Khám phá',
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
      text: 'Sắp xếp các số thập phân 7,38; 7,8; 7,309; 7,39 theo thứ tự từ BÉ đến LỚN:',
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
      text: 'Trong giải chạy 60 m lớp 5A: Hùng chạy hết 9,42 giây; Minh hết 9,38 giây; Khoa hết 9,4 giây. Bạn nào chạy NHANH NHẤT (về đích đầu tiên)?',
      type: 'multiple-choice',
      options: ['Bạn Hùng (9,42 giây)', 'Bạn Minh (9,38 giây)', 'Bạn Khoa (9,4 giây)', 'Hùng và Khoa bằng nhau'],
      correctAnswer: 'Bạn Minh (9,38 giây)',
      explanation:
        'Cẩn thận bẫy thực tế! Trong thi chạy cùng quãng đường, ai hết ÍT thời gian hơn thì người đó chạy NHANH hơn. Ta có 9,38 < 9,40 < 9,42 nên bạn Minh (9,38 giây) về đích đầu tiên!',
      hint: 'Trong cuộc thi chạy, người về nhất là người có số giây lớn nhất hay bé nhất nhỉ?',
      difficulty: 3,
    },
    {
      id: 'b21-bp-3',
      station: 'but-pha',
      text: 'Có bao nhiêu số thập phân có HAI chữ số ở phần thập phân mà lớn hơn 2,5 và bé hơn 2,6?',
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
      stationName: 'Trạm Khởi Hành',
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
      stationName: 'Trạm Tăng Tốc',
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
      stationName: 'Trạm Bứt Phá',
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
      authorName: 'Đại diện Trạm Tăng Tốc',
      station: 'tang-toc',
      methodTitle: 'Mẹo nhớ nhanh "Mốc số 5"',
      content: 'Cứ xác định hàng cần giữ lại, khoanh tròn chữ số đứng ngay bên phải nó: dưới 5 giữ nguyên, từ 5 trở lên cộng 1!',
      stars: 5,
      createdAt: 'Hoạt động Khám phá',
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
      stationName: 'Trạm Khởi Hành',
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
      stationName: 'Trạm Tăng Tốc',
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
      stationName: 'Trạm Bứt Phá',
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
 * Kịch bản mẫu Bài 10: “Khái niệm số thập phân” — Toán 5, bộ Kết nối tri thức với cuộc sống
 * Tổng hợp chuẩn xác từ Kế hoạch bài dạy Bài 10 (Tiết 1, 2, 3), SGK Toán 5 KNTT trang 32–37
 * và ví dụ kiểm tra đánh giá Biện pháp 4.
 */
export const LESSON_10_DECIMAL_CONCEPT: DifferentiatedLesson = {
  id: 'bai-10-khai-niem-so-thap-phan',
  lessonCode: 'Bài 10',
  title: 'Khái niệm số thập phân',
  textbook: 'Toán 5 — Kết nối tri thức với cuộc sống',
  topic: 'Chủ đề 2: Số thập phân',
  objectives: [
    'Nhận biết được số thập phân thông qua việc chuyển đổi phân số thập phân, hỗn số có chứa phân số thập phân và số đo đại lượng (độ dài, khối lượng, dung tích).',
    'Xác định đúng phần nguyên, phần thập phân, hàng và giá trị của từng chữ số trong số thập phân (đến hàng phần nghìn); đọc và viết đúng số thập phân.',
    'Vận dụng chuyển đổi phân số thành phân số thập phân, viết số thập phân và lập đủ các số thập phân thỏa mãn điều kiện trong tình huống thực tế.',
  ],
  centralQuestion:
    'Từ các số đo 60 cm (6/10 m), 125 cm (1 25/100 m) và 172 mm (172/1 000 m), ta viết chúng thành số thập phân 0,6 m; 1,25 m; 0,172 m như thế nào? Phần nguyên, phần thập phân và giá trị từng chữ số của mỗi số là gì?',
  contextStory:
    'Trong giờ trải nghiệm Toán 5, Rô-bốt nhờ các bạn về nhà đo độ dài một số đồ vật quen thuộc: Việt đo chiều rộng mặt bàn được 60 cm, Mi đo chiều dài chiếc bàn được 125 cm, còn Nam đo chiều dài quyển sổ nhật kí được 172 mm. Rô-bốt muốn cả lớp đổi các số đo trên về đơn vị mét và viết dưới dạng số thập phân.',
  situationItems: [
    {
      id: 'b10-mat-ban',
      title: 'Chiều rộng mặt bàn (Việt đo)',
      location: '60 cm = 6/10 m',
      valueLabel: '0,6 m',
      numericValue: 0.6,
      unit: 'm',
      imageUrl: '/images/b10-mat-ban.jpg',
      accentColor: 'teal',
    },
    {
      id: 'b10-chiec-ban',
      title: 'Chiều dài chiếc bàn (Mi đo)',
      location: '125 cm = 1 25/100 m',
      valueLabel: '1,25 m',
      numericValue: 1.25,
      unit: 'm',
      imageUrl: '/images/b10-chiec-ban.jpg',
      accentColor: 'amber',
    },
    {
      id: 'b10-so-nhat-ki',
      title: 'Chiều dài sổ nhật kí (Nam đo)',
      location: '172 mm = 172/1 000 m',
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
      stationName: 'Trạm Khởi Hành',
      subtitle: 'Nhận biết dấu phẩy, tách phần nguyên & các hàng phần thập phân trực quan',
      corePrompt:
        'Em hãy quan sát ba số thập phân 0,6 m; 1,25 m; 0,172 m trên Bảng Tách Hàng, xác định phần nguyên (trước dấu phẩy) và từng hàng phần thập phân (sau dấu phẩy), sau đó luyện đọc to cả ba số thập phân đó.',
      progressiveHints: [
        'Gợi ý bước 1: Dấu phẩy chia mỗi số thập phân thành hai phần. Những chữ số bên TRÁI dấu phẩy thuộc phần nguyên, những chữ số bên PHẢI dấu phẩy thuộc phần thập phân.',
        'Gợi ý bước 2: Từ dấu phẩy đi sang phải, các hàng lần lượt là: hàng phần mười (chữ số thứ nhất), hàng phần trăm (chữ số thứ hai), hàng phần nghìn (chữ số thứ ba).',
        'Gợi ý bước 3: Muốn đọc số thập phân, ta đọc phần nguyên trước, đọc "phẩy", rồi đọc phần thập phân từ trái sang phải (đọc đầy đủ cả chữ số 0 nếu có).',
      ],
      expectedProduct:
        'Tách đúng phần nguyên và từng hàng phần thập phân của 0,6; 1,25; 0,172; đọc đúng: không phẩy sáu; một phẩy hai mươi lăm; không phẩy một trăm bảy mươi hai.',
      teacherGuidance:
        'Mời HS chạm tách từng số trên Bảng Tách Hàng để quan sát đủ 4 cột Phần nguyên – Phần mười – Phần trăm – Phần nghìn; nhấn mạnh vai trò phân cách của dấu phẩy.',
      interactiveWidget: 'place-value-table',
    },
    'tang-toc': {
      station: 'tang-toc',
      stationName: 'Trạm Tăng Tốc',
      subtitle: 'Liên hệ phân số thập phân ↔ số thập phân, nêu giá trị chữ số & sắp xếp số đo',
      corePrompt:
        'Nhóm hãy giải thích mối liên hệ giữa mẫu số của phân số thập phân (10; 100; 1 000) với số chữ số ở phần thập phân của 0,6; 1,25; 0,172; nêu giá trị chữ số 2 trong 1,25 và 0,172, rồi sắp xếp 3 đồ vật từ dài nhất đến ngắn nhất.',
      progressiveHints: [
        'Gợi ý bước 1: Hãy đếm số chữ số 0 ở mẫu số của 6/10; 25/100; 172/1 000 rồi đối chiếu với số chữ số đứng sau dấu phẩy của 0,6; 1,25; 0,172.',
        'Gợi ý bước 2: Chữ số 2 trong 1,25 đứng ngay sau dấu phẩy (hàng phần mười), còn chữ số 2 trong 0,172 đứng ở vị trí thứ ba sau dấu phẩy — mỗi vị trí có giá trị khác nhau như thế nào?',
        'Gợi ý bước 3: Khi sắp xếp độ dài 3 đồ vật từ dài nhất đến ngắn nhất, hãy so sánh kỹ 0,6 m (= 60 cm) với 0,172 m (= 17,2 cm) nhé!',
      ],
      expectedProduct:
        'Nhận ra mẫu số 10, 100, 1 000 ứng với 1, 2, 3 chữ số ở phần thập phân; giá trị chữ số 2 lần lượt là 2/10 (0,2) và 2/1 000 (0,002); thứ tự: 1,25 m > 0,6 m > 0,172 m.',
      teacherGuidance:
        'Khuyến khích HS giải thích bằng lời quy luật số chữ số 0 ở mẫu số và bảo vệ lập luận vì sao 0,6 m dài hơn 0,172 m.',
      interactiveWidget: 'symbol-compare',
    },
    'but-pha': {
      station: 'but-pha',
      stationName: 'Trạm Bứt Phá',
      subtitle: 'Biểu diễn trên tia số, kiểm chứng đổi đơn vị & lập số từ thẻ chữ số',
      corePrompt:
        'Nhóm hãy đặt ba số 0,172; 0,6; 1,25 lên trục số, kiểm chứng bằng cách đổi sang mi-li-mét, sau đó giải thử thách SGK (Bài 4): từ bốn thẻ [7], [0], [2], [,] lập TẤT CẢ các số thập phân có phần nguyên 1 chữ số và phần thập phân 2 chữ số (nêu cách lập không bỏ sót).',
      progressiveHints: [
        'Gợi ý mở rộng 1: Trên tia số từ 0 đến 2, số nào bé hơn 0,5? Số nào nằm giữa 0,5 và 1? Số nào lớn hơn 1?',
        'Gợi ý mở rộng 2: Để không bỏ sót khi lập số từ thẻ 7, 0, 2 và dấu phẩy, nhóm hãy cố định lần lượt từng chữ số (0; 2; 7) ở phần nguyên rồi hoán đổi hai chữ số còn lại ở phần thập phân.',
      ],
      expectedProduct:
        'Đặt đúng 3 điểm trên tia số, đổi được 600 mm, 1 250 mm, 172 mm và lập đủ 6 số có hệ thống: 0,27; 0,72; 2,07; 2,70; 7,02; 7,20.',
      teacherGuidance:
        'Mời đại diện nhóm đăng chiến lược liệt kê có hệ thống lên Bức tường Đa Cách Giải để cả lớp học cách suy luận không bỏ sót trường hợp.',
      interactiveWidget: 'number-line',
    },
  },
  coreRules: [
    {
      stepNumber: 1,
      title: 'Cấu tạo của số thập phân',
      content:
        'Mỗi số thập phân gồm hai phần: phần nguyên và phần thập phân, chúng được phân cách bởi dấu phẩy. Những chữ số bên trái dấu phẩy thuộc phần nguyên, những chữ số bên phải dấu phẩy thuộc phần thập phân.',
      example: 'Cầu Nhật Tân dài 9,17 km → phần nguyên là 9, phần thập phân là 17 (đọc là: Chín phẩy mười bảy).',
    },
    {
      stepNumber: 2,
      title: 'Hàng của số thập phân & Cách đọc, viết',
      content:
        'Bên trái dấu phẩy gồm hàng đơn vị, chục, trăm... Bên phải dấu phẩy lần lượt là hàng phần mười (1/10), hàng phần trăm (1/100), hàng phần nghìn (1/1 000)... Muốn đọc (hoặc viết) số thập phân, ta đọc (viết) phần nguyên, đến dấu phẩy, rồi đến phần thập phân.',
      example: '325,431 gồm 3 trăm, 2 chục, 5 đơn vị, 4 phần mười, 3 phần trăm, 1 phần nghìn.',
    },
    {
      stepNumber: 3,
      title: 'Chuyển phân số thập phân thành số thập phân',
      content:
        'Mẫu số 10, 100, 1 000 có bao nhiêu chữ số 0 thì phần thập phân có bấy nhiêu chữ số. Nếu một hàng ở giữa không có đơn vị nào thì BẮT BUỘC viết chữ số 0 ở hàng đó để giữ đúng giá trị các chữ số khác.',
      example: '9/10 = 0,9; 118/100 = 1,18; 39/1 000 = 0,039; 7/20 = 35/100 = 0,35.',
    },
  ],
  initialBoardPosts: [
    {
      id: 'post-b10-1',
      authorName: 'Đại diện Trạm Khởi Hành',
      station: 'khoi-hanh',
      methodTitle: 'Cách 1: Dùng Bảng Tách Hàng để đọc, viết và nêu giá trị chữ số',
      content:
        'Đưa số đo vào bảng hàng (Trăm – Chục – Đơn vị | Phần mười – Phần trăm – Phần nghìn): 0,6 gồm 0 đơn vị, 6 phần mười; 1,25 gồm 1 đơn vị, 2 phần mười, 5 phần trăm; 0,172 gồm 0 đơn vị, 1 phần mười, 7 phần trăm, 2 phần nghìn.',
      stars: 6,
      isMisconception: false,
      teacherComment: 'Trực quan, giúp nhìn rõ ngay vị trí và giá trị của từng chữ số!',
      createdAt: 'Hoạt động Khám phá',
    },
    {
      id: 'post-b10-2',
      authorName: 'Nhóm 1 — Trạm Tăng Tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 2: Dựa vào mẫu số 10, 100, 1 000 để đặt dấu phẩy chuẩn xác',
      content:
        'Ta có 60 cm = 6/10 m = 0,6 m (1 chữ số thập phân); 125 cm = 1 25/100 m = 1,25 m (2 chữ số thập phân); 172 mm = 172/1 000 m = 0,172 m (3 chữ số thập phân). Giá trị chữ số 2 trong 1,25 là 2/10 (0,2), còn trong 0,172 chỉ là 2/1 000 (0,002).',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Nắm chắc bản chất mối liên hệ giữa phân số thập phân và số thập phân!',
      createdAt: 'Hoạt động Khám phá',
    },
    {
      id: 'post-b10-3',
      authorName: 'Nhóm 2 — Trạm Bứt Phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Liệt kê có hệ thống theo phần nguyên với bộ thẻ [7], [0], [2], [,]',
      content:
        'Cố định lần lượt từng thẻ làm phần nguyên rồi đổi chỗ hai thẻ còn lại ở phần thập phân: phần nguyên 0 → 0,27 và 0,72; phần nguyên 2 → 2,07 và 2,70; phần nguyên 7 → 7,02 và 7,20. Được đủ 6 số, không trùng và không bỏ sót!',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Tư duy tổ hợp rất khoa học — cả lớp có thể áp dụng cho mọi bài lập số!',
      createdAt: 'Hoạt động Vận dụng',
    },
    {
      id: 'post-b10-misconception',
      authorName: 'Tình huống gợi mở thảo luận',
      station: 'khoi-hanh',
      methodTitle: '🤔 Thử tài bắt bệnh lỗi sai: Có thể bỏ chữ số 0 trong 0,035 hay 4,305 không?',
      content:
        'Bạn An viết 0,035 thành 0,35 và cho rằng 4,305 bằng 4,35 vì nghĩ "chữ số 0 không có giá trị nên bỏ đi được". Theo các em, bạn An đúng hay sai? Nếu bỏ chữ số 0 ở giữa phần thập phân thì giá trị của các chữ số phía sau thay đổi thế nào?',
      stars: 5,
      isMisconception: true,
      teacherComment:
        'Không được bỏ chữ số 0 nằm ở giữa phần thập phân! Trong 0,035 chữ số 3 thuộc hàng phần trăm (3/100); bỏ số 0 thành 0,35 thì 3 nhảy sang hàng phần mười (3/10), sai lệch gấp 10 lần!',
      createdAt: 'Câu hỏi thảo luận GV',
    },
  ],
  practiceQuestions: [
    {
      id: 'b10-kh-1',
      station: 'khoi-hanh',
      text: 'Chiều cao của bạn Mi là 118 cm và của Rô-bốt là 9 dm. Viết hai số đo này dưới dạng số thập phân theo đơn vị mét là:',
      type: 'multiple-choice',
      options: ['1,18 m và 0,9 m', '11,8 m và 0,9 m', '1,18 m và 0,09 m', '0,118 m và 0,9 m'],
      correctAnswer: '1,18 m và 0,9 m',
      explanation:
        'Ta có 118 cm = 118/100 m = 1 18/100 m = 1,18 m; 9 dm = 9/10 m = 0,9 m.',
      hint: 'Nhớ lại 1 m = 100 cm và 1 m = 10 dm để viết thành phân số thập phân trước nhé!',
      difficulty: 1,
    },
    {
      id: 'b10-kh-2',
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
      id: 'b10-kh-3',
      station: 'khoi-hanh',
      text: 'Số thập phân gồm "3 chục, 5 đơn vị, 6 phần mười, 2 phần trăm, 4 phần nghìn" được viết là:',
      type: 'multiple-choice',
      options: ['35,624', '356,24', '3,5624', '35,426'],
      correctAnswer: '35,624',
      explanation:
        'Phần nguyên gồm 3 chục, 5 đơn vị nên viết 35; đặt dấu phẩy; phần thập phân gồm 6 phần mười, 2 phần trăm, 4 phần nghìn nên viết 624. Ta được 35,624.',
      hint: 'Viết phần nguyên trước, đặt dấu phẩy, rồi viết lần lượt hàng phần mười → phần trăm → phần nghìn.',
      difficulty: 1,
    },
    {
      id: 'b10-tt-1',
      station: 'tang-toc',
      text: 'Số thập phân gồm "26 đơn vị và 408 phần nghìn" viết đúng là số nào, và số 12,004 đọc như thế nào?',
      type: 'multiple-choice',
      options: [
        '26,408 — Mười hai phẩy không không bốn',
        '26,048 — Mười hai phẩy không bốn',
        '26,408 — Mười hai phẩy bốn',
        '264,08 — Mười hai phẩy không trăm linh bốn',
      ],
      correctAnswer: '26,408 — Mười hai phẩy không không bốn',
      explanation:
        '408 phần nghìn gồm 4 phần mười, 0 phần trăm, 8 phần nghìn nên viết là 26,408. Khi đọc 12,004 phải đọc đầy đủ các chữ số 0 ở phần thập phân: "Mười hai phẩy không không bốn".',
      hint: 'Phần nghìn ứng với 3 chữ số ở phần thập phân, và khi đọc không được bỏ qua các chữ số 0 sau dấu phẩy.',
      difficulty: 2,
    },
    {
      id: 'b10-tt-2',
      station: 'tang-toc',
      text: 'Trong số thập phân 327,106, chữ số 6 thuộc hàng nào và có giá trị là bao nhiêu?',
      type: 'multiple-choice',
      options: [
        'Hàng phần nghìn, giá trị là 6/1 000 (hay 0,006)',
        'Hàng phần trăm, giá trị là 6/100 (hay 0,06)',
        'Hàng phần mười, giá trị là 6/10 (hay 0,6)',
        'Hàng đơn vị, giá trị là 6',
      ],
      correctAnswer: 'Hàng phần nghìn, giá trị là 6/1 000 (hay 0,006)',
      explanation:
        'Sau dấu phẩy của 327,106: chữ số 1 ở hàng phần mười, chữ số 0 ở hàng phần trăm, chữ số 6 đứng thứ ba nên thuộc hàng phần nghìn và có giá trị là 6/1 000 (tức 0,006).',
      hint: 'Đếm vị trí các hàng từ trái sang phải ngay sau dấu phẩy: phần mười (1), phần trăm (0), phần nghìn (6).',
      difficulty: 2,
    },
    {
      id: 'b10-tt-3',
      station: 'tang-toc',
      text: 'Chuyển các phân số 7/20 và 39/1 000 thành số thập phân ta lần lượt được:',
      type: 'multiple-choice',
      options: ['0,35 và 0,039', '0,7 và 0,39', '0,35 và 0,39', '3,5 và 0,039'],
      correctAnswer: '0,35 và 0,039',
      explanation:
        'Nhân cả tử và mẫu của 7/20 với 5 ta được 35/100 = 0,35. Phân số 39/1 000 có mẫu số 1 000 (3 chữ số 0) nên phần thập phân phải có 3 chữ số: 0,039.',
      hint: 'Đưa 7/20 về phân số thập phân có mẫu số 100; với 39/1 000 hãy kiểm tra đủ 3 chữ số ở phần thập phân nhé!',
      difficulty: 2,
    },
    {
      id: 'b10-bp-1',
      station: 'but-pha',
      text: 'Chiếc bút máy dài 132 mm và chiếc xà đơn cao 165 cm. Đổi lần lượt ra xăng-ti-mét (cm) và mét (m) dưới dạng số thập phân ta được:',
      type: 'multiple-choice',
      options: ['13,2 cm và 1,65 m', '1,32 cm và 1,65 m', '13,2 cm và 16,5 m', '132,0 cm và 0,165 m'],
      correctAnswer: '13,2 cm và 1,65 m',
      explanation:
        'Vì 1 cm = 10 mm nên 132 mm = 132/10 cm = 13 2/10 cm = 13,2 cm. Vì 1 m = 100 cm nên 165 cm = 165/100 m = 1 65/100 m = 1,65 m.',
      hint: 'Xác định mối quan hệ: 1 cm = 10 mm và 1 m = 100 cm.',
      difficulty: 3,
    },
    {
      id: 'b10-bp-2',
      station: 'but-pha',
      text: 'Từ bốn thẻ [7], [0], [2] và dấu phẩy [,], lập được TẤT CẢ bao nhiêu số thập phân có phần nguyên gồm một chữ số và phần thập phân gồm hai chữ số?',
      type: 'multiple-choice',
      options: ['6 số', '4 số', '8 số', '9 số'],
      correctAnswer: '6 số',
      explanation:
        'Cố định lần lượt từng chữ số làm phần nguyên: với 0 ta có 0,27 và 0,72; với 2 ta có 2,07 và 2,70; với 7 ta có 7,02 và 7,20. Có tất cả 2 + 2 + 2 = 6 số thỏa mãn.',
      hint: 'Chữ số 0 hoàn toàn có thể đứng ở phần nguyên (0,27) hoặc cuối phần thập phân (2,70)!',
      difficulty: 3,
    },
    {
      id: 'b10-bp-3',
      station: 'but-pha',
      text: 'Bạn An nói: "Trong số 4,305, chữ số 0 ở phần thập phân không có giá trị nên bỏ đi thành 4,35 vẫn bằng nhau". Nhận định nào sau đây ĐÚNG?',
      type: 'multiple-choice',
      options: [
        'An sai, vì 4,305 = 4 + 3/10 + 5/1 000 khác 4,35 = 4 + 3/10 + 5/100',
        'An đúng, vì mọi chữ số 0 ở phần thập phân đều bỏ được',
        'An sai, vì 4,305 lớn hơn 4,35',
        'An đúng, vì cả hai số đều có chữ số 4, 3 và 5',
      ],
      correctAnswer: 'An sai, vì 4,305 = 4 + 3/10 + 5/1 000 khác 4,35 = 4 + 3/10 + 5/100',
      explanation:
        'Chỉ có thể bỏ chữ số 0 tận cùng bên phải phần thập phân. Ở số 4,305, chữ số 0 giữ chỗ hàng phần trăm để chữ số 5 ở hàng phần nghìn (0,005); nếu bỏ đi thành 4,35 thì 5 trở thành hàng phần trăm (0,05) làm giá trị bị sai lệch.',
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
    'Quan sát cân nặng 1 lít của ba loại chất lỏng: Rượu (0,79 kg), Nước biển (1,026 kg) và Mật ong (1,36 kg). Chất lỏng nào nặng nhất? Nếu làm tròn cân nặng từng chất lỏng đến hàng phần mười hoặc hàng phần trăm thì ta được số nào?',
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
      stationName: 'Trạm Khởi Hành',
      subtitle: 'Tách hàng số thập phân & Làm tròn từng bước theo mốc số 5',
      corePrompt:
        'Em hãy mở Bảng Tách Hàng của ba số 0,79; 1,026; 1,36 để xác định chữ số hàng phần mười, hàng phần trăm, hàng phần nghìn; sau đó làm tròn cân nặng rượu (0,79 kg) và mật ong (1,36 kg) đến hàng phần mười.',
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
      stationName: 'Trạm Tăng Tốc',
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
      stationName: 'Trạm Bứt Phá',
      subtitle: 'Định vị trên tia số, kiểm chứng đổi gam & lập tất cả số thập phân bé hơn 1',
      corePrompt:
        'Nhóm đặt 0,79; 1,026; 1,36 lên tia số để kiểm chứng kết quả làm tròn đến số tự nhiên gần nhất, rồi giải thử thách SGK (Bài 4): từ năm thẻ [5], [1], [7], [0], [,], lập TẤT CẢ các số thập phân bé hơn 1 và giải thích cách tìm không bỏ sót.',
      progressiveHints: [
        'Gợi ý mở rộng 1: Một số thập phân bé hơn 1 thì phần nguyên của nó BẮT BUỘC phải là chữ số nào?',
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
        'Viết lần lượt các hàng từ lớn đến bé; nếu một hàng ở giữa khuyết đơn vị thì BẮT BUỘC ghi chữ số 0 giữ chỗ để không làm thay đổi giá trị các chữ số còn lại.',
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
      authorName: 'Đại diện Trạm Khởi Hành',
      station: 'khoi-hanh',
      methodTitle: 'Cách 1: Xác định hàng làm tròn bằng quy tắc "Mốc số 5"',
      content:
        'Gạch chân hàng cần làm tròn rồi khoanh chữ số ngay bên phải: 0,79 (hàng phần trăm 9 ≥ 5) → 0,8; 1,36 (hàng phần trăm 6 ≥ 5) → 1,4; 1,026 làm tròn đến hàng phần trăm (hàng phần nghìn 6 ≥ 5) → 1,03.',
      stars: 6,
      isMisconception: false,
      teacherComment: 'Cách đánh dấu rõ ràng giúp tránh nhầm sang các hàng xa hơn!',
      createdAt: 'Hoạt động Luyện tập',
    },
    {
      id: 'post-b14-2',
      authorName: 'Nhóm 1 — Trạm Tăng Tốc',
      station: 'tang-toc',
      methodTitle: 'Cách 2: Đổi sang đơn vị gam (g) để kiểm chứng so sánh và tách đơn vị',
      content:
        'Vì 1 kg = 1 000 g nên: Rượu 0,79 kg = 790 g; Nước biển 1,026 kg = 1 026 g = 1 kg 26 g; Mật ong 1,36 kg = 1 360 g = 1 kg 360 g. Ta thấy ngay 1 360 g > 1 026 g > 790 g nên mật ong nặng nhất!',
      stars: 8,
      isMisconception: false,
      teacherComment: 'Kết hợp rất khéo kiến thức đổi đơn vị đo khối lượng với so sánh số thập phân!',
      createdAt: 'Hoạt động Luyện tập',
    },
    {
      id: 'post-b14-3',
      authorName: 'Nhóm 2 — Trạm Bứt Phá',
      station: 'but-pha',
      methodTitle: 'Cách 3: Chiến lược lập đủ 6 số thập phân bé hơn 1 từ 5 thẻ [5], [1], [7], [0], [,]',
      content:
        'Vì số cần tìm bé hơn 1 nên phần nguyên bắt buộc là 0. Chọn lần lượt chữ số hàng phần mười là 1, 5 hoặc 7 rồi đổi chỗ 2 chữ số còn lại: 0,157; 0,175; 0,517; 0,571; 0,715; 0,751 — có tất cả 6 số!',
      stars: 7,
      isMisconception: false,
      teacherComment: 'Lập luận ngắn gọn, chặt chẽ, chứng minh được không thể có số thứ 7!',
      createdAt: 'Hoạt động Vận dụng',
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
        'Vì 1 kg = 1 000 g nên 4,75 kg = 4,750 kg = 4 kg 750 g (không phải 75 g). Vì 1 cm² = 100 mm² nên 4 cm² 6 mm² = 4 6/100 cm² = 4,06 cm² (không phải 4,6 cm²)!',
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
        'Vì 1 m = 100 cm nên 45 cm = 45/100 m = 0,45 m. Do đó 3 m 45 cm = 3 45/100 m = 3,45 m.',
      hint: '1 m bằng 100 cm nên 45 cm ứng với 45/100 m.',
      difficulty: 1,
    },
    {
      id: 'b14-kh-3',
      station: 'khoi-hanh',
      text: 'Biết 1 lít dầu ăn nặng 0,9 kg và 1 lít thuỷ ngân nặng 13,56 kg. Làm tròn hai số đo này đến SỐ TỰ NHIÊN GẦN NHẤT ta lần lượt được:',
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
      hint: 'Cả hai số đều là "phần nghìn" nên phần thập phân phải có ĐỦ 3 chữ số, đừng quên chữ số 0 giữ chỗ ở hàng phần mười!',
      difficulty: 2,
    },
    {
      id: 'b14-tt-2',
      station: 'tang-toc',
      text: 'Cặp chuyển đổi đơn vị đo nào sau đây ĐÚNG hoàn toàn?',
      type: 'multiple-choice',
      options: [
        '4 cm² 6 mm² = 4,06 cm² và 518 ml = 0,518 l',
        '4 cm² 6 mm² = 4,6 cm² và 518 ml = 0,518 l',
        '4 cm² 6 mm² = 4,06 cm² và 518 ml = 5,18 l',
        '4 cm² 6 mm² = 4,006 cm² và 518 ml = 0,518 l',
      ],
      correctAnswer: '4 cm² 6 mm² = 4,06 cm² và 518 ml = 0,518 l',
      explanation:
        'Vì 1 cm² = 100 mm² nên 4 cm² 6 mm² = 4 6/100 cm² = 4,06 cm². Vì 1 l = 1 000 ml nên 518 ml = 518/1 000 l = 0,518 l.',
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
        'Ta có 2,35 m = 2 35/100 m = 2 m 35 cm = 235 cm (vì 1 m = 100 cm). Tương tự 4,75 kg = 4,750 kg = 4 750/1 000 kg = 4 kg 750 g = 4 750 g (vì 1 kg = 1 000 g).',
      hint: 'Viết 4,75 kg thành 4,750 kg trước khi tách sang gam (g) để tránh nhầm thành 75 g!',
      difficulty: 2,
    },
    {
      id: 'b14-bp-1',
      station: 'but-pha',
      text: 'Biết 1 lít nước biển nặng 1,026 kg và 1 lít hi-đrô lỏng nặng 0,07085 kg. Làm tròn hai số đo này đến HÀNG PHẦN TRĂM ta lần lượt được:',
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
      text: 'Từ năm thẻ [5], [1], [7], [0] và dấu phẩy [,], lập được bao nhiêu số thập phân BÉ HƠN 1, và số lớn nhất trong các số lập được là số nào?',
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
  LESSON_21_DECIMAL_COMPARE,
  LESSON_10_DECIMAL_CONCEPT,
  LESSON_14_DECIMAL_REVIEW,
  LESSON_19_ROUNDING_DECIMALS,
  LESSON_22_ADDING_DECIMALS,
];

export const INITIAL_STUDENTS_5A: Student[] = [
  // Trạm Khởi Hành (7 HS)
  { id: 'hs-01', name: 'Nguyễn Minh An', avatar: '🐼', groupTable: 'Tổ 1', station: 'khoi-hanh', status: 'working', stars: 6, xp: 80, badges: ['effort'], hintsUsed: 1, completedExercises: 2 },
  { id: 'hs-02', name: 'Trần Bảo Châu', avatar: '🐰', groupTable: 'Tổ 1', station: 'khoi-hanh', status: 'need-hint', stars: 5, xp: 65, badges: [], hintsUsed: 2, completedExercises: 1 },
  { id: 'hs-03', name: 'Lê Hoàng Dũng', avatar: '🐻', groupTable: 'Tổ 2', station: 'khoi-hanh', status: 'struggling', stars: 4, xp: 50, badges: ['effort'], hintsUsed: 2, completedExercises: 1 },
  { id: 'hs-04', name: 'Phạm Ngọc Hân', avatar: '🐱', groupTable: 'Tổ 2', station: 'khoi-hanh', status: 'working', stars: 6, xp: 75, badges: ['teamwork'], hintsUsed: 1, completedExercises: 2 },
  { id: 'hs-05', name: 'Vũ Tuấn Kiệt', avatar: '🐶', groupTable: 'Tổ 3', station: 'khoi-hanh', status: 'completed', stars: 8, xp: 95, badges: ['effort'], hintsUsed: 1, completedExercises: 3 },
  { id: 'hs-06', name: 'Đặng Phương Linh', avatar: '🐨', groupTable: 'Tổ 4', station: 'khoi-hanh', status: 'working', stars: 5, xp: 70, badges: [], hintsUsed: 1, completedExercises: 2 },

  // Trạm Tăng Tốc (11 HS)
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

  // Trạm Bứt Phá (6 HS)
  { id: 'hs-17', name: 'Nguyễn Minh Khôi', avatar: '🦅', groupTable: 'Tổ 1', station: 'but-pha', status: 'completed', stars: 14, xp: 180, badges: ['creative', 'explain'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-18', name: 'Trần Tuệ Lâm', avatar: '🦉', groupTable: 'Tổ 2', station: 'but-pha', status: 'completed', stars: 15, xp: 195, badges: ['creative', 'sharp'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-19', name: 'Lê Đăng Khoa', avatar: '🐬', groupTable: 'Tổ 2', station: 'but-pha', status: 'working', stars: 12, xp: 155, badges: ['creative'], hintsUsed: 0, completedExercises: 4 },
  { id: 'hs-20', name: 'Phạm Hà Phương', avatar: '🦢', groupTable: 'Tổ 3', station: 'but-pha', status: 'completed', stars: 13, xp: 170, badges: ['sharp', 'teamwork'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-21', name: 'Hoàng Thiên Phúc', avatar: '🦖', groupTable: 'Tổ 4', station: 'but-pha', status: 'completed', stars: 14, xp: 175, badges: ['creative'], hintsUsed: 0, completedExercises: 5 },
  { id: 'hs-22', name: 'Vũ Quỳnh Anh', avatar: '🐿️', groupTable: 'Tổ 4', station: 'but-pha', status: 'working', stars: 11, xp: 145, badges: ['explain'], hintsUsed: 0, completedExercises: 4 },
];
