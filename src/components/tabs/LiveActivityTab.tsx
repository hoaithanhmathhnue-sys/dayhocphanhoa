import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  GraduationCap,
  Lightbulb,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Ruler,
  Sparkles,
} from 'lucide-react';
import type {
  AiProvider,
  DifferentiatedLesson,
  GroupStationResult,
  SolutionPost,
  StationTier,
  Student,
  StudentLiveStatus,
} from '../../types/education';
import {
  decomposeDecimal,
  STATION_META,
  STATUS_META,
} from '../../utils/scoring';
import { resolveStationLeveledQuestions } from '../../utils/classroomWorkflow';
import { GroupStationShowcase } from '../GroupStationShowcase';
import { MathRichText } from '../MathRichText';
import { SpotlightModal } from '../SpotlightModal';

interface LiveActivityTabProps {
  lesson: DifferentiatedLesson;
  students: Student[];
  tvMode: boolean;
  hasApiKey: boolean;
  provider: AiProvider;
  groupResults: Record<string, GroupStationResult>;
  onOpenApiModal: () => void;
  onUpdateGroupResult: (station: StationTier, groupName: string, patch: Partial<GroupStationResult>) => void;
  onPinToBoard: (post: SolutionPost) => void;
  onAwardGroupStars: (groupName: string, stars: number) => void;
  onGoToStep4: () => void;
  onCycleStudentStatus: (studentId: string) => void;
  onSetStationStatusAll: (station: StationTier, status: StudentLiveStatus) => void;
  onJumpToCopilotWithIssue: (issueText: string) => void;
}

const LEVEL_STYLE: Record<
  1 | 2 | 3,
  { badge: string; border: string; bg: string; requirementTag: string; requirementNote: string }
> = {
  1: {
    badge: 'bg-emerald-700 text-white',
    border: 'border-emerald-400',
    bg: 'bg-emerald-50/50',
    requirementTag: '★ Bắt buộc · 100% HS hoàn thành để qua trạm',
    requirementNote:
      'HS yếu/TB chỉ cần hoàn thành Câu 1 (bài tập SGK) là đạt chuẩn trạm và sẵn sàng chuyển sang trạm tiếp theo.',
  },
  2: {
    badge: 'bg-sky-600 text-white',
    border: 'border-dashed border-sky-300',
    bg: 'bg-sky-50/40',
    requirementTag: '+ Mở rộng tự chọn · HS làm xong sớm',
    requirementNote: 'Dành cho HS làm nhanh xong Câu 1 SGK; không bắt buộc với HS yếu/TB.',
  },
  3: {
    badge: 'bg-amber-600 text-white',
    border: 'border-dashed border-amber-300',
    bg: 'bg-amber-50/40',
    requirementTag: '+ Mở rộng nâng cao · Thử thách HS giỏi',
    requirementNote: 'Cơ hội tư duy sâu thêm cho HS khá, giỏi trong khi chờ lớp chữa bài.',
  },
};

