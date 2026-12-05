import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  MessagesSquare,
  RefreshCw,
  Sparkles,
  Users,
  Wand2,
  Zap,
} from 'lucide-react';
import type {
  AiProvider,
  ClassroomRoster,
  DifferentiatedLesson,
  GroupStationResult,
  Question,
  SolutionPost,
  StationTier,
  Student,
  StudentLiveStatus,
} from './types/education';
import { INITIAL_STUDENTS_5A, SAMPLE_LESSONS } from './data/sampleLessons';
import { apiKeyManager } from './services/apiKeyManager';
import {
  ACTIVE_LESSON_KEY,
  OPEN_TAB_KEY,
  loadCustomLessons,
  saveCustomLessons,
} from './services/lessonStore';
import { setModelFallbackListener } from './services/geminiService';
import {
  createEmptyGroupResult,
  loadClassrooms,
  saveClassrooms,
} from './utils/classroomWorkflow';
import { STATUS_META } from './utils/scoring';
import { Header } from './components/Header';
import { AuthorCredit } from './components/Author';
import { ApiKeyModal } from './components/ApiKeyModal';
import { VisitCounter } from './components/VisitCounter';
import { AiCapabilitiesBanner } from './components/AiCapabilitiesBanner';
import { ClassStationTab } from './components/tabs/ClassStationTab';
import { AiLessonStudioTab } from './components/tabs/AiLessonStudioTab';
import { LiveActivityTab } from './components/tabs/LiveActivityTab';
import { SolutionBoardTab } from './components/tabs/SolutionBoardTab';
import { AdaptivePracticeTab } from './components/tabs/AdaptivePracticeTab';

type StepTabId = 'step-1' | 'step-2' | 'step-3' | 'step-4' | 'step-5';

const AVATARS = ['🐼', '🐰', '🐻', '🐱', '🐶', '🐨', '🦊', '🐹', '🐯', '🐸', '🦁', '🦄', '🐵', '🐥', '🐧', '🦉', '🐬'];

