export type AiProvider = 'gemini' | 'agent-platform';

export type StationTier = 'khoi-hanh' | 'tang-toc' | 'but-pha';

export type AbilityTier = 'gioi' | 'kha' | 'tb';

export type StudentLiveStatus =
  | 'working'
  | 'need-hint'
  | 'struggling'
  | 'completed';

export interface BadgeAward {
  id: string;
  label: string;
  icon: string;
  points: number;
}

export interface Student {
  id: string;
  name: string;
  avatar: string;
  groupTable: string; // Tổ 1, Tổ 2, Tổ 3, Tổ 4
  station: StationTier;
  status: StudentLiveStatus;
  stars: number;
  xp: number;
  badges: string[];
  hintsUsed: number;
  completedExercises: number;
  // Phân hóa theo nhóm hỗn hợp Giỏi – Khá – TB (ẩn nhãn nhạy cảm khi bật Chế độ Tivi)
  abilityLevel?: AbilityTier;
  mixedGroup?: string; // VD: "Nhóm 1", "Nhóm 2"...
  isPeerMentor?: boolean; // HSG hỗ trợ & giải đáp vướng mắc trong nhóm
  recentNote?: string; // Biểu hiện/lỗi sai gần đây dùng cho AI phân tích nhóm
}

export interface ClassroomRoster {
  id: string;
  name: string;
  students: Student[];
}

export interface SituationItem {
  id: string;
  title: string;
  location?: string;
  valueLabel: string;
  numericValue: number;
  unit: string;
  imageUrl?: string;
  accentColor: string;
}

export interface StationLevelQuestion {
  id: string;
  level: 1 | 2 | 3; // 1 = BT trong SGK, 2 = Mở rộng mức 1, 3 = Mở rộng mức 2
  label: string;
  prompt: string;
  hint?: string;
  expectedAnswer: string;
  peerSupportTip?: string; // Gợi ý cách HSG trong nhóm giải đáp vướng mắc cho bạn
}

export interface StationTask {
  station: StationTier;
  stationName: string;
  subtitle: string;
  corePrompt: string;
  progressiveHints: string[]; // Gợi ý mở khóa từng bước — KHÔNG lộ đáp án cuối
  expectedProduct: string;
  teacherGuidance: string;
  interactiveWidget: 'place-value-table' | 'symbol-compare' | 'number-line' | 'general';
  // Phân hóa 3 mức độ ngay trong MỖI trạm (Câu 1 SGK, Câu 2 MR1, Câu 3 MR2) + ảnh SGK
  sgkImageUrl?: string;
  sgkImageCaption?: string;
  leveledQuestions?: StationLevelQuestion[];
}

export interface Question {
  id: string;
  station: StationTier;
  text: string;
  type: 'multiple-choice' | 'true-false' | 'fill-blank';
  options?: string[];
  correctAnswer: string;
  explanation: string; // BẮT BUỘC — luôn giải thích đáp án rõ ràng cho HS lớp 5
  hint?: string;
  difficulty: 1 | 2 | 3;
}

export interface HomeworkEssaySpec {
  id: string;
  prompt: string;
  maxScore: number;
  suggestedAnswer?: string;
}

export interface SolutionPost {
  id: string;
  authorName: string;
  station: StationTier;
  methodTitle: string;
  content: string;
  stars: number;
  isMisconception?: boolean; // Tình huống nhầm lẫn thường gặp để thảo luận Bước 4
  teacherComment?: string;
  createdAt: string;
}

export interface CoreRuleStep {
  stepNumber: number;
  title: string;
  content: string;
  example: string;
}

export interface DifferentiatedLesson {
  id: string;
  lessonCode: string; // VD: "Bài 21"
  title: string;
  textbook: string; // "Toán 5 — Kết nối tri thức với cuộc sống"
  topic: string;
  objectives: string[];
  centralQuestion: string;
  contextStory: string;
  situationItems: SituationItem[];
  stationTasks: Record<StationTier, StationTask>;
  coreRules: CoreRuleStep[];
  initialBoardPosts: SolutionPost[];
  practiceQuestions: Question[];
  // Bộ phiếu BTVN phân hóa đầy đủ (Biện pháp 5) nạp sẵn khi Giao bài online
  homeworkStations?: Record<StationTier, Question[]>;
  homeworkEssays?: HomeworkEssaySpec[];
  passingScore: number; // 75%
  isApprovedByTeacher: boolean;
  updatedAt?: number; // mốc sửa gần nhất (ms) — dùng khi đồng bộ bài học giữa các máy
}

export interface QuizAttemptResult {
  scorePercent: number;
  correctCount: number;
  totalCount: number;
  completedInTime: boolean;
  hintsUsed: number;
}

export interface LiveAiCopilotResponse {
  id: string;
  scenarioType: 'misconception' | 'fast-finisher' | 'real-world' | 'discussion-probe';
  title: string;
  promptForStudents: string;
  stepByStepHints: string[];
  teacherNote: string;
  targetStation: StationTier | 'all';
  approved: boolean;
}

// ---------------- Kết quả làm việc theo nhóm từng Trạm trên lớp ----------------

export type GroupLevelCheck = 'pending' | 'correct' | 'needs-fix';

export interface GroupStationResult {
  groupName: string;
  station: StationTier;
  q1Status: GroupLevelCheck;
  q2Status: GroupLevelCheck;
  q3Status: GroupLevelCheck;
  summaryAnswer: string;
  errorNote: string;
  photoDataUrl?: string;
  starsAwarded: number;
}

// ---------------- 6 Năng lực AI Sư phạm (Biện pháp 3 kết nối BP 1, 2, 4, 5) ----------------

export interface AiGroupSuggestion {
  mode: 'mixed-groups' | 'three-stations';
  summary: string;
  rationale: string;
  assignments: {
    studentCode: string;
    studentId: string;
    studentName: string;
    recommendedStation: StationTier;
    recommendedGroup: string;
    isPeerMentor: boolean;
    learningNeed: string;
  }[];
}

export interface AiErrorCluster {
  errorType: string;
  affectedCount: number;
  affectedLabels: string[];
  evidence: string;
  rootCause: string;
}

export interface AiErrorAndReviewReport {
  summary: string;
  errorClusters: AiErrorCluster[];
  reviewTopics: {
    topic: string;
    priority: 'cao' | 'trung-binh' | 'mo-rong';
    targetGroup: string;
    suggestedAction: string;
  }[];
  stationAdjustments: string[];
  teacherNote: string;
}

export interface AiStudentFeedbackSuggestion {
  studentLabel: string;
  strengths: string;
  detectedErrors: string[];
  tailoredExplanation: string;
  encouragingFeedback: string;
  nextStepTip: string;
}

export interface AiNextExerciseProposal {
  focusSummary: string;
  rationale: string;
  stations: Record<
    StationTier,
    {
      text: string;
      options: string[];
      correct: string;
      explanation: string;
      hint?: string;
    }[]
  >;
  essays: { prompt: string; maxScore: number }[];
}