export const LiveActivityTab: React.FC<LiveActivityTabProps> = ({
  lesson,
  students,
  tvMode,
  hasApiKey,
  provider,
  groupResults,
  onOpenApiModal,
  onUpdateGroupResult,
  onPinToBoard,
  onAwardGroupStars,
  onGoToStep4,
  onCycleStudentStatus,
  onSetStationStatusAll,
  onJumpToCopilotWithIssue,
}) => {
  // Đồng hồ thảo luận nhóm trên Tivi
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [timerRunning, setTimerRunning] = useState(false);

  // Tiến trình Chạy Trạm tuần tự (đúng yêu cầu: làm xong từng trạm → show kết quả nhóm → chọn 1 nhóm chữa bài → sang trạm tiếp)
  const [flowMode, setFlowMode] = useState<'sequential' | 'parallel'>('sequential');
  const [activeStation, setActiveStation] = useState<StationTier>('khoi-hanh');
  const [completedStations, setCompletedStations] = useState<Record<StationTier, boolean>>({
    'khoi-hanh': false,
    'tang-toc': false,
    'but-pha': false,
  });

  // Mở gợi ý & đáp án cho từng câu hỏi 3 mức độ trong Trạm
  const [shownLvHint, setShownLvHint] = useState<Record<string, boolean>>({});
  const [shownLvAns, setShownLvAns] = useState<Record<string, boolean>>({});
  const [zoomedSgkImage, setZoomedSgkImage] = useState<{ url: string; caption: string } | null>(null);

  // Mở khóa gợi ý từng bước chung của trạm
  const [revealedHints, setRevealedHints] = useState<Record<StationTier, number>>({
    'khoi-hanh': 0,
    'tang-toc': 0,
    'but-pha': 0,
  });

  // Công cụ trực quan Trạm Khởi Hành: hiện tách hàng từng số
  const [revealedRows, setRevealedRows] = useState<Record<string, boolean>>({});

  // Công cụ tương tác Trạm Tăng Tốc: sắp xếp thứ tự từ lớn nhất -> bé nhất
  const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
  const [orderCheckResult, setOrderCheckResult] = useState<'correct' | 'wrong' | null>(null);

  // Công cụ tương tác Trạm Bứt Phá: ghim điểm lên trục số & bật đổi đơn vị
  const [pinnedOnLineIds, setPinnedOnLineIds] = useState<string[]>([]);
  const [showUnitConversion, setShowUnitConversion] = useState(false);

  // Chế độ mô phỏng tiến độ real-time khi báo cáo SKKN
  const [isSimulatingLive, setIsSimulatingLive] = useState(false);

  // Spotlight modal phóng to toàn màn hình
  const [spotlightData, setSpotlightData] = useState<{
    badgeText: string;
    title: string;
    mainContent: string;
    hints: string[];
  } | null>(null);

  // Reset trạng thái học cụ khi đổi bài học
  useEffect(() => {
    setActiveStation('khoi-hanh');
    setCompletedStations({ 'khoi-hanh': false, 'tang-toc': false, 'but-pha': false });
    setShownLvHint({});
    setShownLvAns({});
    setRevealedHints({ 'khoi-hanh': 0, 'tang-toc': 0, 'but-pha': 0 });
    setRevealedRows({});
    setSelectedOrderIds([]);
    setOrderCheckResult(null);
    setPinnedOnLineIds([]);
    setShowUnitConversion(false);
  }, [lesson.id]);

  // Chạy đồng hồ thảo luận
  useEffect(() => {
    if (!timerRunning) return;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning]);

  // Chạy mô phỏng tiến độ lớp học real-time
  useEffect(() => {
    if (!isSimulatingLive || students.length === 0) return;
    const interval = setInterval(() => {
      const candidates = students.filter((s) => s.status !== 'completed');
      const pool = candidates.length > 0 ? candidates : students;
      const randomStudent = pool[Math.floor(Math.random() * pool.length)];
      if (randomStudent) {
        onCycleStudentStatus(randomStudent.id);
      }
    }, 1600);
    return () => clearInterval(interval);
  }, [isSimulatingLive, students, onCycleStudentStatus]);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Kiểm tra sắp xếp thứ tự giảm dần (Trạm Tăng Tốc)
  const handleToggleOrderSelect = (id: string) => {
    setOrderCheckResult(null);
    setSelectedOrderIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleVerifyOrder = () => {
    if (selectedOrderIds.length !== lesson.situationItems.length) return;
    const pickedValues = selectedOrderIds.map(
      (id) => lesson.situationItems.find((i) => i.id === id)?.numericValue ?? 0,
    );
    const sortedValues = [...lesson.situationItems]
      .map((i) => i.numericValue)
      .sort((a, b) => b - a);

    const isExact = pickedValues.every((v, idx) => v === sortedValues[idx]);
    setOrderCheckResult(isExact ? 'correct' : 'wrong');
  };

  // Tính khoảng trục số tự động theo dữ liệu bài học
  const numericVals = lesson.situationItems.map((i) => i.numericValue);
  const minLine = Math.floor(Math.min(...(numericVals.length ? numericVals : [0])));
  const maxLine = Math.ceil(Math.max(...(numericVals.length ? numericVals : [4])));
  const safeSpan = Math.max(1, maxLine - minLine);

  // Tự động hiển thị thêm cột Phần nghìn nếu tình huống có số có 3 chữ số thập phân (VD: Bài 10, Bài 14)
  const hasThousandths = lesson.situationItems.some((item) => {
    const dec = decomposeDecimal(String(item.numericValue));
    return Boolean(dec && dec.thousandths !== '0');
  });

  const getSmallerUnit = (unit: string) => {
    switch (unit.trim().toLowerCase()) {
      case 'km':
        return 'm';
      case 'm':
        return 'mm';
      case 'kg':
        return 'g';
      case 'tấn':
        return 'kg';
      case 'l':
      case 'lít':
        return 'ml';
      case 'đơn vị':
        return 'phần nghìn';
      default:
        return 'đơn vị nhỏ';
    }
  };

  const stations: StationTier[] = ['khoi-hanh', 'tang-toc', 'but-pha'];
  const visibleStations = flowMode === 'parallel' ? stations : [activeStation];
  const strugglingStudents = students.filter((s) => s.status === 'struggling');

  const handleFinishAndAdvanceStation = (current: StationTier) => {
    setCompletedStations((prev) => ({ ...prev, [current]: true }));
    const idx = stations.indexOf(current);
    if (idx < stations.length - 1) {
      setActiveStation(stations[idx + 1]);
      setTimerRunning(false);
      setSecondsLeft(180);
    } else {
      onGoToStep4();
    }
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* KHỐI 1: SÂN KHẤU TÌNH HUỐNG CHUNG TRÊN MÀN HÌNH TIVI */}
      <section className="overflow-hidden rounded-3xl border-2 border-teal-200 bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-teal-700 via-teal-600 to-emerald-600 px-5 py-3.5 text-white md:px-6">
          <div>
            <span className="text-xs font-bold tracking-wider text-teal-100">
              Bước 3 • Tình huống học tập chung trên màn hình tương tác
            </span>
            <h2 className="text-lg font-extrabold md:text-xl">
              {lesson.lessonCode}: {lesson.title}
            </h2>
          </div>

          {/* Đồng hồ đếm ngược thảo luận nhóm */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-1.5 font-mono text-base font-extrabold ${
                secondsLeft <= 30 && secondsLeft > 0
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-black/25 text-white'
              }`}
            >
              <Clock className="h-4 w-4" />
              {formatTime(secondsLeft)}
            </div>

            <button
              type="button"
              onClick={() => setTimerRunning((r) => !r)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-extrabold text-teal-900 shadow-xs transition hover:bg-teal-50"
            >
              {timerRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {timerRunning ? 'Tạm dừng' : 'Đếm giờ'}
            </button>

            <button
              type="button"
              onClick={() => {
                setTimerRunning(false);
                setSecondsLeft(180);
              }}
              title="Đặt lại 3 phút"
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/20 text-white transition hover:bg-white/30"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() =>
                setSpotlightData({
                  badgeText: `${lesson.lessonCode} • Câu hỏi trung tâm`,
                  title: lesson.title,
                  mainContent: lesson.centralQuestion,
                  hints: [],
                })
              }
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-xs transition hover:bg-amber-300"
            >
              <Maximize2 className="h-4 w-4" /> Phóng to Tivi
            </button>
          </div>
        </div>

        <div className="space-y-5 p-5 md:p-6">
          <p className="text-sm leading-relaxed text-slate-700 md:text-base">
            {lesson.contextStory}
          </p>

          {/* 3 Thẻ Hình ảnh Tình huống */}
          {lesson.situationItems.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {lesson.situationItems.map((item) => (
                <div
                  key={item.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-xs transition hover:border-teal-400 hover:shadow-md"
                >
                  {item.imageUrl ? (
                    <div className="relative h-44 w-full overflow-hidden bg-slate-200">
                      <img
                        src={item.imageUrl}
                        alt={`${item.title} — ${item.valueLabel}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      {item.location && (
                        <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-900/75 px-3 py-1 text-xs font-bold text-white backdrop-blur-xs">
                          📍 {item.location}
                        </span>
                      )}
                    </div>
                  ) : (
                    <div className="flex h-24 items-center justify-between bg-gradient-to-r from-teal-50 to-emerald-50 px-4">
                      <span className="text-xs font-bold text-teal-800">
                        📍 {item.location || 'Dữ kiện thực tế'}
                      </span>
                      <span className="text-2xl">📐</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between p-4">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-900 md:text-lg">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-500">Số liệu đo thực tế</p>
                    </div>
                    <span className="rounded-xl bg-teal-600 px-3.5 py-1.5 text-lg font-extrabold text-white shadow-xs md:text-xl">
                      {item.valueLabel}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Câu hỏi trung tâm */}
          <div className="rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 p-4 md:p-5">
            <p className="text-xs font-extrabold tracking-wider text-amber-800">
              🎯 Câu hỏi khám phá chung cho cả lớp:
            </p>
            <p className="mt-1 text-lg font-extrabold text-slate-900 md:text-2xl">
              {lesson.centralQuestion}
            </p>
          </div>
        </div>
      </section>

      {/* Khối 2: Chạy trạm phân hóa 3 mức & hiển thị kết quả các nhóm */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900 md:text-xl">
              🏁 Trạm học tập phân hóa — 100% HS qua đủ 3 trạm (Câu 1 SGK bắt buộc · Câu 2 & Câu 3 mở rộng tự chọn)
            </h3>
            <p className="text-xs text-slate-600 md:text-sm">
              100% học sinh (kể cả HS yếu) chỉ cần hoàn thành <strong>Câu 1 (bài tập SGK)</strong> là đủ điều kiện chuyển trạm; HS khá, giỏi làm nhanh xong trước tiếp tục làm thêm <strong>Câu 2 & Câu 3 mở rộng</strong> và hỗ trợ bạn trong nhóm → GV chiếu kết quả các nhóm → chọn 1 nhóm chữa bài → chuyển sang trạm tiếp theo.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 rounded-xl border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setFlowMode('sequential')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                flowMode === 'sequential'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              🏁 Chạy từng trạm tuần tự
            </button>
            <button
              type="button"
              onClick={() => setFlowMode('parallel')}
              className={`min-h-[38px] rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                flowMode === 'parallel'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              Xem song song 3 trạm
            </button>
          </div>
        </div>

        {/* Thanh tiến trình 3 trạm khi ở chế độ tuần tự */}
        {flowMode === 'sequential' && (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {stations.map((tier, idx) => {
              const meta = STATION_META[tier];
              const isCurrent = activeStation === tier;
              const isDone = completedStations[tier];
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setActiveStation(tier)}
                  className={`flex min-h-[58px] items-center justify-between rounded-2xl border-2 px-4 py-3 text-left transition ${
                    isCurrent
                      ? `${meta.cardBorder} bg-gradient-to-r ${meta.headerGradient} text-white shadow-md`
                      : isDone
                        ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                  }`}
                >
                  <div>
                    <span className="text-[11px] font-bold opacity-90">
                      Trạm {idx + 1} / 3 {isDone ? '· ✓ Đã chữa xong' : isCurrent ? '· Đang thực hiện' : ''}
                    </span>
                    <p className="text-sm font-extrabold md:text-base">
                      {meta.emoji} {meta.name}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                      isCurrent
                        ? 'bg-white/25 text-white'
                        : isDone
                          ? 'bg-emerald-200 text-emerald-900'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    3 mức
                  </span>
                </button>
              );
            })}
          </div>
        )}

        <div
          className={`grid grid-cols-1 gap-5 ${
            flowMode === 'parallel' ? 'lg:grid-cols-3' : 'lg:grid-cols-1'
          }`}
        >
          {visibleStations.map((tier) => {
            const meta = STATION_META[tier];
            const task = lesson.stationTasks[tier];
            const hintCount = revealedHints[tier];
            const leveledQuestions = resolveStationLeveledQuestions(task);

            return (
              <div
                key={tier}
                className={`flex flex-col justify-between overflow-hidden rounded-2xl border-2 ${meta.cardBorder} bg-white shadow-sm`}
              >
                <div>
                  {/* Header Trạm */}
                  <div className={`bg-gradient-to-r ${meta.headerGradient} px-4 py-3.5 text-white`}>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{meta.emoji}</span>
                        <div>
                          <h4 className="text-base font-extrabold md:text-lg">
                            {meta.name}
                          </h4>
                          <p className="text-xs text-white/90">{task.subtitle}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setSpotlightData({
                            badgeText: `${meta.emoji} ${meta.name}`,
                            title: task.subtitle,
                            mainContent: leveledQuestions
                              .map((q) => `${q.label}:\n${q.prompt}`)
                              .join('\n\n'),
                            hints: task.progressiveHints,
                          })
                        }
                        title="Phóng to nhiệm vụ 3 mức của trạm này lên Tivi"
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 text-white transition hover:bg-white/30"
                      >
                        <Maximize2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="space-y-4 p-4 md:p-5">
                    {/* ẢNH BÀI TẬP SGK CỦA TRẠM (Từ file BT đưa lên mathdiff5.docx) */}
                    {task.sgkImageUrl && (
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                        <div className="mb-2 flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-teal-900">
                            📖 {task.sgkImageCaption || `Đề bài SGK tại ${meta.name}`}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setZoomedSgkImage({
                                url: task.sgkImageUrl!,
                                caption: task.sgkImageCaption || meta.name,
                              })
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-50"
                          >
                            <Maximize2 className="h-3.5 w-3.5" /> Phóng to đề SGK
                          </button>
                        </div>
                        <img
                          src={task.sgkImageUrl}
                          alt={task.sgkImageCaption || `Bài tập SGK ${meta.name}`}
                          className={`mx-auto rounded-xl border border-slate-200 bg-white object-contain ${
                            flowMode === 'sequential' ? 'max-h-72' : 'max-h-48'
                          }`}
                        />
                      </div>
                    )}

                    {/* 3 CÂU HỎI PHÂN HÓA 3 MỨC ĐỘ TRONG MỖI TRẠM */}
                    <div
                      className={`grid grid-cols-1 gap-3 ${
                        flowMode === 'sequential' ? 'lg:grid-cols-3' : 'grid-cols-1'
                      }`}
                    >
                      {leveledQuestions.map((lq) => {
                        const st = LEVEL_STYLE[lq.level];
                        const isHintOpen = Boolean(shownLvHint[lq.id]);
                        const isAnsOpen = Boolean(shownLvAns[lq.id]);
                        return (
                          <div
                            key={lq.id}
                            className={`flex flex-col justify-between rounded-2xl border-2 ${st.border} ${st.bg} p-3.5`}
                          >
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${st.badge}`}
                                >
                                  {lq.label}
                                </span>
                                <span
                                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                    lq.level === 1
                                      ? 'bg-emerald-100 text-emerald-900'
                                      : 'bg-white/80 text-slate-700'
                                  }`}
                                >
                                  {st.requirementTag}
                                </span>
                              </div>
                              <p className="mt-1.5 text-[11px] font-medium text-slate-600">
                                {st.requirementNote}
                              </p>

                              <MathRichText
                                content={lq.prompt}
                                className="mt-2.5 text-sm leading-relaxed font-bold text-slate-900 md:text-[15px]"
                              />

                              {lq.peerSupportTip && !tvMode && (
                                <p className="mt-2.5 flex items-start gap-1.5 rounded-xl border border-amber-200 bg-amber-50/80 px-2.5 py-1.5 text-[11px] font-semibold text-amber-950">
                                  <GraduationCap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                                  <span>{lq.peerSupportTip}</span>
                                </p>
                              )}
                            </div>

                            <div className="mt-3 space-y-2 border-t border-slate-200/70 pt-2.5">
                              <div className="flex flex-wrap gap-1.5">
                                {lq.hint && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setShownLvHint((p) => ({ ...p, [lq.id]: !p[lq.id] }))
                                    }
                                    className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-50"
                                  >
                                    <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                                    {isHintOpen ? 'Ẩn gợi ý' : 'Gợi ý'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    setShownLvAns((p) => ({ ...p, [lq.id]: !p[lq.id] }))
                                  }
                                  className="inline-flex min-h-[32px] items-center gap-1 rounded-lg border border-teal-300 bg-white px-2.5 py-1 text-[11px] font-bold text-teal-900 hover:bg-teal-50"
                                >
                                  <Eye className="h-3.5 w-3.5 text-teal-600" />
                                  {isAnsOpen ? 'Ẩn đáp án' : 'Chữa bài / đáp án'}
                                </button>
                              </div>

                              {isHintOpen && lq.hint && (
                                <div className="rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs font-medium text-amber-950">
                                  <MathRichText content={`💡 ${lq.hint}`} />
                                </div>
                              )}
                              {isAnsOpen && (
                                <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-950">
                                  <MathRichText content={`✅ ${lq.expectedAnswer}`} />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* HỌC CỤ TƯƠNG TÁC CẢM ỨNG RIÊNG THEO TỪNG TRẠM */}
                    {tier === 'khoi-hanh' && lesson.situationItems.length > 0 && (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-3.5">
                        <div className="mb-2 flex items-center justify-between">
                          <span className="text-xs font-extrabold text-emerald-900">
                            🧮 Bảng tách hàng trực quan (chạm để xem từng số):
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const allTrue: Record<string, boolean> = {};
                              lesson.situationItems.forEach((i) => {
                                allTrue[i.id] = true;
                              });
                              setRevealedRows(allTrue);
                            }}
                            className="text-xs font-bold text-emerald-700 hover:underline"
                          >
                            Hiện tất cả
                          </button>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full border-collapse text-center text-xs md:text-sm">
                            <thead>
                              <tr className="bg-emerald-100/80 text-emerald-950">
                                <th className="border border-emerald-200 px-2 py-1.5 text-left">
                                  Đối tượng
                                </th>
                                <th className="border border-emerald-200 px-2 py-1.5 font-extrabold">
                                  Phần nguyên
                                </th>
                                <th className="border border-emerald-200 px-1.5 py-1.5">,</th>
                                <th className="border border-emerald-200 px-2 py-1.5">
                                  Phần mười
                                </th>
                                <th className="border border-emerald-200 px-2 py-1.5">
                                  Phần trăm
                                </th>
                                {hasThousandths && (
                                  <th className="border border-emerald-200 px-2 py-1.5">
                                    Phần nghìn
                                  </th>
                                )}
                              </tr>
                            </thead>
                            <tbody>
                              {lesson.situationItems.map((item) => {
                                const dec = decomposeDecimal(String(item.numericValue));
                                const isShown = Boolean(revealedRows[item.id]);
                                return (
                                  <tr key={item.id} className="bg-white">
                                    <td className="border border-emerald-200 px-2 py-2 text-left font-semibold text-slate-800">
                                      {item.title} ({item.valueLabel})
                                    </td>
                                    {isShown && dec ? (
                                      <>
                                        <td className="border border-emerald-200 bg-amber-50 px-2 py-2 text-base font-extrabold text-amber-900">
                                          {dec.integerPart}
                                        </td>
                                        <td className="border border-emerald-200 px-1 py-2 font-bold">
                                          ,
                                        </td>
                                        <td className="border border-emerald-200 px-2 py-2 font-bold text-teal-800">
                                          {dec.tenths}
                                        </td>
                                        <td className="border border-emerald-200 px-2 py-2 font-bold text-slate-700">
                                          {dec.hundredths}
                                        </td>
                                        {hasThousandths && (
                                          <td className="border border-emerald-200 px-2 py-2 font-bold text-indigo-800">
                                            {dec.thousandths}
                                          </td>
                                        )}
                                      </>
                                    ) : (
                                      <td
                                        colSpan={hasThousandths ? 5 : 4}
                                        className="border border-emerald-200 px-2 py-1.5"
                                      >
                                        <button
                                          type="button"
                                          onClick={() =>
                                            setRevealedRows((prev) => ({
                                              ...prev,
                                              [item.id]: true,
                                            }))
                                          }
                                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white hover:bg-emerald-700"
                                        >
                                          <Eye className="h-3.5 w-3.5" /> Chạm tách số
                                        </button>
                                      </td>
                                    )}
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {tier === 'tang-toc' && lesson.situationItems.length >= 2 && (
                      <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-3.5">
                        <p className="mb-2 text-xs font-extrabold text-sky-900">
                          👆 Tương tác trên Tivi: chạm lần lượt theo thứ tự từ lớn nhất → bé nhất:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {lesson.situationItems.map((item) => {
                            const orderIdx = selectedOrderIds.indexOf(item.id);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => handleToggleOrderSelect(item.id)}
                                className={`min-h-[42px] rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                                  orderIdx >= 0
                                    ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                                    : 'border-slate-300 bg-white text-slate-800 hover:border-sky-400'
                                }`}
                              >
                                {orderIdx >= 0 ? `#${orderIdx + 1} ` : ''}
                                {item.title} ({item.valueLabel})
                              </button>
                            );
                          })}
                        </div>

                        <div className="mt-2.5 flex items-center gap-2">
                          <button
                            type="button"
                            disabled={selectedOrderIds.length !== lesson.situationItems.length}
                            onClick={handleVerifyOrder}
                            className="min-h-[38px] rounded-lg bg-sky-700 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-sky-800 disabled:opacity-40"
                          >
                            Kiểm tra thứ tự
                          </button>
                          {selectedOrderIds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrderIds([]);
                                setOrderCheckResult(null);
                              }}
                              className="min-h-[38px] rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-600"
                            >
                              Chọn lại
                            </button>
                          )}
                        </div>

                        {orderCheckResult && (
                          <div
                            role="status"
                            aria-live="polite"
                            className={`mt-2.5 rounded-lg p-2.5 text-xs font-bold ${
                              orderCheckResult === 'correct'
                                ? 'bg-emerald-100 text-emerald-900'
                                : 'bg-rose-100 text-rose-900'
                            }`}
                          >
                            {orderCheckResult === 'correct'
                              ? '✓ Chính xác tuyệt vời! Thứ tự giảm dần hoàn toàn đúng quy tắc.'
                              : '✗ Chưa đúng thứ tự từ lớn nhất đến bé nhất. Hãy kiểm tra phần nguyên rồi đến hàng phần mười nhé!'}
                          </div>
                        )}
                      </div>
                    )}

                    {tier === 'but-pha' && lesson.situationItems.length > 0 && (
                      <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-3.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-950">
                            <Ruler className="h-4 w-4 text-amber-700" /> Trục số tương tác ({minLine} → {maxLine} {lesson.situationItems[0]?.unit || ''})
                          </span>
                          <button
                            type="button"
                            onClick={() => setShowUnitConversion((v) => !v)}
                            className="rounded-lg border border-amber-300 bg-white px-2.5 py-1 text-[11px] font-bold text-amber-900 hover:bg-amber-100"
                          >
                            {showUnitConversion ? 'Ẩn đổi đơn vị' : '🔄 Kiểm chứng đổi đơn vị'}
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {lesson.situationItems.map((item) => {
                            const pinned = pinnedOnLineIds.includes(item.id);
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() =>
                                  setPinnedOnLineIds((prev) =>
                                    pinned
                                      ? prev.filter((x) => x !== item.id)
                                      : [...prev, item.id],
                                  )
                                }
                                className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-bold transition ${
                                  pinned
                                    ? 'border-orange-600 bg-orange-600 text-white'
                                    : 'border-amber-300 bg-white text-slate-800 hover:bg-amber-100'
                                }`}
                              >
                                📍 {pinned ? 'Đã đặt: ' : 'Đặt lên tia số: '}
                                {item.valueLabel}
                              </button>
                            );
                          })}
                        </div>

                        {(() => {
                          const pinnedWithPct = lesson.situationItems
                            .filter((i) => pinnedOnLineIds.includes(i.id))
                            .map((item) => ({
                              item,
                              pct: Math.min(
                                96,
                                Math.max(4, ((item.numericValue - minLine) / safeSpan) * 100),
                              ),
                            }))
                            .sort((a, b) => a.pct - b.pct);

                          const lastLanePct = [-Infinity, -Infinity];
                          const placedPins = pinnedWithPct.map((entry) => {
                            let lane = 0;
                            if (entry.pct - lastLanePct[0] < 26) {
                              lane = entry.pct - lastLanePct[1] >= 26 ? 1 : 1;
                            }
                            lastLanePct[lane] = entry.pct;
                            return { ...entry, lane };
                          });
                          const hasUpperLane = placedPins.some((p) => p.lane === 1);

                          return (
                            <div
                              className={`relative mt-4 pb-6 ${
                                hasUpperLane ? 'pt-14' : 'pt-8'
                              }`}
                            >
                              <div className="h-2 w-full rounded-full bg-slate-300" />
                              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                                const val = +(minLine + ratio * safeSpan).toFixed(2);
                                return (
                                  <div
                                    key={ratio}
                                    style={{ left: `${ratio * 100}%` }}
                                    className={`absolute -translate-x-1/2 text-center ${
                                      hasUpperLane ? 'top-[52px]' : 'top-[28px]'
                                    }`}
                                  >
                                    <div className="mx-auto h-3.5 w-0.5 bg-slate-600" />
                                    <span className="mt-1 block text-[11px] font-bold text-slate-700">
                                      {String(val).replace('.', ',')}
                                    </span>
                                  </div>
                                );
                              })}

                              {placedPins.map(({ item, pct, lane }) => {
                                const topClass = hasUpperLane
                                  ? lane === 1
                                    ? 'top-0'
                                    : 'top-[26px]'
                                  : 'top-[2px]';
                                const stemClass = hasUpperLane && lane === 1 ? 'h-9' : 'h-3';
                                return (
                                  <div
                                    key={item.id}
                                    style={{ left: `${pct}%` }}
                                    className={`absolute ${topClass} -translate-x-1/2 animate-fade-slide`}
                                  >
                                    <span className="relative z-10 block whitespace-nowrap rounded-md bg-orange-600 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-sm">
                                      {item.valueLabel}
                                    </span>
                                    <div className={`mx-auto w-0.5 bg-orange-600 ${stemClass}`} />
                                  </div>
                                );
                              })}
                            </div>
                          );
                        })()}

                        {showUnitConversion && (
                          <div className="rounded-lg border border-amber-300 bg-white p-2.5 text-xs text-slate-800 animate-fade-slide">
                            <strong className="text-amber-900">Cách kiểm chứng đổi ra đơn vị nhỏ hơn (× 1000):</strong>
                            <ul className="mt-1 space-y-0.5 font-semibold">
                              {lesson.situationItems.map((i) => (
                                <li key={i.id}>
                                  • {i.title}: {i.valueLabel} ={' '}
                                  <span className="font-extrabold text-orange-700">
                                    {Math.round(i.numericValue * 1000).toLocaleString('vi-VN')}
                                  </span>{' '}
                                  {getSmallerUnit(i.unit)}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}

                    {/* HỘP GỢI Ý MỞ KHÓA TỪNG BƯỚC CHUNG (KHÔNG LỘ ĐÁP ÁN) */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-800">
                          💡 Gợi ý dẫn dắt chung của trạm ({hintCount}/{task.progressiveHints.length}):
                        </span>
                        {hintCount < task.progressiveHints.length && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedHints((prev) => ({
                                ...prev,
                                [tier]: prev[tier] + 1,
                              }))
                            }
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1 text-xs font-bold text-amber-900 transition hover:bg-amber-100"
                          >
                            <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                            Mở gợi ý bước {hintCount + 1}
                          </button>
                        )}
                      </div>

                      {task.progressiveHints.slice(0, hintCount).map((h, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-amber-200 bg-amber-50/80 p-2.5 text-xs font-medium text-amber-950 animate-fade-slide"
                        >
                          {h}
                        </div>
                      ))}
                    </div>

                    {/* BẢNG SHOW KẾT QUẢ CÁC NHÓM & CHỮA BÀI TỪNG TRẠM (Chế độ tuần tự) */}
                    {flowMode === 'sequential' && (
                      <>
                        <GroupStationShowcase
                          lesson={lesson}
                          station={tier}
                          students={students}
                          results={groupResults}
                          onUpdateResult={(gName, patch) => onUpdateGroupResult(tier, gName, patch)}
                          onPinToBoard={onPinToBoard}
                          onAwardGroupStars={onAwardGroupStars}
                          hasApiKey={hasApiKey}
                          provider={provider}
                          onOpenApiModal={onOpenApiModal}
                          tvMode={tvMode}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-300 bg-emerald-50/70 p-4">
                          <p className="text-xs font-bold text-emerald-950 md:text-sm">
                            {tier === 'but-pha'
                              ? '🎉 Đã hoàn thành cả 3 trạm! Bấm để chuyển sang Bước 4: Bức tường đa cách giải tổng hợp.'
                              : `Sau khi hiển thị kết quả các nhóm và chữa bài xong tại ${meta.name}, bấm để chuyển sang trạm tiếp theo:`}
                          </p>
                          <button
                            type="button"
                            onClick={() => handleFinishAndAdvanceStation(tier)}
                            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:from-emerald-700 hover:to-teal-700"
                          >
                            {tier === 'khoi-hanh'
                              ? '✅ Chốt trạm Khởi hành → Sang trạm Tăng tốc'
                              : tier === 'tang-toc'
                                ? '✅ Chốt trạm Tăng tốc → Sang trạm Bứt phá'
                                : '✅ Hoàn thành 3 trạm → Sang Bước 4: Đa cách giải'}
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Ghi chú riêng của GV */}
                {!tvMode && (
                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
                    <strong>👩‍🏫 Lưu ý GV:</strong> {task.teacherGuidance}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* KHỐI 3: LIVE DASHBOARD THEO DÕI TIẾN ĐỘ REAL-TIME */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white p-5 shadow-sm md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 md:text-lg">
                📊 Bảng theo dõi tiến độ học tập trực tiếp
              </h3>
              <p className="text-xs text-slate-600">
                Giáo viên đi quan sát lớp và chạm 1 lần vào tên học sinh trên màn hình để cập nhật trạng thái tức thời.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsSimulatingLive((v) => !v)}
              className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold transition ${
                isSimulatingLive
                  ? 'bg-rose-600 text-white shadow-sm'
                  : 'border border-indigo-300 bg-indigo-50 text-indigo-900 hover:bg-indigo-100'
              }`}
            >
              <Sparkles className="h-4 w-4" />
              {isSimulatingLive
                ? '⏹ Dừng mô phỏng tiến độ'
                : '▶ Mô phỏng tiến độ trực tiếp (thử nghiệm)'}
            </button>
          </div>
        </div>

        {/* Cảnh báo thông minh khi phát hiện HS đang gặp khó khăn -> nối thẳng sang Bước 5 AI Ứng biến nóng (ẩn danh tự động) */}
        {strugglingStudents.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-950"
          >
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600" />
              <span>
                Phát hiện <strong>{strugglingStudents.length} học sinh</strong> (
                {strugglingStudents.map((s) => s.name).join(', ')}) đang cần hỗ trợ trực tiếp!
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onJumpToCopilotWithIssue(
                  `Có ${strugglingStudents.length} học sinh đang lúng túng khi thực hiện nhiệm vụ bài "${lesson.lessonCode}: ${lesson.title}", cần một câu hỏi dẫn dắt từng bước để tự nhận ra quy tắc và sửa nhầm lẫn (không lộ đáp án).`,
                )
              }
              className="min-h-[40px] rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-rose-700"
            >
              ⚡ Nhờ AI tạo câu hỏi gỡ rối ngay
            </button>
          </div>
        )}

        {/* Thanh tiến độ % của 3 Trạm */}
        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          {stations.map((tier) => {
            const meta = STATION_META[tier];
            const list = students.filter((s) => s.station === tier);
            const doneCount = list.filter((s) => s.status === 'completed').length;
            const percent = list.length > 0 ? Math.round((doneCount / list.length) * 100) : 0;

            return (
              <div
                key={tier}
                className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold text-slate-900">
                    {meta.emoji} {meta.name}
                  </span>
                  <span className="text-xs font-extrabold text-teal-800">
                    {doneCount}/{list.length} hoàn thành ({percent}%)
                  </span>
                </div>

                <div
                  role="progressbar"
                  aria-valuenow={percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`Tiến độ ${meta.name}: ${percent}%`}
                  className="mt-2 h-3 w-full overflow-hidden rounded-full bg-slate-200"
                >
                  <div
                    style={{ width: `${percent}%` }}
                    className={`h-full bg-gradient-to-r ${meta.headerGradient} transition-all duration-500`}
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {list.map((hs) => {
                    const st = STATUS_META[hs.status];
                    return (
                      <button
                        key={hs.id}
                        type="button"
                        onClick={() => onCycleStudentStatus(hs.id)}
                        title={`${hs.name}: ${st.label} (chạm để chuyển trạng thái)`}
                        className={`inline-flex min-h-[36px] items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition ${st.pillClass}`}
                      >
                        <span>{st.icon}</span>
                        <span>{hs.name.split(' ').slice(-2).join(' ')}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={() => onSetStationStatusAll(tier, 'completed')}
                    className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 hover:underline"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Đánh dấu cả trạm xong
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Modal phóng to ảnh SGK */}
      {zoomedSgkImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          onClick={() => setZoomedSgkImage(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-3xl bg-white p-4 shadow-2xl"
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="text-sm font-extrabold text-slate-900">{zoomedSgkImage.caption}</p>
              <button
                type="button"
                onClick={() => setZoomedSgkImage(null)}
                className="rounded-xl bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200"
              >
                Đóng
              </button>
            </div>
            <img
              src={zoomedSgkImage.url}
              alt={zoomedSgkImage.caption}
              className="mx-auto max-h-[78vh] w-full rounded-2xl object-contain"
            />
          </div>
        </div>
      )}

      {/* Spotlight Modal phóng to Tivi */}
      <SpotlightModal
        isOpen={Boolean(spotlightData)}
        onClose={() => setSpotlightData(null)}
        badgeText={spotlightData?.badgeText || ''}
        title={spotlightData?.title || ''}
        mainContent={spotlightData?.mainContent || ''}
        hints={spotlightData?.hints || []}
      />
    </div>
  );
};