export const App: React.FC = () => {
  // Khởi tạo & di trú model mặc định v38 theo api.md
  const [provider, setProvider] = useState<AiProvider>(() => apiKeyManager.getProvider());
  const [activeModel, setActiveModel] = useState<string>(() => {
    apiKeyManager.initializeModelMigration('gemini-3.8-flash');
    return apiKeyManager.getSavedModel(apiKeyManager.getProvider());
  });
  const [hasApiKey, setHasApiKey] = useState<boolean>(() =>
    apiKeyManager.hasAnyConfiguredKey(),
  );
  const [isApiModalOpen, setIsApiModalOpen] = useState<boolean>(false);

  // Banner thông báo tự động chuyển model/key khi quá tải (tự xóa khi xong)
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);

  // Toast thông báo thao tác lớp học
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Chế độ trình chiếu Màn hình tương tác / Tivi lớp học
  const [tvMode, setTvMode] = useState<boolean>(false);

  // Tab hiện tại (Mặc định mở Bước 3 để thấy ngay Tình huống & Tiến trình Chạy Trạm)
  const [activeTab, setActiveTab] = useState<StepTabId>(() => {
    const t = localStorage.getItem(OPEN_TAB_KEY);
    localStorage.removeItem(OPEN_TAB_KEY);
    return t === 'step-1' || t === 'step-2' || t === 'step-3' || t === 'step-4' || t === 'step-5' ? t : 'step-3';
  });

  // Danh sách bài học (7 bài/tiết mẫu chuẩn SGK + các bài GV tạo thêm bằng AI)
  const [lessons, setLessons] = useState<DifferentiatedLesson[]>(() => [
    ...SAMPLE_LESSONS,
    ...loadCustomLessons(),
  ]);

  const [activeLessonId, setActiveLessonId] = useState<string>(
    () => localStorage.getItem(ACTIVE_LESSON_KEY) || SAMPLE_LESSONS[0].id,
  );

  useEffect(() => {
    localStorage.setItem(ACTIVE_LESSON_KEY, activeLessonId);
  }, [activeLessonId]);

  // Quản lý nhiều lớp học (tương thích ngược với mathdiff5_students_v1)
  const [classroomState, setClassroomState] = useState<{
    classrooms: ClassroomRoster[];
    activeClassId: string;
  }>(() => loadClassrooms(INITIAL_STUDENTS_5A));

  const classrooms = classroomState.classrooms;
  const activeClassId = classroomState.activeClassId;
  const activeClassroom =
    classrooms.find((c) => c.id === activeClassId) ?? classrooms[0];
  const students = activeClassroom?.students ?? [];

  const updateActiveStudents = useCallback(
    (updater: (prev: Student[]) => Student[]) => {
      setClassroomState((prev) => ({
        ...prev,
        classrooms: prev.classrooms.map((c) =>
          c.id === prev.activeClassId ? { ...c, students: updater(c.students) } : c,
        ),
      }));
    },
    [],
  );

  // Lưu nhiều lớp xuống localStorage (và đồng bộ lớp đang chọn vào mathdiff5_students_v1)
  useEffect(() => {
    saveClassrooms(classroomState.classrooms, classroomState.activeClassId);
  }, [classroomState]);

  // Bức tường Padlet lưu theo từng bài học
  const [boardPostsByLesson, setBoardPostsByLesson] = useState<
    Record<string, SolutionPost[]>
  >({});

  // Kết quả làm việc của các nhóm hỗn hợp theo từng Trạm của mỗi bài học
  const [groupResultsByLesson, setGroupResultsByLesson] = useState<
    Record<string, Record<string, GroupStationResult>>
  >({});

  // Chuyển tiếp tình huống HS gặp khó khăn từ Live Dashboard sang Bước 5 AI Ứng biến nóng
  const [prefilledCopilotIssue, setPrefilledCopilotIssue] = useState<string>('');

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = setTimeout(() => setToastMsg(null), 2800);
    return () => clearTimeout(t);
  }, [toastMsg]);

  // Đăng ký listener fallbackNotice chuẩn api.md
  useEffect(() => {
    setModelFallbackListener((event) => {
      if (event.type === 'switch') {
        setFallbackNotice(
          `Đang tự động chuyển từ ${event.from} sang ${event.to} (do ${event.from} ${event.reason})...`,
        );
      } else {
        setFallbackNotice(null);
      }
    });
    return () => setModelFallbackListener(null);
  }, []);

  // Lưu các bài học AI tự tạo xuống localStorage
  useEffect(() => {
    try {
      const sampleIds = new Set(SAMPLE_LESSONS.map((s) => s.id));
      const customOnly = lessons.filter((l) => !sampleIds.has(l.id));
      saveCustomLessons(customOnly);
    } catch {
      // Ignore quota errors
    }
  }, [lessons]);

  const activeLesson =
    lessons.find((l) => l.id === activeLessonId) || lessons[0];

  const currentBoardPosts =
    boardPostsByLesson[activeLesson.id] ?? activeLesson.initialBoardPosts;

  const currentGroupResults = groupResultsByLesson[activeLesson.id] ?? {};

  // Quản lý nhiều lớp trên Bước 1
  const handleSelectClass = useCallback(
    (classId: string) => {
      setClassroomState((prev) => ({ ...prev, activeClassId: classId }));
      const target = classrooms.find((c) => c.id === classId);
      if (target) showToast(`📚 Đã chuyển sang ${target.name}!`);
    },
    [classrooms, showToast],
  );

  const handleCreateClass = useCallback(
    (name: string) => {
      const newId = `lop-${Date.now().toString(36)}`;
      setClassroomState((prev) => ({
        classrooms: [...prev.classrooms, { id: newId, name, students: [] }],
        activeClassId: newId,
      }));
      showToast(`✅ Đã tạo lớp mới "${name}"! Hãy nhập danh sách học sinh.`);
    },
    [showToast],
  );

  const handleDeleteClass = useCallback(
    (classId: string) => {
      setClassroomState((prev) => {
        if (prev.classrooms.length <= 1) return prev;
        const nextList = prev.classrooms.filter((c) => c.id !== classId);
        const nextActive =
          prev.activeClassId === classId ? nextList[0].id : prev.activeClassId;
        return { classrooms: nextList, activeClassId: nextActive };
      });
      showToast('🗑️ Đã xóa lớp học.');
    },
    [showToast],
  );

  // Các hàm điều phối Lớp học & Học sinh
  const handleMoveStudentStation = useCallback(
    (studentId: string, newStation: StationTier) => {
      updateActiveStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, station: newStation } : s)),
      );
      showToast('🔄 Đã điều chuyển trạm linh hoạt cho học sinh!');
    },
    [updateActiveStudents, showToast],
  );

  const handleUpdateStudent = useCallback(
    (studentId: string, patch: Partial<Student>) => {
      updateActiveStudents((prev) =>
        prev.map((s) => (s.id === studentId ? { ...s, ...patch } : s)),
      );
    },
    [updateActiveStudents],
  );

  const handleDeleteStudent = useCallback(
    (studentId: string) => {
      updateActiveStudents((prev) => prev.filter((s) => s.id !== studentId));
      showToast('🗑️ Đã xóa học sinh khỏi lớp.');
    },
    [updateActiveStudents, showToast],
  );

  const handleClearAllStudents = useCallback(() => {
    updateActiveStudents(() => []);
    showToast('🧹 Đã xóa toàn bộ học sinh lớp hiện tại — sẵn sàng nạp danh sách mới!');
  }, [updateActiveStudents, showToast]);

  const handleReplaceAllStudents = useCallback(
    (nextStudents: Student[], msg?: string) => {
      updateActiveStudents(() => nextStudents);
      if (msg) showToast(msg);
    },
    [updateActiveStudents, showToast],
  );

  const handleAwardBadge = useCallback(
    (studentId: string, badgeId: string, points: number) => {
      updateActiveStudents((prev) =>
        prev.map((s) =>
          s.id === studentId
            ? {
                ...s,
                stars: s.stars + points,
                xp: s.xp + points * 10,
                badges: [...s.badges, badgeId],
              }
            : s,
        ),
      );
      showToast(`🌟 Đã thưởng +${points} sao khích lệ!`);
    },
    [updateActiveStudents, showToast],
  );

  const handleAwardStationBonus = useCallback(
    (station: StationTier, points: number) => {
      updateActiveStudents((prev) =>
        prev.map((s) =>
          s.station === station
            ? { ...s, stars: s.stars + points, xp: s.xp + points * 10 }
            : s,
        ),
      );
      showToast(`🎉 Đã thưởng +${points} sao cho toàn bộ thành viên trong trạm!`);
    },
    [updateActiveStudents, showToast],
  );

  const handleAwardGroupStars = useCallback(
    (groupName: string, points: number) => {
      updateActiveStudents((prev) =>
        prev.map((s) =>
          s.mixedGroup === groupName || (!s.mixedGroup && s.groupTable === groupName)
            ? { ...s, stars: s.stars + points, xp: s.xp + points * 10 }
            : s,
        ),
      );
      showToast(`🌟 Đã thưởng +${points} sao cho toàn bộ thành viên ${groupName}!`);
    },
    [updateActiveStudents, showToast],
  );

  const handleAddBulkStudents = useCallback(
    (entries: { name: string; station?: StationTier }[], defaultStation: StationTier) => {
      const added: Student[] = entries.map((entry, idx) => ({
        id: `hs-custom-${Date.now()}-${idx}`,
        name: entry.name,
        avatar: AVATARS[idx % AVATARS.length],
        groupTable: `Tổ ${(idx % 4) + 1}`,
        station: entry.station ?? defaultStation,
        status: 'working',
        stars: 5,
        xp: 50,
        badges: [],
        hintsUsed: 0,
        completedExercises: 0,
      }));
      updateActiveStudents((prev) => [...prev, ...added]);
      showToast(`✅ Đã thêm ${added.length} học sinh vào ${activeClassroom?.name || 'lớp học'}!`);
    },
    [updateActiveStudents, activeClassroom?.name, showToast],
  );

  const handleCycleStudentStatus = useCallback(
    (studentId: string) => {
      updateActiveStudents((prev) =>
        prev.map((s) => {
          if (s.id !== studentId) return s;
          const nextStatus = STATUS_META[s.status].next;
          return {
            ...s,
            status: nextStatus,
            stars: nextStatus === 'completed' ? s.stars + 1 : s.stars,
          };
        }),
      );
    },
    [updateActiveStudents],
  );

  const handleSetStationStatusAll = useCallback(
    (station: StationTier, status: StudentLiveStatus) => {
      updateActiveStudents((prev) =>
        prev.map((s) => (s.station === station ? { ...s, status } : s)),
      );
      showToast('✅ Đã cập nhật tiến độ cho toàn bộ trạm!');
    },
    [updateActiveStudents, showToast],
  );

  // Các hàm cập nhật bài học, kết quả nhóm và bức tường đa cách giải
  const handleAddGeneratedLesson = (newLesson: DifferentiatedLesson) => {
    setLessons((prev) => [{ ...newLesson, updatedAt: Date.now() }, ...prev]);
    setActiveLessonId(newLesson.id);
    showToast('✨ Đã tạo kịch bản phân hóa mới! Thầy/cô hãy kiểm duyệt trước khi phát bài.');
  };

  const handleUpdateActiveLesson = (updated: DifferentiatedLesson) => {
    setLessons((prev) =>
      prev.map((l) => (l.id === updated.id ? { ...updated, updatedAt: Date.now() } : l)),
    );
  };

  const handleAppendPracticeQuestions = (newQuestions: Question[]) => {
    handleUpdateActiveLesson({
      ...activeLesson,
      practiceQuestions: [...activeLesson.practiceQuestions, ...newQuestions],
    });
    showToast(`🚀 Đã nạp thêm ${newQuestions.length} câu hỏi tiếp nối của AI vào phần luyện tập!`);
  };

  const handleApproveAndLaunch = () => {
    handleUpdateActiveLesson({ ...activeLesson, isApprovedByTeacher: true });
    setActiveTab('step-3');
    showToast('✅ Đã phê duyệt và chiếu nhiệm vụ 3 trạm lên màn hình Tivi!');
  };

  const handleUpdateGroupResult = (
    station: StationTier,
    groupName: string,
    patch: Partial<GroupStationResult>,
  ) => {
    const key = `${station}::${groupName}`;
    setGroupResultsByLesson((prev) => {
      const lessonMap = prev[activeLesson.id] ?? {};
      const existing = lessonMap[key] ?? createEmptyGroupResult(groupName, station);
      return {
        ...prev,
        [activeLesson.id]: {
          ...lessonMap,
          [key]: { ...existing, ...patch },
        },
      };
    });
  };

  const handleAddPost = (post: SolutionPost) => {
    setBoardPostsByLesson((prev) => ({
      ...prev,
      [activeLesson.id]: [post, ...(prev[activeLesson.id] ?? activeLesson.initialBoardPosts)],
    }));
    showToast('📌 Đã ghim cách giải của nhóm lên bức tường chung!');
  };

  const handleStarPost = (postId: string) => {
    setBoardPostsByLesson((prev) => {
      const current = prev[activeLesson.id] ?? activeLesson.initialBoardPosts;
      return {
        ...prev,
        [activeLesson.id]: current.map((p) =>
          p.id === postId ? { ...p, stars: p.stars + 1 } : p,
        ),
      };
    });
  };

  const handleRewardPracticeStudent = (
    studentId: string,
    starsEarned: number,
    xpEarned: number,
  ) => {
    updateActiveStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              stars: s.stars + starsEarned,
              xp: s.xp + xpEarned,
              status: 'completed',
              completedExercises: s.completedExercises + 1,
            }
          : s,
      ),
    );
    showToast(`🏆 Đã cộng +${starsEarned} sao và +${xpEarned} XP cho học sinh!`);
  };

  const stepTabs: {
    id: StepTabId;
    stepNum: string;
    label: string;
    sub: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'step-1',
      stepNum: 'Bước 1',
      label: 'Lớp & phân nhóm',
      sub: 'Nhóm hỗn hợp + AI 2',
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: 'step-2',
      stepNum: 'Bước 2',
      label: 'Xưởng AI soạn bài',
      sub: 'AI 1 tạo câu + Word',
      icon: <Wand2 className="h-4 w-4" />,
    },
    {
      id: 'step-3',
      stepNum: 'Bước 3',
      label: 'Chạy trạm & nhóm',
      sub: '3 mức + chiếu kết quả nhóm',
      icon: <Activity className="h-4 w-4" />,
    },
    {
      id: 'step-4',
      stepNum: 'Bước 4',
      label: 'Đa cách giải',
      sub: 'Bảng ghim + AI gợi ý hỏi',
      icon: <MessagesSquare className="h-4 w-4" />,
    },
    {
      id: 'step-5',
      stepNum: 'Bước 5',
      label: 'AI ứng biến & luyện tập',
      sub: 'AI 3·4·5·6 + trắc nghiệm',
      icon: <Zap className="h-4 w-4" />,
    },
  ];

  return (
    <div
      className={`min-h-screen bg-gradient-to-b from-teal-50/60 via-slate-50 to-emerald-50/40 text-slate-900 ${
        tvMode ? 'tv-mode-active' : ''
      }`}
    >
      {/* Banner cảnh báo vàng tự động chuyển model khi quá tải */}
      {fallbackNotice && (
        <div
          role="status"
          aria-live="polite"
          className="sticky top-0 z-50 flex items-center justify-center gap-2 border-b border-amber-300 bg-amber-100 px-4 py-2 text-xs font-bold text-amber-950"
        >
          <RefreshCw className="h-3.5 w-3.5 animate-spin text-amber-700" />
          <span>{fallbackNotice}</span>
        </div>
      )}

      {/* Toast thông báo nhanh */}
      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed right-4 bottom-5 z-50 flex items-center gap-2 rounded-2xl border border-teal-400 bg-slate-900 px-5 py-3 text-sm font-bold text-white shadow-xl animate-fade-slide"
        >
          <Sparkles className="h-4 w-4 text-amber-400" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Header */}
      <Header
        lessons={lessons}
        activeLessonId={activeLesson.id}
        onSelectLesson={(id) => setActiveLessonId(id)}
        onJumpToStudio={() => setActiveTab('step-2')}
        tvMode={tvMode}
        onToggleTvMode={() => setTvMode((v) => !v)}
        hasApiKey={hasApiKey}
        provider={provider}
        activeModel={activeModel}
        onOpenApiModal={() => setIsApiModalOpen(true)}
      />

      {/* Trung tâm 6 Năng lực AI Sư phạm (tự ẩn khi bật Chế độ Tivi) */}
      {!tvMode && (
        <AiCapabilitiesBanner
          onJumpToTab={(t) => setActiveTab(t)}
          hasApiKey={hasApiKey}
          onOpenApiModal={() => setIsApiModalOpen(true)}
        />
      )}

      {/* Thanh Điều hướng 5 Bước chuẩn Biện pháp 3 */}
      <nav
        aria-label="Quy trình 5 bước tổ chức dạy học phân hóa"
        className="mx-auto mt-3 max-w-7xl px-4 md:px-6"
      >
        <div className="grid grid-cols-2 gap-2 rounded-2xl border border-teal-200/80 bg-white p-2 shadow-xs sm:grid-cols-5">
          {stepTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? 'step' : undefined}
                className={`flex min-h-[54px] flex-col items-start justify-center rounded-xl px-3.5 py-2 text-left transition ${
                  isActive
                    ? 'bg-gradient-to-r from-teal-600 to-emerald-600 text-white shadow-md'
                    : 'bg-slate-50/70 text-slate-700 hover:bg-teal-50/70'
                }`}
              >
                <div className="flex items-center gap-1.5 text-xs font-extrabold opacity-90">
                  {tab.icon}
                  <span>{tab.stepNum}</span>
                </div>
                <span className="mt-0.5 text-sm font-extrabold leading-tight">
                  {tab.label}
                </span>
                {!tvMode && (
                  <span
                    className={`text-[11px] ${
                      isActive ? 'text-teal-100' : 'text-slate-500'
                    }`}
                  >
                    {tab.sub}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Nội dung chính theo từng Bước */}
      <main className="mx-auto max-w-7xl px-4 py-6 md:px-6">
        {activeTab === 'step-1' && (
          <ClassStationTab
            classrooms={classrooms}
            activeClassId={activeClassId}
            classroomName={activeClassroom?.name || 'Lớp 5A'}
            students={students}
            lessonTitle={`${activeLesson.lessonCode}: ${activeLesson.title}`}
            tvMode={tvMode}
            hasApiKey={hasApiKey}
            provider={provider}
            onOpenApiModal={() => setIsApiModalOpen(true)}
            onSelectClass={handleSelectClass}
            onCreateClass={handleCreateClass}
            onDeleteClass={handleDeleteClass}
            onMoveStudentStation={handleMoveStudentStation}
            onUpdateStudent={handleUpdateStudent}
            onDeleteStudent={handleDeleteStudent}
            onClearAllStudents={handleClearAllStudents}
            onReplaceAllStudents={handleReplaceAllStudents}
            onAwardBadge={handleAwardBadge}
            onAwardStationBonus={handleAwardStationBonus}
            onAddBulkStudents={handleAddBulkStudents}
            onResetDefaultClass={() => {
              updateActiveStudents(() => INITIAL_STUDENTS_5A);
              showToast('🔄 Đã khôi phục danh sách mẫu lớp 5A!');
            }}
          />
        )}

        {activeTab === 'step-2' && (
          <AiLessonStudioTab
            activeLesson={activeLesson}
            hasApiKey={hasApiKey}
            provider={provider}
            onOpenApiModal={() => setIsApiModalOpen(true)}
            onAddGeneratedLesson={handleAddGeneratedLesson}
            onUpdateActiveLesson={handleUpdateActiveLesson}
            onApproveAndLaunch={handleApproveAndLaunch}
          />
        )}

        {activeTab === 'step-3' && (
          <LiveActivityTab
            lesson={activeLesson}
            students={students}
            tvMode={tvMode}
            hasApiKey={hasApiKey}
            provider={provider}
            groupResults={currentGroupResults}
            onOpenApiModal={() => setIsApiModalOpen(true)}
            onUpdateGroupResult={handleUpdateGroupResult}
            onPinToBoard={handleAddPost}
            onAwardGroupStars={handleAwardGroupStars}
            onGoToStep4={() => setActiveTab('step-4')}
            onCycleStudentStatus={handleCycleStudentStatus}
            onSetStationStatusAll={handleSetStationStatusAll}
            onJumpToCopilotWithIssue={(issueText) => {
              setPrefilledCopilotIssue(issueText);
              setActiveTab('step-5');
            }}
          />
        )}

        {activeTab === 'step-4' && (
          <SolutionBoardTab
            lesson={activeLesson}
            posts={currentBoardPosts}
            tvMode={tvMode}
            hasApiKey={hasApiKey}
            provider={provider}
            onOpenApiModal={() => setIsApiModalOpen(true)}
            onAddPost={handleAddPost}
            onStarPost={handleStarPost}
          />
        )}

        {activeTab === 'step-5' && (
          <AdaptivePracticeTab
            lesson={activeLesson}
            students={students}
            tvMode={tvMode}
            hasApiKey={hasApiKey}
            provider={provider}
            prefilledIssue={prefilledCopilotIssue}
            onClearPrefilledIssue={() => setPrefilledCopilotIssue('')}
            onOpenApiModal={() => setIsApiModalOpen(true)}
            onRewardPracticeStudent={handleRewardPracticeStudent}
            onAppendPracticeQuestions={handleAppendPracticeQuestions}
          />
        )}
      </main>

      {/* Footer & Bộ đếm lượt truy cập thực tế */}
      <footer className="mt-10 border-t border-teal-200/70 bg-white/80 py-6">
        <div className="mx-auto max-w-7xl space-y-3 px-4 text-center md:px-6">
          <p className="text-xs font-semibold text-slate-600">
            <strong>MathDiff 5 AI</strong> — Hỗ trợ thực hiện <em>Biện pháp 3: Vận dụng trí tuệ nhân tạo hỗ trợ tổ chức hoạt động dạy học phân hóa trên lớp</em> (môn Toán lớp 5 • bộ Kết nối tri thức với cuộc sống)
          </p>
          <AuthorCredit />
          <VisitCounter />
        </div>
      </footer>

      {/* Modal Cấu hình API Key */}
      <ApiKeyModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        onSaved={(newProvider, newModel) => {
          setProvider(newProvider);
          setActiveModel(newModel);
          setHasApiKey(apiKeyManager.hasAnyConfiguredKey(newProvider));
          showToast('✅ Đã lưu cấu hình kết nối AI!');
        }}
      />
    </div>
  );
};

export default App;
