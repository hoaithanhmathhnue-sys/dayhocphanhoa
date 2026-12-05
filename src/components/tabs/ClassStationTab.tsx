import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  ArrowRightLeft,
  Award,
  Brain,
  CheckCircle2,
  CheckSquare,
  Dices,
  FolderPlus,
  Loader2,
  RotateCcw,
  Shuffle,
  Sparkles,
  Square,
  Star,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { ClassFileUpload } from '../ClassFileUpload';
import type {
  AbilityTier,
  AiGroupSuggestion,
  AiProvider,
  ClassroomRoster,
  StationTier,
  Student,
} from '../../types/education';
import { analyzeAndSuggestGroupsAI, getFriendlyErrorMessage } from '../../services/geminiService';
import {
  ABILITY_META,
  autoBuildMixedAbilityGroups,
  getDistinctGroupNames,
  inferAbilityLevel,
} from '../../utils/classroomWorkflow';
import { CLASSDOJO_BADGES, STATION_META } from '../../utils/scoring';

interface ClassStationTabProps {
  classrooms: ClassroomRoster[];
  activeClassId: string;
  classroomName: string;
  students: Student[];
  lessonTitle: string;
  tvMode: boolean;
  hasApiKey: boolean;
  provider: AiProvider;
  onOpenApiModal: () => void;
  onSelectClass: (classId: string) => void;
  onCreateClass: (name: string) => void;
  onDeleteClass: (classId: string) => void;
  onMoveStudentStation: (studentId: string, newStation: StationTier) => void;
  onUpdateStudent: (studentId: string, patch: Partial<Student>) => void;
  onDeleteStudent: (studentId: string) => void;
  onClearAllStudents: () => void;
  onReplaceAllStudents: (nextStudents: Student[], toastMsg?: string) => void;
  onAwardBadge: (studentId: string, badgeId: string, points: number) => void;
  onAwardStationBonus: (station: StationTier, points: number) => void;
  onAddBulkStudents: (
    entries: { name: string; station?: StationTier }[],
    defaultStation: StationTier,
  ) => void;
  onResetDefaultClass: () => void;
}

const AVATAR_POOL = ['🐼', '🐰', '🐻', '🐱', '🐶', '🐨', '🦊', '🐹', '🐯', '🐸', '🦁', '🦄', '🐵', '🐥', '🐧', '🦉', '🐬'];

export const ClassStationTab: React.FC<ClassStationTabProps> = ({
  classrooms,
  activeClassId,
  classroomName,
  students,
  lessonTitle,
  tvMode,
  hasApiKey,
  provider,
  onOpenApiModal,
  onSelectClass,
  onCreateClass,
  onDeleteClass,
  onMoveStudentStation,
  onUpdateStudent,
  onDeleteStudent,
  onClearAllStudents,
  onReplaceAllStudents,
  onAwardBadge,
  onAwardStationBonus,
  onAddBulkStudents,
  onResetDefaultClass,
}) => {
  const [viewMode, setViewMode] = useState<'stations' | 'mixed-groups'>('stations');
  const [groupCount, setGroupCount] = useState<number>(4);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [selectedStationIds, setSelectedStationIds] = useState<string[]>([]);
  const [pickedStudent, setPickedStudent] = useState<{
    student: Student;
    label: string;
  } | null>(null);

  // Quản lý thêm lớp mới
  const [showNewClassBox, setShowNewClassBox] = useState(false);
  const [newClassName, setNewClassName] = useState('');

  // Nhập danh sách HS
  const [showImportBox, setShowImportBox] = useState(false);
  const [bulkNamesText, setBulkNamesText] = useState('');
  const [pendingEntries, setPendingEntries] = useState<{ name: string; station?: StationTier }[] | null>(null);
  const [fileNotice, setFileNotice] = useState<{ ok: boolean; msg: string } | null>(null);
  const [bulkStation, setBulkStation] = useState<StationTier>('tang-toc');

  // AI 2: Phân tích dữ liệu & đề xuất nhóm học sinh
  const [showAiGroupBox, setShowAiGroupBox] = useState(false);
  const [aiGroupMode, setAiGroupMode] = useState<'mixed-groups' | 'three-stations'>('mixed-groups');
  const [extraNote, setExtraNote] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiErr, setAiErr] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<AiGroupSuggestion | null>(null);

  const stationsOrder: StationTier[] = ['khoi-hanh', 'tang-toc', 'but-pha'];
  const nextStationOf: Record<StationTier, StationTier | null> = {
    'khoi-hanh': 'tang-toc',
    'tang-toc': 'but-pha',
    'but-pha': null,
  };
  const mixedGroupNames = useMemo(() => getDistinctGroupNames(students), [students]);

  const toggleSelectStudent = (studentId: string) => {
    setSelectedStationIds((prev) =>
      prev.includes(studentId) ? prev.filter((id) => id !== studentId) : [...prev, studentId],
    );
  };

  const toggleSelectAllInStation = (tier: StationTier) => {
    const idsInTier = students.filter((s) => s.station === tier).map((s) => s.id);
    if (idsInTier.length === 0) return;
    const allSelected = idsInTier.every((id) => selectedStationIds.includes(id));
    setSelectedStationIds((prev) => {
      if (allSelected) {
        return prev.filter((id) => !idsInTier.includes(id));
      }
      return Array.from(new Set([...prev, ...idsInTier]));
    });
  };

  const moveSelectedInStationTo = (fromTier: StationTier, targetTier: StationTier) => {
    const idsToMove = students
      .filter((s) => s.station === fromTier && selectedStationIds.includes(s.id))
      .map((s) => s.id);
    if (idsToMove.length === 0) return;
    const moveSet = new Set(idsToMove);
    const updated = students.map((s) =>
      moveSet.has(s.id) ? { ...s, station: targetTier } : s,
    );
    onReplaceAllStudents(
      updated,
      `🔄 Đã chuyển ${idsToMove.length} học sinh từ ${STATION_META[fromTier].name} sang ${STATION_META[targetTier].name}!`,
    );
    setSelectedStationIds((prev) => prev.filter((id) => !moveSet.has(id)));
  };

  const handleRandomPickStation = (station: StationTier) => {
    const pool = students.filter((s) => s.station === station);
    if (pool.length === 0) return;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPickedStudent({
      student: chosen,
      label: `${STATION_META[station].emoji} ${STATION_META[station].name}`,
    });
  };

  const handleRandomPickGroup = (groupName: string) => {
    const pool = students.filter(
      (s) => s.mixedGroup === groupName || (!s.mixedGroup && s.groupTable === groupName),
    );
    if (pool.length === 0) return;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    setPickedStudent({ student: chosen, label: groupName });
  };

  const handleImportSubmit = () => {
    if (pendingEntries && pendingEntries.length > 0) {
      onAddBulkStudents(pendingEntries, bulkStation);
      setPendingEntries(null);
      setBulkNamesText('');
      setFileNotice(null);
      setShowImportBox(false);
      return;
    }
    const lines = bulkNamesText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length === 0) return;
    onAddBulkStudents(
      lines.map((name) => ({ name })),
      bulkStation,
    );
    setBulkNamesText('');
    setFileNotice(null);
    setShowImportBox(false);
  };

  const handleAutoShuffleMixedGroups = () => {
    if (students.length === 0) return;
    const grouped = autoBuildMixedAbilityGroups(students, groupCount);
    onReplaceAllStudents(
      grouped,
      `🎲 Đã chia ngẫu nhiên ${groupCount} nhóm hỗn hợp cân bằng (Giỏi – Khá – TB) và gắn HSG hỗ trợ từng nhóm!`,
    );
    setViewMode('mixed-groups');
  };

  const handleRunAiGroupSuggest = async () => {
    if (!hasApiKey) {
      onOpenApiModal();
      return;
    }
    if (students.length === 0) {
      setAiErr('Lớp chưa có học sinh nào để AI phân tích.');
      return;
    }
    setAiBusy(true);
    setAiErr(null);
    try {
      const suggestion = await analyzeAndSuggestGroupsAI({
        lessonTitle,
        mode: aiGroupMode,
        groupCount,
        students,
        extraAssessmentText: extraNote,
      });
      setAiSuggestion(suggestion);
    } catch (e) {
      setAiErr(getFriendlyErrorMessage(e, provider));
    } finally {
      setAiBusy(false);
    }
  };

  const handleApplyAiSuggestion = () => {
    if (!aiSuggestion) return;
    const byId = new Map(aiSuggestion.assignments.map((a) => [a.studentId, a]));
    const updated = students.map((s) => {
      const rec = byId.get(s.id);
      if (!rec) return s;
      return {
        ...s,
        station: rec.recommendedStation,
        mixedGroup: rec.recommendedGroup,
        isPeerMentor: rec.isPeerMentor,
        recentNote: rec.learningNeed,
        abilityLevel:
          rec.recommendedStation === 'but-pha'
            ? ('gioi' as AbilityTier)
            : rec.recommendedStation === 'tang-toc'
              ? ('kha' as AbilityTier)
              : ('tb' as AbilityTier),
      };
    });
    onReplaceAllStudents(
      updated,
      `✅ Đã áp dụng đề xuất phân nhóm của AI (${
        aiSuggestion.mode === 'mixed-groups' ? 'nhóm hỗn hợp Giỏi – Khá – TB' : '3 trạm theo nhu cầu học tập'
      })!`,
    );
    setViewMode(aiSuggestion.mode === 'mixed-groups' ? 'mixed-groups' : 'stations');
    setAiSuggestion(null);
    setShowAiGroupBox(false);
  };

  const handleCreateClassSubmit = () => {
    if (!newClassName.trim()) return;
    onCreateClass(newClassName.trim());
    setNewClassName('');
    setShowNewClassBox(false);
    setShowImportBox(true);
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Thanh công cụ quản lý NHIỀU LỚP + Xóa HS + Phân Trạm / Nhóm hỗn hợp + AI 2 */}
      <div className="space-y-4 rounded-2xl border border-teal-200 bg-white p-4 shadow-xs md:p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <Users className="h-5 w-5 text-teal-600" />
              <h2 className="text-lg font-extrabold text-slate-900 md:text-xl">
                Bước 1: Quản lý {classroomName.replace(/^Lớp /, 'lớp ')} & phân trạm linh hoạt ({students.length} học sinh)
              </h2>
            </div>
            {!tvMode && (
              <p className="mt-1 text-sm text-slate-600">
                Hỗ trợ cả 2 mô hình: <strong>chia nhóm hỗn hợp (Giỏi – Khá – TB, HSG hỗ trợ bạn)</strong> và <strong>phân 3 trạm theo nhu cầu học tập</strong> — quản lý nhiều lớp, thêm/xóa học sinh dễ dàng.
              </p>
            )}
          </div>

          {/* Bộ chuyển lớp & Thêm / Xóa lớp */}
          {!tvMode && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Chọn lớp học đang dạy"
                value={activeClassId}
                onChange={(e) => onSelectClass(e.target.value)}
                className="min-h-[42px] rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-bold text-slate-900"
              >
                {classrooms.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.students.length} HS)
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setShowNewClassBox((v) => !v)}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-indigo-300 bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-900 hover:bg-indigo-100"
              >
                <FolderPlus className="h-4 w-4" /> Thêm lớp khác
              </button>

              {classrooms.length > 1 && (
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`Xóa hoàn toàn "${classroomName}" và danh sách học sinh của lớp này?`)) {
                      onDeleteClass(activeClassId);
                    }
                  }}
                  className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Xóa lớp này
                </button>
              )}
            </div>
          )}
        </div>

        {/* Form tạo lớp mới */}
        {showNewClassBox && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3 animate-fade-slide">
            <input
              type="text"
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCreateClassSubmit()}
              placeholder="Nhập tên lớp mới (VD: Lớp 5B, Lớp 5C...)"
              className="min-h-[40px] flex-1 rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCreateClassSubmit}
              className="min-h-[40px] rounded-xl bg-indigo-600 px-4 text-xs font-extrabold text-white hover:bg-indigo-700"
            >
              Tạo lớp mới (trống)
            </button>
            <button
              type="button"
              onClick={() => setShowNewClassBox(false)}
              className="min-h-[40px] rounded-xl px-3 text-xs font-bold text-slate-600 hover:bg-slate-200/70"
            >
              Hủy
            </button>
          </div>
        )}

        {/* Thanh hành động chính: Đổi chế độ xem + Chia nhóm hỗn hợp + AI 2 + Thêm/Xóa HS */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setViewMode('mixed-groups')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                viewMode === 'mixed-groups'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              👥 Nhóm hỗn hợp (Giỏi – Khá – TB)
            </button>
            <button
              type="button"
              onClick={() => setViewMode('stations')}
              className={`min-h-[40px] rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition ${
                viewMode === 'stations'
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-700 hover:bg-white'
              }`}
            >
              🌱 3 trạm năng lượng
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Chia nhóm hỗn hợp ngẫu nhiên 1-click */}
            <div className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50/70 px-2.5 py-1">
              <label className="text-xs font-bold text-indigo-950">
                Số nhóm:
                <select
                  value={groupCount}
                  onChange={(e) => setGroupCount(Number(e.target.value))}
                  className="ml-1 rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs font-extrabold"
                >
                  {[3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} nhóm
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                onClick={handleAutoShuffleMixedGroups}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-indigo-700"
              >
                <Shuffle className="h-3.5 w-3.5" /> Chia ngẫu nhiên Giỏi – Khá – TB
              </button>
            </div>

            {/* AI 2: Phân tích dữ liệu & đề xuất nhóm */}
            <button
              type="button"
              onClick={() => setShowAiGroupBox((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-3.5 py-2 text-xs font-extrabold text-white shadow-xs transition hover:from-amber-600 hover:to-orange-700"
            >
              <Brain className="h-4 w-4" /> AI 2: Phân tích & đề xuất nhóm
            </button>

            <button
              type="button"
              onClick={() => setShowImportBox((v) => !v)}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-xs font-bold text-teal-900 transition hover:bg-teal-100"
            >
              <UserPlus className="h-4 w-4" /> Thêm HS lớp thật
            </button>

            {!tvMode && students.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `Xóa toàn bộ ${students.length} học sinh hiện có trong "${classroomName}" để nạp danh sách mới?`,
                    )
                  ) {
                    onClearAllStudents();
                  }
                }}
                className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-700 transition hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Xóa hết HS
              </button>
            )}

            {!tvMode && (
              <button
                type="button"
                onClick={onResetDefaultClass}
                className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Khôi phục lớp mẫu 5A
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Bảng AI 2: Phân tích dữ liệu & đề xuất nhóm học sinh (ẩn danh HS01..) */}
      {showAiGroupBox && (
        <div className="space-y-4 rounded-2xl border-2 border-amber-300 bg-amber-50/50 p-5 shadow-sm animate-fade-slide">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-base font-extrabold text-amber-950">
                <Brain className="h-5 w-5 text-amber-700" /> AI 2: Phân tích dữ liệu học tập & đề xuất nhóm học sinh
              </h3>
              <p className="mt-0.5 text-xs text-slate-700">
                Hệ thống tự động <strong>ẩn danh họ tên thành mã HS01, HS02...</strong> trước khi gửi dữ liệu (sao, XP, số lần cần gợi ý, ghi chú biểu hiện) tới Gemini AI — bảo mật tuyệt đối quyền riêng tư học sinh.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAiGroupBox(false)}
              className="text-xs font-bold text-slate-500 hover:text-slate-800"
            >
              Đóng
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <label className="text-xs font-bold text-slate-700">
              Mục tiêu chia nhóm AI đề xuất:
              <select
                value={aiGroupMode}
                onChange={(e) => setAiGroupMode(e.target.value as 'mixed-groups' | 'three-stations')}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold"
              >
                <option value="mixed-groups">
                  👥 Nhóm hỗn hợp (Giỏi – Khá – TB, có HSG hỗ trợ)
                </option>
                <option value="three-stations">
                  🌱 Phân 3 trạm theo nhu cầu học tập (Biện pháp 1 & 3)
                </option>
              </select>
            </label>

            <label className="text-xs font-bold text-slate-700 md:col-span-2">
              Ghi chú khảo sát đầu vào / biểu hiện cần AI chú ý (tùy chọn — không ghi tên thật):
              <input
                type="text"
                value={extraNote}
                onChange={(e) => setExtraNote(e.target.value)}
                placeholder="VD: HS03, HS06 hay quên chữ số 0 giữ chỗ; HS02 cần rèn đổi đơn vị đo..."
                className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
              />
            </label>
          </div>

          {aiErr && (
            <div role="alert" className="flex items-center gap-2 rounded-xl border border-rose-300 bg-rose-50 p-3 text-xs font-semibold text-rose-900">
              <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{aiErr}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={aiBusy}
              onClick={() => void handleRunAiGroupSuggest()}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-slate-900 px-5 py-2 text-xs font-extrabold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {aiBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4 text-amber-400" />}
              {aiBusy ? 'AI đang phân tích dữ liệu lớp...' : 'Phân tích dữ liệu & đề xuất chia nhóm bằng AI'}
            </button>
          </div>

          {aiSuggestion && (
            <div className="space-y-3 rounded-2xl border-2 border-emerald-400 bg-white p-4 shadow-sm animate-fade-slide">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-700 px-3 py-1 text-xs font-extrabold text-white">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Đề xuất của AI — giáo viên thẩm định trước khi áp dụng
                </span>
                <button
                  type="button"
                  onClick={handleApplyAiSuggestion}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-extrabold text-white hover:bg-emerald-700"
                >
                  ✅ Áp dụng danh sách nhóm AI đề xuất
                </button>
              </div>
              <p className="text-sm font-bold text-slate-900">{aiSuggestion.summary}</p>
              <p className="text-xs text-slate-600">
                <strong>Tiêu chí phân tích:</strong> {aiSuggestion.rationale}
              </p>

              <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-200">
                <table className="w-full text-left text-xs">
                  <thead className="sticky top-0 bg-slate-100 font-bold text-slate-700">
                    <tr>
                      <th className="px-3 py-2">Mã</th>
                      <th className="px-3 py-2">Học sinh</th>
                      <th className="px-3 py-2">Nhóm hỗn hợp</th>
                      <th className="px-3 py-2">Trạm nhu cầu</th>
                      <th className="px-3 py-2">Nhu cầu hỗ trợ AI nhận diện</th>
                    </tr>
                  </thead>
                  <tbody>
                    {aiSuggestion.assignments.map((a) => (
                      <tr key={a.studentId} className="border-t border-slate-100">
                        <td className="px-3 py-1.5 font-mono font-bold text-slate-500">{a.studentCode}</td>
                        <td className="px-3 py-1.5 font-bold text-slate-900">
                          {a.studentName}{' '}
                          {a.isPeerMentor && (
                            <span className="ml-1 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                              ⭐ HSG hỗ trợ
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-1.5 font-bold text-indigo-800">{a.recommendedGroup}</td>
                        <td className="px-3 py-1.5">
                          {STATION_META[a.recommendedStation].emoji}{' '}
                          {STATION_META[a.recommendedStation].name}
                        </td>
                        <td className="px-3 py-1.5 text-slate-600">{a.learningNeed}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Form nhập nhanh danh sách học sinh của giáo viên */}
      {showImportBox && (
        <div className="rounded-2xl border-2 border-teal-300 bg-teal-50/50 p-5 shadow-sm animate-fade-slide">
          <h3 className="text-base font-bold text-teal-950">
            📋 Dán danh sách học sinh cho {classroomName} (mỗi dòng 1 họ tên) hoặc tải file Excel/Word
          </h3>
          <div className="mt-3 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <textarea
                rows={4}
                value={bulkNamesText}
                onChange={(e) => {
                  setBulkNamesText(e.target.value);
                  setPendingEntries(null);
                }}
                placeholder={'Nguyễn Văn Nam\nTrần Thị Mai Anh\nLê Hoàng Bách...'}
                className="w-full rounded-xl border border-slate-300 bg-white p-3 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div className="flex flex-col justify-between space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  Xếp vào trạm ban đầu (nếu file không ghi cột Trạm):
                </label>
                <select
                  value={bulkStation}
                  onChange={(e) => setBulkStation(e.target.value as StationTier)}
                  className="min-h-[44px] w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-semibold"
                >
                  <option value="khoi-hanh">🌱 Trạm Khởi hành</option>
                  <option value="tang-toc">🚀 Trạm Tăng tốc</option>
                  <option value="but-pha">🌟 Trạm Bứt phá</option>
                </select>
                <p className="mt-1.5 text-xs text-slate-500">
                  Avatar ngộ nghĩnh ({AVATAR_POOL.slice(0, 5).join(' ')}) được gán tự động và lưu bền vững theo từng lớp.
                </p>
              </div>
              <ClassFileUpload
                className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-900 transition hover:bg-emerald-100 disabled:opacity-50"
                onError={(m) => setFileNotice({ ok: false, msg: m })}
                onLoaded={(res, fileName) => {
                  setBulkNamesText(res.entries.map((e) => e.name).join('\n'));
                  setPendingEntries(res.entries);
                  const st = res.entries.find((e) => e.station)?.station;
                  if (st && res.entries.every((e) => !e.station || e.station === st)) setBulkStation(st);
                  setFileNotice({
                    ok: true,
                    msg: `Đã đọc ${res.entries.length} họ tên từ "${fileName}" (${res.source}). Kiểm tra lại rồi bấm "Lưu thêm vào lớp học".`,
                  });
                }}
              />
              {fileNotice && (
                <p
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold ${
                    fileNotice.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'
                  }`}
                >
                  {fileNotice.msg}
                </p>
              )}
              <button
                type="button"
                onClick={handleImportSubmit}
                className="min-h-[44px] w-full rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-teal-700"
              >
                Lưu thêm vào {classroomName}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hộp kết quả gọi ngẫu nhiên đại diện lên bảng tương tác */}
      {pickedStudent && (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-amber-400 bg-gradient-to-r from-amber-50 via-yellow-50 to-amber-50 px-6 py-4 shadow-md animate-fade-slide"
        >
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-3xl shadow-xs">
              {pickedStudent.student.avatar}
            </span>
            <div>
              <span className="text-xs font-bold tracking-wider text-amber-800">
                🎉 Xin mời đại diện {pickedStudent.label} lên màn hình tương tác!
              </span>
              <p className="text-xl font-extrabold text-slate-900 md:text-2xl">
                {pickedStudent.student.name}{' '}
                <span className="text-base font-semibold text-slate-600">
                  ({pickedStudent.student.mixedGroup || pickedStudent.student.groupTable} • ⭐ {pickedStudent.student.stars} sao)
                </span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onAwardBadge(pickedStudent.student.id, 'explain', 2);
                setPickedStudent(null);
              }}
              className="min-h-[44px] rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white shadow-xs transition hover:bg-emerald-700"
            >
              🌟 Thưởng +2 sao lên bảng giỏi
            </button>
            <button
              type="button"
              onClick={() => setPickedStudent(null)}
              className="min-h-[44px] rounded-xl border border-amber-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-amber-100"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* CHẾ ĐỘ XEM 1: LƯỚI NHÓM HỖN HỢP GIỎI – KHÁ – TB (HSG HỖ TRỢ BẠN) */}
      {viewMode === 'mixed-groups' && (
        <div className="space-y-4">
          {students.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
              {classroomName} chưa có học sinh. Bấm <strong>"Thêm HS lớp thật"</strong> ở trên để dán tên hoặc tải file Excel/Word.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {mixedGroupNames.map((gName) => {
                const members = students.filter(
                  (s) => s.mixedGroup === gName || (!s.mixedGroup && s.groupTable === gName),
                );
                const countGioi = members.filter((m) => inferAbilityLevel(m) === 'gioi').length;
                const countKha = members.filter((m) => inferAbilityLevel(m) === 'kha').length;
                const countTb = members.filter((m) => inferAbilityLevel(m) === 'tb').length;
                const totalStars = members.reduce((acc, m) => acc + m.stars, 0);

                return (
                  <div
                    key={gName}
                    className="flex flex-col overflow-hidden rounded-2xl border-2 border-indigo-200 bg-white shadow-sm"
                  >
                    <div className="bg-gradient-to-r from-indigo-600 to-teal-600 p-4 text-white">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-extrabold">{gName}</h3>
                          {!tvMode && (
                            <p className="text-xs text-indigo-100">
                              Cân bằng nhóm: {countGioi} Giỏi · {countKha} Khá · {countTb} TB
                            </p>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold">
                            {members.length} HS • ⭐ {totalStars}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRandomPickGroup(gName)}
                            className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-xs font-bold hover:bg-white/30"
                          >
                            <Dices className="h-3.5 w-3.5" /> Gọi đại diện
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 space-y-2 p-3.5">
                      {members.map((hs) => {
                        const ab = inferAbilityLevel(hs);
                        return (
                          <div
                            key={hs.id}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 transition hover:border-indigo-300 hover:bg-white"
                          >
                            <button
                              type="button"
                              onClick={() => setSelectedStudent(hs)}
                              className="flex min-h-[42px] flex-1 items-center gap-2.5 text-left"
                            >
                              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-lg shadow-2xs">
                                {hs.avatar}
                              </span>
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-1.5 text-sm font-bold text-slate-900">
                                  <span className="truncate">{hs.name}</span>
                                  {hs.isPeerMentor && (
                                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-900">
                                      ⭐ HSG hỗ trợ
                                    </span>
                                  )}
                                </p>
                                <p className="text-[11px] text-slate-500">
                                  {STATION_META[hs.station].emoji} {STATION_META[hs.station].name} • ⭐ {hs.stars}
                                  {!tvMode && (
                                    <span
                                      className={`ml-1.5 rounded border px-1.5 py-0.5 text-[10px] font-bold ${ABILITY_META[ab].badgeCls}`}
                                    >
                                      {ABILITY_META[ab].short}
                                    </span>
                                  )}
                                </p>
                              </div>
                            </button>

                            {!tvMode && (
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() =>
                                    onUpdateStudent(hs.id, { isPeerMentor: !hs.isPeerMentor })
                                  }
                                  title="Bật/tắt vai trò HSG hỗ trợ bạn trong nhóm"
                                  className={`flex h-8 w-8 items-center justify-center rounded-lg border text-xs transition ${
                                    hs.isPeerMentor
                                      ? 'border-amber-400 bg-amber-100 text-amber-800'
                                      : 'border-slate-200 bg-white text-slate-400 hover:text-amber-600'
                                  }`}
                                >
                                  <Star className="h-3.5 w-3.5" />
                                </button>
                                <select
                                  aria-label={`Đổi nhóm của ${hs.name}`}
                                  value={hs.mixedGroup || gName}
                                  onChange={(e) =>
                                    onUpdateStudent(hs.id, { mixedGroup: e.target.value })
                                  }
                                  className="h-8 rounded-lg border border-slate-200 bg-white px-1.5 text-[11px] font-bold text-slate-700"
                                >
                                  {mixedGroupNames.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (window.confirm(`Xóa học sinh "${hs.name}" khỏi ${classroomName}?`)) {
                                      onDeleteStudent(hs.id);
                                    }
                                  }}
                                  title={`Xóa ${hs.name}`}
                                  aria-label={`Xóa ${hs.name}`}
                                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* CHẾ ĐỘ XEM 2: 3 CỘT TRẠM NĂNG LƯỢNG (CLASSDOJO KHÔNG NHÃN) */}
      {viewMode === 'stations' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {stationsOrder.map((tier) => {
            const meta = STATION_META[tier];
            const stationStudents = students.filter((s) => s.station === tier);
            const totalStars = stationStudents.reduce((acc, s) => acc + s.stars, 0);

            return (
              <div
                key={tier}
                className={`flex flex-col overflow-hidden rounded-2xl border-2 ${meta.cardBorder} bg-white shadow-sm`}
              >
                {/* Header Trạm */}
                <div className={`bg-gradient-to-r ${meta.headerGradient} p-4 text-white`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{meta.emoji}</span>
                      <div>
                        <h3 className="text-lg font-extrabold">{meta.name}</h3>
                        <p className="text-xs text-white/90">{meta.shortDesc}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="rounded-full bg-white/20 px-2.5 py-1 text-xs font-bold">
                        {stationStudents.length} HS • ⭐ {totalStars}
                      </span>
                    </div>
                  </div>

                  {!tvMode && (
                    <p className="mt-2 rounded-lg bg-black/15 px-2.5 py-1.5 text-xs text-white/95">
                      👩‍🏫 Định hướng GV: {meta.pedagogyFocus}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleRandomPickStation(tier)}
                      className="inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/20 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-xs transition hover:bg-white/30"
                    >
                      <Dices className="h-4 w-4" /> Gọi ngẫu nhiên lên bảng
                    </button>
                    <button
                      type="button"
                      onClick={() => onAwardStationBonus(tier, 1)}
                      className="inline-flex min-h-[40px] items-center justify-center gap-1 rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-slate-900 shadow-xs transition hover:bg-amber-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-amber-500" /> +1⭐ cả trạm
                    </button>
                  </div>
                </div>

                {/* Thanh tùy chọn chọn tất cả / chọn từng học sinh đưa sang trạm kế tiếp */}
                {!tvMode && stationStudents.length > 0 && (() => {
                  const selectedInTier = stationStudents.filter((s) =>
                    selectedStationIds.includes(s.id),
                  );
                  const allSelected = selectedInTier.length === stationStudents.length;
                  const nextTier = nextStationOf[tier];
                  const altTiers = stationsOrder.filter((t) => t !== tier && t !== nextTier);

                  return (
                    <div className="space-y-2 border-b border-slate-200 bg-slate-50 px-3.5 py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSelectAllInStation(tier)}
                          className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 transition hover:border-teal-400 hover:bg-teal-50"
                        >
                          {allSelected ? (
                            <CheckSquare className="h-3.5 w-3.5 text-teal-600" />
                          ) : (
                            <Square className="h-3.5 w-3.5 text-slate-400" />
                          )}
                          {allSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                        </button>

                        <span className="text-[11px] font-bold text-slate-600">
                          Đã chọn{' '}
                          <strong className="text-teal-800">
                            {selectedInTier.length}/{stationStudents.length}
                          </strong>{' '}
                          HS
                        </span>
                      </div>

                      {selectedInTier.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {nextTier && (
                            <button
                              type="button"
                              onClick={() => moveSelectedInStationTo(tier, nextTier)}
                              className="inline-flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-lg bg-teal-600 px-2.5 py-1 text-xs font-extrabold text-white shadow-2xs transition hover:bg-teal-700"
                            >
                              Đưa {selectedInTier.length} HS sang {STATION_META[nextTier].name}{' '}
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          )}
                          {altTiers.map((alt) => (
                            <button
                              key={alt}
                              type="button"
                              onClick={() => moveSelectedInStationTo(tier, alt)}
                              className="inline-flex min-h-[34px] items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-[11px] font-bold text-slate-700 transition hover:border-teal-400 hover:bg-teal-50"
                            >
                              → {STATION_META[alt].emoji} {STATION_META[alt].name.replace('Trạm ', '')}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Danh sách Học sinh trong Trạm */}
                <div className="flex-1 space-y-2.5 p-3.5">
                  {stationStudents.map((hs) => {
                    const otherTiers = stationsOrder.filter((t) => t !== tier);
                    const isChecked = selectedStationIds.includes(hs.id);
                    return (
                      <div
                        key={hs.id}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 transition ${
                          isChecked
                            ? 'border-teal-500 bg-teal-50/70 shadow-2xs'
                            : 'border-slate-200 bg-slate-50/70 hover:border-teal-300 hover:bg-white'
                        }`}
                      >
                        {!tvMode && (
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => toggleSelectStudent(hs.id)}
                            aria-label={`Chọn học sinh ${hs.name}`}
                            className="h-4 w-4 shrink-0 cursor-pointer accent-teal-600"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedStudent(hs)}
                          className="flex min-h-[44px] flex-1 items-center gap-2.5 text-left"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-xl shadow-xs">
                            {hs.avatar}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-slate-900">
                              {hs.name}
                            </p>
                            <p className="text-xs text-slate-500">
                              {hs.mixedGroup || hs.groupTable} • <strong className="text-amber-600">⭐ {hs.stars}</strong> • {hs.xp} XP
                            </p>
                          </div>
                        </button>

                        {/* Nút đổi trạm linh hoạt, thưởng sao & xóa HS */}
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setSelectedStudent(hs)}
                            title="Tặng sao khích lệ"
                            className="flex h-9 w-9 items-center justify-center rounded-lg border border-amber-200 bg-amber-50 text-amber-700 transition hover:bg-amber-100"
                          >
                            <Award className="h-4 w-4" />
                          </button>

                          {!tvMode && (
                            <>
                              <div className="flex flex-col gap-1">
                                {otherTiers.map((targetTier) => (
                                  <button
                                    key={targetTier}
                                    type="button"
                                    onClick={() => onMoveStudentStation(hs.id, targetTier)}
                                    title={`Chuyển linh hoạt sang ${STATION_META[targetTier].name}`}
                                    className="inline-flex items-center gap-0.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:border-teal-400 hover:text-teal-700"
                                  >
                                    <ArrowRightLeft className="h-2.5 w-2.5" />
                                    {STATION_META[targetTier].emoji}
                                  </button>
                                ))}
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  if (window.confirm(`Xóa học sinh "${hs.name}" khỏi ${classroomName}?`)) {
                                    onDeleteStudent(hs.id);
                                  }
                                }}
                                title={`Xóa ${hs.name}`}
                                aria-label={`Xóa ${hs.name}`}
                                className="flex h-9 w-9 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-700 transition hover:bg-rose-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {stationStudents.length === 0 && (
                    <p className="py-8 text-center text-sm text-slate-400">
                      Chưa có học sinh trong trạm này.
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal Tặng Huy hiệu ClassDojo, Chuyển Trạm, Ghi chú & Xóa cho 1 Học sinh */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl animate-fade-slide">
            <div className="flex items-center gap-3.5">
              <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-3xl">
                {selectedStudent.avatar}
              </span>
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  {selectedStudent.name}
                </h3>
                <p className="text-xs text-slate-600">
                  {selectedStudent.mixedGroup || selectedStudent.groupTable} • {STATION_META[selectedStudent.station].emoji}{' '}
                  {STATION_META[selectedStudent.station].name} • ⭐ {selectedStudent.stars} sao
                </p>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-bold tracking-wider text-slate-500">
                🌟 Tặng huy hiệu khích lệ (ClassDojo tiểu học):
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {CLASSDOJO_BADGES.map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      onAwardBadge(selectedStudent.id, b.id, b.points);
                      setSelectedStudent(null);
                    }}
                    className="flex min-h-[42px] items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-bold text-slate-800 transition hover:border-amber-400 hover:bg-amber-50"
                  >
                    <span className="flex items-center gap-2">
                      <span className="text-lg">{b.icon}</span> {b.label}
                    </span>
                    <span className="rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-950">
                      +{b.points} ⭐
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 border-t border-slate-200 pt-3">
              <p className="mb-2 text-xs font-bold text-slate-600">
                🔄 Điều chuyển trạm linh hoạt theo sự tiến bộ:
              </p>
              <div className="grid grid-cols-3 gap-2">
                {stationsOrder.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      onMoveStudentStation(selectedStudent.id, t);
                      setSelectedStudent(null);
                    }}
                    className={`min-h-[40px] rounded-xl border px-2 py-1.5 text-xs font-bold transition ${
                      selectedStudent.station === t
                        ? 'border-teal-600 bg-teal-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {STATION_META[t].emoji} {STATION_META[t].name.replace('Trạm ', '')}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`Xóa học sinh "${selectedStudent.name}" khỏi ${classroomName}?`)) {
                    onDeleteStudent(selectedStudent.id);
                    setSelectedStudent(null);
                  }
                }}
                className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" /> Xóa HS
              </button>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="min-h-[42px] flex-1 rounded-xl bg-slate-100 py-2 text-sm font-bold text-slate-700 hover:bg-slate-200"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
