import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { CheckCircle2, Download, FileUp, ImagePlus, Plus, Send, Sparkles, Trash2 } from 'lucide-react';
import type { AiNextExerciseProposal, DifferentiatedLesson, StationTier } from '../../types/education';
import { SAMPLE_LESSONS } from '../../data/sampleLessons';
import { apiKeyManager } from '../../services/apiKeyManager';
import {
  generateCustomMcqAI,
  generateExtensionsFromCoreQuestionAI,
  generateStationQuestionsAI,
  getFriendlyErrorMessage,
} from '../../services/geminiService';
import { compressImage } from '../../services/lessonStore';
import { AI_NEXT_ASSIGNMENT_KEY } from '../../utils/classroomWorkflow';
import { importDocxQuestionsFile } from '../../utils/docxLoader';
import {
  downloadThreeStationWordTemplate,
  importThreeStationsFromDocxFile,
} from '../../utils/stationDocxParser';
import { listStudents, publishAssignment, type ClassDoc, type StudentDoc } from '../api';
import {
  ABILITY_GROUP_LABEL,
  ABILITY_GROUP_SHORT,
  STATIONS,
  STATION_EMOJI,
  STATION_LABEL,
  emptyStations,
  formatStudentNumber,
  homeworkEssaysFromLesson,
  homeworkStationsFromLesson,
  newId,
  stationFlowFromLesson,
  validateDraft,
  type AssignmentMode,
  type AssignmentTargetScope,
  type EssayItem,
  type FlowQuestionItem,
  type McqItem,
  type StationFlowDraft,
  type StationQuestions,
} from '../model';
import { ErrorBox, btn, friendlyError, inputCls } from '../ui';
import { MathRichText } from '../../components/MathRichText';

const STATION_FOCUS: Record<StationTier, string> = {
  'khoi-hanh': 'nhận biết, làm theo quy tắc cơ bản, số liệu đơn giản, có thể kèm gợi ý trong lời giải thích',
  'tang-toc': 'vận dụng đầy đủ quy tắc, so sánh/sắp xếp nhiều số, có bước suy luận',
  'but-pha': 'vận dụng vào tình huống thực tế, bài toán mở hoặc có "bẫy" cần lập luận',
};

function loadLessons(): DifferentiatedLesson[] {
  try {
    const raw = localStorage.getItem('mathdiff5_custom_lessons_v1');
    const custom = raw ? (JSON.parse(raw) as DifferentiatedLesson[]) : [];
    return [...SAMPLE_LESSONS, ...(Array.isArray(custom) ? custom : [])];
  } catch {
    return SAMPLE_LESSONS;
  }
}

function defaultDue(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  d.setHours(20, 0, 0, 0);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

const blankQuestion = (): McqItem => ({
  id: newId('q'),
  text: '',
  options: ['', '', '', ''],
  correct: '',
  explanation: '',
  hint: '',
  source: 'teacher',
});

interface Props {
  user: User;
  classes: ClassDoc[];
  defaultClassId?: string;
  defaultTargetScope?: AssignmentTargetScope;
  onPublished: (aid: string, targetClass?: ClassDoc) => void;
}

export const AssignmentEditor: React.FC<Props> = ({
  user,
  classes,
  defaultClassId,
  defaultTargetScope,
  onPublished,
}) => {
  const lessons = useMemo(loadLessons, []);
  const [classId, setClassId] = useState(
    () => (defaultClassId && classes.some((c) => c.id === defaultClassId) ? defaultClassId : classes[0]?.id ?? ''),
  );
  const [classStudents, setClassStudents] = useState<StudentDoc[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [targetScope, setTargetScope] = useState<AssignmentTargetScope>(defaultTargetScope ?? 'all');
  const [targetGroups, setTargetGroups] = useState<StationTier[]>(['khoi-hanh']);
  const [targetStudentUids, setTargetStudentUids] = useState<string[]>([]);
  const prevDefaultRef = useRef(defaultClassId);

  useEffect(() => {
    if (defaultTargetScope) setTargetScope(defaultTargetScope);
  }, [defaultTargetScope]);

  useEffect(() => {
    if (!classId) {
      setClassStudents([]);
      setTargetStudentUids([]);
      return;
    }
    let alive = true;
    setLoadingStudents(true);
    setTargetStudentUids([]);
    void listStudents(classId, user.uid)
      .then((list) => {
        if (alive) setClassStudents(list);
      })
      .catch(() => {
        if (alive) setClassStudents([]);
      })
      .finally(() => {
        if (alive) setLoadingStudents(false);
      });
    return () => {
      alive = false;
    };
  }, [classId, user.uid]);

  useEffect(() => {
    if (defaultClassId && defaultClassId !== prevDefaultRef.current && classes.some((c) => c.id === defaultClassId)) {
      prevDefaultRef.current = defaultClassId;
      setClassId(defaultClassId);
      return;
    }
    if (!classId && defaultClassId && classes.some((c) => c.id === defaultClassId)) {
      setClassId(defaultClassId);
      return;
    }
    if (!classes.some((c) => c.id === classId) && classes[0]) {
      setClassId(classes[0].id);
    }
  }, [defaultClassId, classes, classId]);
  const [lessonId, setLessonId] = useState(lessons[0]?.id ?? '');
  const lesson = lessons.find((l) => l.id === lessonId) ?? lessons[0];
  const [title, setTitle] = useState(lesson ? `Bài tập về nhà: ${lesson.lessonCode} – ${lesson.title}` : '');
  const [instructions, setInstructions] = useState(
    'Em đọc kĩ từng câu, chọn một đáp án. Làm xong bấm "Nộp bài"; mỗi em chỉ nộp được một lần.',
  );
  const [due, setDue] = useState(defaultDue());
  const [passing, setPassing] = useState(lesson?.passingScore ?? 75);
  const [mode, setMode] = useState<AssignmentMode>('all-stations-core-plus-ext');
  const [allStationFlow, setAllStationFlow] = useState<StationFlowDraft[]>(() =>
    lesson ? stationFlowFromLesson(lesson) : [],
  );
  const [flowTabIdx, setFlowTabIdx] = useState(0);
  const [stations, setStations] = useState<StationQuestions>(() =>
    lesson ? homeworkStationsFromLesson(lesson) : emptyStations(),
  );
  const [essays, setEssays] = useState<EssayItem[]>(() =>
    lesson ? homeworkEssaysFromLesson(lesson) : [],
  );
  const [tab, setTab] = useState<StationTier>('khoi-hanh');
  const [customAiPrompt, setCustomAiPrompt] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [publishing, setPublishing] = useState(false);
  const docxInputRef = useRef<HTMLInputElement>(null);
  const threeStationWordRef = useRef<HTMLInputElement>(null);

  // Tự động nhận bộ bài tập tiếp nối do AI 6 đề xuất từ trang Kết quả (nếu có)
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(AI_NEXT_ASSIGNMENT_KEY);
      if (!raw) return;
      sessionStorage.removeItem(AI_NEXT_ASSIGNMENT_KEY);
      const payload = JSON.parse(raw) as {
        sourceTitle?: string;
        classId?: string;
        proposal: AiNextExerciseProposal;
      };
      if (payload.classId && classes.some((c) => c.id === payload.classId)) {
        setClassId(payload.classId);
      }
      setMode('per-student-station');
      setTitle(`Bài tập tiếp nối (AI 6): ${payload.proposal.focusSummary || payload.sourceTitle || 'Ôn tập phân hóa'}`);
      setInstructions(
        `Bài tập củng cố được AI đề xuất dựa trên kết quả bài trước (${payload.proposal.focusSummary}). Em làm cẩn thận và mở gợi ý nếu cần suy nghĩ thêm nhé!`,
      );
      const nextSt: StationQuestions = emptyStations();
      for (const s of STATIONS) {
        nextSt[s] = (payload.proposal.stations[s] ?? []).map((q) => ({
          id: newId('ai6'),
          text: q.text,
          options: q.options,
          correct: q.correct,
          explanation: q.explanation,
          source: 'ai' as const,
        }));
      }
      setStations(nextSt);
      setEssays(
        (payload.proposal.essays ?? []).map((e) => ({
          id: newId('e'),
          prompt: e.prompt,
          maxScore: e.maxScore,
        })),
      );
      setInfoMsg(
        '🚀 Đã nạp sẵn bộ bài tập tiếp nối do AI 6 đề xuất! Thầy/cô rà soát đáp án từng trạm rồi bấm "Giao bài cho lớp".',
      );
    } catch {
      // Ignore parse error
    }
  }, [classes]);

  const changeLesson = (id: string) => {
    setLessonId(id);
    const l = lessons.find((x) => x.id === id);
    if (!l) return;
    const total = STATIONS.reduce((n, s) => n + stations[s].length, 0);
    if (total === 0 || window.confirm('Thay bộ câu hỏi hiện tại bằng nội dung của bài học mới chọn?')) {
      setStations(homeworkStationsFromLesson(l));
      setAllStationFlow(stationFlowFromLesson(l));
      setFlowTabIdx(0);
      setEssays(homeworkEssaysFromLesson(l));
      setTitle(
        mode === 'all-stations-core-plus-ext'
          ? `Luyện tập 3 trạm: ${l.lessonCode} – ${l.title}`
          : `Bài tập về nhà: ${l.lessonCode} – ${l.title}`,
      );
      setPassing(l.passingScore ?? 75);
      setInfoMsg(
        `✅ Đã nạp sẵn nội dung ${l.lessonCode} cho cả chế độ 3 trạm (mỗi bài SGK = 1 trạm + câu mở rộng) và phiếu BTVN phân hóa.`,
      );
    }
  };

  const updateFlowStation = (idx: number, patch: Partial<StationFlowDraft>) =>
    setAllStationFlow((prev) => prev.map((st, i) => (i === idx ? { ...st, ...patch } : st)));

  const updateFlowCore = (idx: number, patch: Partial<FlowQuestionItem>) =>
    setAllStationFlow((prev) =>
      prev.map((st, i) => (i === idx ? { ...st, coreQuestion: { ...st.coreQuestion, ...patch } } : st)),
    );

  const updateFlowExt = (idx: number, extIdx: number, patch: Partial<FlowQuestionItem>) =>
    setAllStationFlow((prev) =>
      prev.map((st, i) =>
        i === idx
          ? {
              ...st,
              extensionQuestions: st.extensionQuestions.map((eq, j) =>
                j === extIdx ? { ...eq, ...patch } : eq,
              ),
            }
          : st,
      ),
    );

  const handleUploadFlowSgkImage = async (idx: number, file?: File) => {
    if (!file) return;
    setErr(null);
    try {
      const dataUrl = await compressImage(file, 720, 0.72);
      if (dataUrl.length > 220_000) {
        setErr('Ảnh đề bài SGK hơi lớn để lưu online. Hãy cắt gọn ảnh bài tập rồi tải lại nhé.');
        return;
      }
      updateFlowStation(idx, {
        sgkImageUrl: dataUrl,
        sgkImageCaption: allStationFlow[idx]?.sgkImageCaption || `Đề bài SGK — Trạm ${idx + 1}`,
      });
      setInfoMsg(`✅ Đã gắn ảnh bài tập SGK cho Trạm ${idx + 1}.`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không tải được ảnh SGK.');
    }
  };

  const handleImportThreeStationsWord = async (file?: File) => {
    if (!file) return;
    setErr(null);
    setInfoMsg(null);
    try {
      const parsed = await importThreeStationsFromDocxFile(file);
      const nextFlow: StationFlowDraft[] = STATIONS.map((tier, idx) => {
        const block = parsed.stations[tier];
        const existing = allStationFlow[idx];
        const q1 = block?.questions.find((q) => q.level === 1);
        const q2 = block?.questions.find((q) => q.level === 2);
        const q3 = block?.questions.find((q) => q.level === 3);
        const toItem = (
          q: typeof q1 | undefined,
          fallback: FlowQuestionItem | undefined,
          suffix: string,
        ): FlowQuestionItem => ({
          id: fallback?.id ?? `flow-${tier}-${suffix}`,
          kind: 'text',
          text: q?.prompt?.trim() ?? fallback?.text ?? '',
          options: ['', '', '', ''],
          correct: q?.expectedAnswer?.trim() ?? fallback?.correct ?? '',
          explanation: q?.expectedAnswer?.trim() ?? fallback?.explanation ?? '',
          hint: q?.hint?.trim() ?? fallback?.hint ?? '',
          source: 'teacher',
        });
        const imgUrl = block?.sgkImageUrl && block.sgkImageUrl.length <= 220_000
          ? block.sgkImageUrl
          : existing?.sgkImageUrl;
        return {
          id: existing?.id ?? `st-${idx + 1}-${tier}`,
          tier,
          title: block?.heading
            ? `Trạm ${idx + 1} · ${STATION_LABEL[tier].replace(/^Trạm\s+/i, '')} — ${block.heading}`
            : existing?.title ?? `Trạm ${idx + 1} · ${STATION_LABEL[tier].replace(/^Trạm\s+/i, '')}`,
          sgkImageUrl: imgUrl,
          sgkImageCaption: block?.sgkImageCaption ?? existing?.sgkImageCaption,
          coreQuestion: toItem(q1, existing?.coreQuestion, 'core'),
          extensionQuestions: [
            toItem(q2, existing?.extensionQuestions[0], 'ext1'),
            toItem(q3, existing?.extensionQuestions[1], 'ext2'),
          ],
        };
      });
      setAllStationFlow(nextFlow);
      setInfoMsg(
        `📄 Đã đẩy file "${file.name}" vào ${parsed.stationCount} trạm (${parsed.questionCount} câu hỏi, ${parsed.imageCount} ảnh SGK, ${parsed.stats.mathtype} MathType, ${parsed.stats.omml} OMML)!`,
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không đọc được tệp Word (.docx).');
    }
  };

  const handleGenerateFlowExtensionsAI = async (idx: number) => {
    const st = allStationFlow[idx];
    if (!st) return;
    if (!apiKeyManager.hasAnyConfiguredKey()) {
      setErr('Chưa có API Key Gemini. Thầy/cô bấm nút "Cấu hình API Key" ở góc trên bên phải để nhập khóa ngay nhé.');
      return;
    }
    const coreText = st.coreQuestion.text.trim();
    if (!coreText) {
      setErr('Vui lòng nhập nội dung Câu 1 (bài tập SGK) của trạm này trước khi gọi AI tạo câu mở rộng.');
      return;
    }
    setAiBusy(true);
    setErr(null);
    try {
      const extQs = await generateExtensionsFromCoreQuestionAI({
        lessonTitle: lesson ? `${lesson.lessonCode}: ${lesson.title}` : title,
        stationName: st.title,
        coreQuestionText: coreText,
      });
      if (extQs.length === 0) throw new Error('AI chưa trả về câu mở rộng hợp lệ. Thầy/cô thử lại nhé.');
      const e1 = extQs.find((x) => x.level === 2);
      const e2 = extQs.find((x) => x.level === 3);
      updateFlowStation(idx, {
        extensionQuestions: [
          {
            id: st.extensionQuestions[0]?.id ?? newId('ext1'),
            kind: 'text',
            text: e1?.prompt ?? st.extensionQuestions[0]?.text ?? '',
            options: ['', '', '', ''],
            correct: e1?.expectedAnswer ?? '',
            explanation: e1?.expectedAnswer ?? '',
            hint: e1?.hint ?? '',
            source: 'ai',
          },
          {
            id: st.extensionQuestions[1]?.id ?? newId('ext2'),
            kind: 'text',
            text: e2?.prompt ?? st.extensionQuestions[1]?.text ?? '',
            options: ['', '', '', ''],
            correct: e2?.expectedAnswer ?? '',
            explanation: e2?.expectedAnswer ?? '',
            hint: e2?.hint ?? '',
            source: 'ai',
          },
        ],
      });
      setInfoMsg(`✨ AI 1 đã tạo xong 2 câu mở rộng bám sát bài SGK cho ${st.title}. Thầy/cô rà soát trước khi giao nhé!`);
    } catch (e) {
      setErr(
        e instanceof Error && e.message.startsWith('AI')
          ? e.message
          : getFriendlyErrorMessage(e, apiKeyManager.getProvider()),
      );
    } finally {
      setAiBusy(false);
    }
  };

  const updateQ = (s: StationTier, id: string, p: Partial<McqItem>) =>
    setStations((prev) => ({ ...prev, [s]: prev[s].map((q) => (q.id === id ? { ...q, ...p } : q)) }));

  const setOption = (s: StationTier, q: McqItem, idx: number, value: string) => {
    const options = q.options.map((o, i) => (i === idx ? value : o));
    updateQ(s, q.id, { options, correct: q.correct === q.options[idx] ? value : q.correct });
  };

  const aiGenerate = async () => {
    if (!lesson) return;
    if (!apiKeyManager.hasAnyConfiguredKey()) {
      setErr('Chưa có API Key Gemini. Thầy/cô bấm nút "Cấu hình API Key" ở góc trên bên phải để nhập khóa ngay nhé.');
      return;
    }
    setAiBusy(true);
    setErr(null);
    try {
      const qs = customAiPrompt.trim()
        ? await generateCustomMcqAI({
            lessonTitle: `${lesson.lessonCode}: ${lesson.title}`,
            customRequirement: customAiPrompt.trim(),
            station: tab,
            count: 3,
          })
        : await generateStationQuestionsAI({
            lessonTitle: `${lesson.lessonCode}: ${lesson.title}`,
            objectives: lesson.objectives,
            stationName: STATION_LABEL[tab],
            stationFocus: STATION_FOCUS[tab],
            count: 3,
          });
      if (qs.length === 0) throw new Error('AI chưa trả về câu hỏi hợp lệ. Hãy thử lại.');
      setStations((prev) => ({
        ...prev,
        [tab]: [...prev[tab], ...qs.map((q) => ({ ...q, id: newId('ai'), source: 'ai' as const }))],
      }));
      setInfoMsg(`✨ AI đã tạo thêm ${qs.length} câu hỏi cho ${STATION_LABEL[tab]}. Thầy/cô kiểm duyệt lại trước khi giao nhé!`);
    } catch (e) {
      setErr(e instanceof Error && e.message.startsWith('AI') ? e.message : getFriendlyErrorMessage(e, apiKeyManager.getProvider()));
    } finally {
      setAiBusy(false);
    }
  };

  const handleImportDocx = async (file?: File) => {
    if (!file) return;
    setErr(null);
    setInfoMsg(null);
    try {
      const parsed = await importDocxQuestionsFile(file);
      const imported: McqItem[] = [];
      for (const q of parsed.questions) {
        if (q.type === 'mc' && q.opts && q.opts.length >= 2) {
          const ansIdx = typeof q.ans === 'number' && q.ans >= 0 && q.ans < q.opts.length ? q.ans : 0;
          imported.push({
            id: newId('docx'),
            text: q.stem,
            options: q.opts,
            correct: q.opts[ansIdx],
            explanation: q.exp || '',
            source: 'teacher',
          });
        } else if (q.type === 'tf' && q.st && q.truth) {
          q.st.forEach((stmt, si) => {
            imported.push({
              id: newId('docx'),
              text: `${q.stem}\n${String.fromCharCode(97 + si)}) ${stmt}`,
              options: ['Đúng', 'Sai'],
              correct: q.truth?.[si] ? 'Đúng' : 'Sai',
              explanation: q.exp || '',
              source: 'teacher',
            });
          });
        }
      }
      if (imported.length === 0) {
        setErr('Không tìm thấy câu trắc nghiệm A/B/C/D trong file Word này. Hãy đảm bảo file có dạng Câu 1: ... A. ... B. ...');
        return;
      }
      setStations((prev) => ({
        ...prev,
        [tab]: [...prev[tab], ...imported],
      }));
      setInfoMsg(
        `📄 Đã nhập ${imported.length} câu hỏi từ file Word "${file.name}" (${parsed.stats.mathtype} MathType, ${parsed.stats.omml} OMML) vào ${STATION_LABEL[tab]}!`,
      );
    } catch (e) {
      setErr(e instanceof Error ? e.message : 'Không đọc được file Word (.docx).');
    }
  };

  const publish = async () => {
    const draft = {
      title,
      lessonTitle: lesson ? `${lesson.lessonCode}: ${lesson.title}` : '',
      instructions,
      classId,
      dueAt: new Date(due),
      passingScore: Number(passing),
      mode,
      targetScope,
      targetGroups: targetScope === 'groups' ? targetGroups : undefined,
      targetStudentUids: targetScope === 'students' ? targetStudentUids : undefined,
      stations,
      allStationFlow,
      essays,
    };
    const errs = validateDraft(draft);
    setErrors(errs);
    if (errs.length) return;
    const aiPending =
      mode === 'all-stations-core-plus-ext'
        ? allStationFlow.some(
            (st) =>
              st.coreQuestion.source === 'ai' ||
              st.extensionQuestions.some((eq) => eq.text.trim() && eq.source === 'ai'),
          )
        : STATIONS.some((s) => stations[s].some((q) => q.source === 'ai'));
    if (aiPending && !window.confirm('Bài có câu hỏi do AI tạo. Thầy/cô đã kiểm tra nội dung, đáp án và lời giải thích chưa?')) return;
    setPublishing(true);
    setErr(null);
    try {
      const cls = classes.find((c) => c.id === classId);
      const aid = await publishAssignment(user.uid, cls?.name ?? '', draft);
      onPublished(aid, cls);
    } catch (e) {
      setErr(friendlyError(e));
    } finally {
      setPublishing(false);
    }
  };

  if (classes.length === 0)
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
        Hãy tạo lớp và thêm học sinh ở thẻ "Lớp học" trước khi giao bài.
      </div>
    );

  const list = stations[tab];

  return (
    <div className="space-y-5">
      <ErrorBox msg={err} onClose={() => setErr(null)} />
      {infoMsg && (
        <p className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-950">
          {infoMsg}
        </p>
      )}
      <div className="grid grid-cols-1 gap-3 rounded-2xl border border-teal-200 bg-white p-4 shadow-xs md:grid-cols-2">
        <label className="text-xs font-bold text-slate-600">
          Giao cho lớp
          <select className={`${inputCls} mt-1`} value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.code})
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600">
          Bài học (nạp sẵn phiếu BTVN phân hóa theo trạm)
          <select className={`${inputCls} mt-1`} value={lessonId} onChange={(e) => changeLesson(e.target.value)}>
            {lessons.map((l) => (
              <option key={l.id} value={l.id}>
                {l.lessonCode}: {l.title} {l.homeworkStations ? '★ Có phiếu BP 5' : ''}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs font-bold text-slate-600 md:col-span-2">
          Tên bài giao
          <input className={`${inputCls} mt-1`} value={title} onChange={(e) => setTitle(e.target.value)} />
        </label>
        <label className="text-xs font-bold text-slate-600 md:col-span-2">
          Lời dặn cho học sinh
          <textarea className={`${inputCls} mt-1`} rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Hạn nộp
          <input type="datetime-local" className={`${inputCls} mt-1`} value={due} onChange={(e) => setDue(e.target.value)} />
        </label>
        <label className="text-xs font-bold text-slate-600">
          Ngưỡng đạt phần trắc nghiệm (%)
          <input type="number" min={0} max={100} className={`${inputCls} mt-1`} value={passing} onChange={(e) => setPassing(Number(e.target.value))} />
        </label>
      </div>

      {/* Tùy chọn đối tượng nhận bài: Cả lớp / Theo từng nhóm / Từng học sinh */}
      <div className="space-y-3 rounded-2xl border-2 border-indigo-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              🎯 Đối tượng nhận bài giao
            </h3>
            <p className="text-xs text-slate-600">
              Chọn giao chung cho cả lớp, giao riêng theo từng nhóm năng lực (Cần hỗ trợ / Đạt yêu cầu / Có năng lực tốt), hoặc tích chọn từng học sinh cụ thể.
            </p>
          </div>
          {loadingStudents && <span className="text-xs font-semibold text-slate-500">Đang tải danh sách lớp…</span>}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {(
            [
              { id: 'all', title: '👥 Giao cho cả lớp', desc: `Tất cả ${classStudents.length} học sinh trong lớp` },
              { id: 'groups', title: '🧩 Giao theo từng nhóm', desc: 'Chọn 1 hoặc nhiều nhóm năng lực' },
              { id: 'students', title: '👤 Giao cho từng học sinh', desc: 'Tích chọn trực tiếp từng em' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTargetScope(opt.id)}
              className={`rounded-xl border-2 p-3 text-left transition ${
                targetScope === opt.id
                  ? 'border-indigo-600 bg-indigo-50/70 shadow-2xs'
                  : 'border-slate-200 bg-slate-50/50 hover:border-indigo-300'
              }`}
            >
              <p className="text-xs font-extrabold text-slate-900">{opt.title}</p>
              <p className="mt-0.5 text-[11px] text-slate-600">{opt.desc}</p>
            </button>
          ))}
        </div>

        {targetScope === 'groups' && (
          <div className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3">
            <p className="text-xs font-bold text-indigo-950">
              Tích chọn các nhóm năng lực sẽ nhận bài này:
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {STATIONS.map((tier) => {
                const checked = targetGroups.includes(tier);
                const members = classStudents.filter((s) => s.station === tier);
                return (
                  <label
                    key={tier}
                    className={`flex cursor-pointer flex-col gap-1 rounded-xl border-2 p-2.5 text-xs transition ${
                      checked
                        ? 'border-teal-600 bg-white shadow-2xs'
                        : 'border-slate-200 bg-white/70 hover:border-teal-300'
                    }`}
                  >
                    <span className="flex items-center gap-2 font-extrabold text-slate-900">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          setTargetGroups((prev) =>
                            prev.includes(tier) ? prev.filter((x) => x !== tier) : [...prev, tier],
                          )
                        }
                        className="h-4 w-4 accent-teal-600"
                      />
                      {STATION_EMOJI[tier]} {ABILITY_GROUP_LABEL[tier]}
                    </span>
                    <span className="pl-6 text-[11px] font-semibold text-teal-800">
                      {members.length} học sinh ({STATION_LABEL[tier]})
                    </span>
                    {members.length > 0 && (
                      <span className="line-clamp-2 pl-6 text-[11px] text-slate-500">
                        {members.map((m) => m.name).join(', ')}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        )}

        {targetScope === 'students' && (
          <div className="space-y-2.5 rounded-xl border border-indigo-200 bg-indigo-50/40 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-indigo-950">
                Đã tích chọn <strong>{targetStudentUids.length}</strong>/{classStudents.length} học sinh:
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  className={btn.small}
                  onClick={() =>
                    setTargetStudentUids(
                      targetStudentUids.length === classStudents.length ? [] : classStudents.map((s) => s.uid),
                    )
                  }
                >
                  {targetStudentUids.length === classStudents.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                </button>
                {STATIONS.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    className={btn.small}
                    onClick={() =>
                      setTargetStudentUids(classStudents.filter((s) => s.station === tier).map((s) => s.uid))
                    }
                  >
                    {STATION_EMOJI[tier]} Chọn {ABILITY_GROUP_SHORT[tier]}
                  </button>
                ))}
              </div>
            </div>

            {classStudents.length === 0 ? (
              <p className="text-xs text-slate-500">Lớp này chưa có học sinh nào. Hãy thêm học sinh ở thẻ "Lớp học & PIN".</p>
            ) : (
              <div className="grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {classStudents.map((s) => {
                  const checked = targetStudentUids.includes(s.uid);
                  return (
                    <label
                      key={s.uid}
                      className={`flex cursor-pointer items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                        checked ? 'border-teal-500 bg-teal-50 text-teal-950' : 'border-slate-200 bg-white text-slate-800'
                      }`}
                    >
                      <span className="flex items-center gap-2 font-bold">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setTargetStudentUids((prev) =>
                              prev.includes(s.uid) ? prev.filter((x) => x !== s.uid) : [...prev, s.uid],
                            )
                          }
                          className="h-4 w-4 accent-teal-600"
                        />
                        <span className="font-mono text-[11px] text-slate-500">{formatStudentNumber(s.number)}</span>
                        <span className="truncate">{s.name}</span>
                      </span>
                      <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                        {STATION_EMOJI[s.station]} {ABILITY_GROUP_SHORT[s.station]}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bộ chọn chế độ giao bài online */}
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            setMode('all-stations-core-plus-ext');
            if (allStationFlow.length === 0 && lesson) setAllStationFlow(stationFlowFromLesson(lesson));
          }}
          className={`rounded-2xl border-2 p-4 text-left transition ${
            mode === 'all-stations-core-plus-ext'
              ? 'border-emerald-600 bg-emerald-50/70 shadow-sm'
              : 'border-slate-200 bg-white hover:border-teal-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-slate-900">
              🏁 100% HS đi qua đủ 3 trạm (SGK bắt buộc + mở rộng tự chọn)
            </span>
            {mode === 'all-stations-core-plus-ext' && (
              <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                Đang chọn
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Mỗi bài tập SGK đặt vào 1 trạm. HS yếu chỉ cần làm xong Câu 1 (bài SGK) là chuyển ngay sang trạm tiếp theo; HS khá, giỏi làm nhanh có thêm Câu 2 & Câu 3 mở rộng tư duy.
          </p>
        </button>

        <button
          type="button"
          onClick={() => setMode('per-student-station')}
          className={`rounded-2xl border-2 p-4 text-left transition ${
            mode === 'per-student-station'
              ? 'border-teal-600 bg-teal-50/70 shadow-sm'
              : 'border-slate-200 bg-white hover:border-teal-300'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-extrabold text-slate-900">
              🌱 Phiếu BTVN phân hóa theo trạm (Biện pháp 5 — đã nạp sẵn Bài 10 & Bài 14)
            </span>
            {mode === 'per-student-station' && (
              <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-[10px] font-extrabold text-white">
                Đang chọn
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Mỗi học sinh tự động chỉ nhìn thấy bộ câu trắc nghiệm dành riêng cho trạm của mình (Khởi hành / Tăng tốc / Bứt phá).
          </p>
        </button>
      </div>

      {mode === 'all-stations-core-plus-ext' ? (
        <div className="space-y-4 rounded-2xl border-2 border-emerald-200 bg-white p-4 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 md:text-base">
                📚 Thiết lập 3 trạm bài tập SGK + câu mở rộng cho HS khá, giỏi
              </h3>
              <p className="text-xs text-slate-600">
                Thầy/cô có thể tải file Word mẫu, dán 3 bài tập SGK + câu mở rộng rồi đẩy 1 lần lên cả 3 trạm, hoặc nhập trực tiếp từng trạm bên dưới.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className={btn.small}
                onClick={() => void downloadThreeStationWordTemplate()}
              >
                <Download className="h-3.5 w-3.5 text-teal-700" /> Tải file Word mẫu 3 trạm
              </button>
              <button
                type="button"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700"
                onClick={() => threeStationWordRef.current?.click()}
              >
                <FileUp className="h-3.5 w-3.5" /> Đẩy file Word (.docx) vào 3 trạm
              </button>
              <input
                ref={threeStationWordRef}
                type="file"
                accept=".docx"
                className="hidden"
                onChange={(e) => {
                  void handleImportThreeStationsWord(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
            </div>
          </div>

          {/* 3 tab chọn trạm */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" role="tablist">
            {allStationFlow.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                role="tab"
                aria-selected={flowTabIdx === idx}
                onClick={() => setFlowTabIdx(idx)}
                className={`rounded-xl border-2 px-3 py-2 text-left text-xs font-extrabold transition ${
                  flowTabIdx === idx
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-xs'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-emerald-300'
                }`}
              >
                {STATION_EMOJI[st.tier]} Trạm {idx + 1}: {STATION_LABEL[st.tier].replace(/^Trạm\s+/i, '')}
                <span className="mt-0.5 block text-[11px] font-medium opacity-90">
                  1 bài SGK bắt buộc + {st.extensionQuestions.filter((x) => x.text.trim()).length} mở rộng
                </span>
              </button>
            ))}
          </div>

          {allStationFlow[flowTabIdx] && (() => {
            const st = allStationFlow[flowTabIdx];
            const renderFlowQuestionBox = (
              q: FlowQuestionItem,
              isCore: boolean,
              labelText: string,
              onPatch: (p: Partial<FlowQuestionItem>) => void,
            ) => {
              const opts = [...(q.options ?? []), '', '', '', ''].slice(0, 4);
              return (
                <div
                  className={`space-y-2.5 rounded-2xl border-2 p-4 ${
                    isCore
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-dashed border-amber-300 bg-amber-50/30'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        isCore ? 'bg-emerald-700 text-white' : 'bg-amber-200 text-amber-950'
                      }`}
                    >
                      {labelText}
                    </span>
                    <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => onPatch({ kind: 'text' })}
                        className={`rounded-md px-2 py-1 ${
                          q.kind === 'text' ? 'bg-teal-600 text-white' : 'text-slate-600'
                        }`}
                      >
                        Tự luận / điền đáp số
                      </button>
                      <button
                        type="button"
                        onClick={() => onPatch({ kind: 'mcq', options: opts })}
                        className={`rounded-md px-2 py-1 ${
                          q.kind === 'mcq' ? 'bg-teal-600 text-white' : 'text-slate-600'
                        }`}
                      >
                        Trắc nghiệm (tự chấm)
                      </button>
                    </div>
                  </div>

                  <textarea
                    rows={3}
                    className={`${inputCls} bg-white`}
                    value={q.text}
                    onChange={(e) => onPatch({ text: e.target.value })}
                    placeholder={
                      isCore
                        ? 'Nhập đề bài tập SGK cho trạm này (bắt buộc để 100% HS hoàn thành rồi chuyển trạm)...'
                        : 'Nhập câu mở rộng tự chọn cho HS làm nhanh xong trước (để trống nếu không cần)...'
                    }
                  />
                  {/[`$\\]/.test(q.text) && (
                    <div className="rounded-xl border border-teal-200/80 bg-white/90 px-3 py-2 text-xs text-slate-800">
                      <span className="mb-0.5 block text-[10px] font-bold text-teal-700">
                        Xem trước hiển thị công thức toán (KaTeX):
                      </span>
                      <MathRichText content={q.text} className="font-semibold text-slate-900" />
                    </div>
                  )}

                  {q.kind === 'mcq' ? (
                    <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                      {opts.map((o, oi) => (
                        <label key={oi} className="flex items-center gap-2 text-xs">
                          <input
                            type="radio"
                            name={`flow-ok-${q.id}`}
                            checked={Boolean(o.trim()) && q.correct === o}
                            onChange={() => onPatch({ correct: o })}
                          />
                          <span className="font-bold">{String.fromCharCode(65 + oi)}.</span>
                          <input
                            className={`${inputCls} bg-white`}
                            value={o}
                            onChange={(e) => {
                              const next = opts.map((x, j) => (j === oi ? e.target.value : x));
                              onPatch({
                                options: next,
                                correct: q.correct === o ? e.target.value : q.correct,
                              });
                            }}
                          />
                        </label>
                      ))}
                    </div>
                  ) : (
                    <input
                      className={`${inputCls} bg-white`}
                      value={q.correct}
                      onChange={(e) => onPatch({ correct: e.target.value, explanation: e.target.value })}
                      placeholder="Đáp án mẫu / hướng dẫn chữa bài (chỉ giáo viên xem khi chấm và chữa bài)"
                    />
                  )}

                  <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                    <input
                      className={`${inputCls} bg-white`}
                      value={q.hint ?? ''}
                      onChange={(e) => onPatch({ hint: e.target.value })}
                      placeholder="Gợi ý nhẹ giúp HS suy nghĩ (HS xem được gợi ý, không lộ đáp án)"
                    />
                    <input
                      className={`${inputCls} bg-white`}
                      value={q.explanation}
                      onChange={(e) => onPatch({ explanation: e.target.value })}
                      placeholder="Ghi chú giải thích (chỉ giáo viên xem khi chữa bài)"
                    />
                  </div>
                </div>
              );
            };

            return (
              <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/50 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <input
                    className={`${inputCls} max-w-md bg-white font-bold`}
                    value={st.title}
                    onChange={(e) => updateFlowStation(flowTabIdx, { title: e.target.value })}
                    placeholder={`Tên hiển thị Trạm ${flowTabIdx + 1}`}
                  />
                  <label className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-300 bg-white px-3 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-50">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {st.sgkImageUrl ? 'Đổi ảnh bài tập SGK' : 'Gắn ảnh đề bài SGK'}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        void handleUploadFlowSgkImage(flowTabIdx, e.target.files?.[0]);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {st.sgkImageUrl && (
                  <div className="relative rounded-xl border border-emerald-200 bg-white p-2">
                    <img
                      src={st.sgkImageUrl}
                      alt={st.sgkImageCaption || st.title}
                      className="mx-auto max-h-40 rounded-lg object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => updateFlowStation(flowTabIdx, { sgkImageUrl: undefined })}
                      className="absolute top-2 right-2 rounded-lg bg-white/90 px-2 py-0.5 text-[11px] font-bold text-rose-700 shadow"
                    >
                      Bỏ ảnh
                    </button>
                  </div>
                )}

                {renderFlowQuestionBox(
                  st.coreQuestion,
                  true,
                  '★ Câu 1 — Bài tập SGK (bắt buộc · 100% HS hoàn thành để chuyển trạm)',
                  (p) => updateFlowCore(flowTabIdx, p),
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <p className="text-xs font-extrabold text-amber-950">
                    🌟 Câu hỏi mở rộng tự chọn cho HS khá, giỏi làm nhanh xong trước (HS yếu không bắt buộc):
                  </p>
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={() => void handleGenerateFlowExtensionsAI(flowTabIdx)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-teal-600 px-3 py-1.5 text-xs font-extrabold text-white hover:from-indigo-700 hover:to-teal-700 disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                    {aiBusy ? 'AI đang sinh câu mở rộng...' : 'AI 1: Tự tạo câu mở rộng 1 & 2 từ Câu 1 SGK'}
                  </button>
                </div>

                {st.extensionQuestions.map((eq, ei) => (
                  <React.Fragment key={eq.id}>
                    {renderFlowQuestionBox(
                      eq,
                      false,
                      ei === 0
                        ? '+ Câu 2 — Mở rộng mức 1 (tự chọn cho HS xong sớm)'
                        : '+ Câu 3 — Mở rộng mức 2 (tự chọn · thử thách HS giỏi)',
                      (p) => updateFlowExt(flowTabIdx, ei, p),
                    )}
                  </React.Fragment>
                ))}
              </div>
            );
          })()}
        </div>
      ) : (
      <div className="rounded-2xl border border-teal-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900">
            Câu trắc nghiệm theo trạm (mỗi học sinh / nhóm chỉ thấy bộ câu của trạm mình)
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              className={btn.small}
              onClick={() => docxInputRef.current?.click()}
            >
              <FileUp className="h-4 w-4 text-emerald-700" /> Nhập câu hỏi từ Word (.docx)
            </button>
            <input
              ref={docxInputRef}
              type="file"
              accept=".docx"
              className="hidden"
              onChange={(e) => {
                void handleImportDocx(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
          </div>
        </div>

        {/* Ô yêu cầu tùy chọn cho AI 1 */}
        <div className="mt-3 flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50/50 p-3 sm:flex-row">
          <input
            type="text"
            className={`${inputCls} flex-1 bg-white`}
            value={customAiPrompt}
            onChange={(e) => setCustomAiPrompt(e.target.value)}
            placeholder={`AI 1 — Nhập yêu cầu tạo câu hỏi riêng cho ${STATION_LABEL[tab]} (để trống = AI tự bám yêu cầu cần đạt)...`}
          />
          <button type="button" className={btn.secondary} onClick={aiGenerate} disabled={aiBusy}>
            <Sparkles className="h-4 w-4 text-amber-500" />{' '}
            {aiBusy ? 'AI đang soạn…' : `AI tạo thêm 3 câu cho ${STATION_LABEL[tab]}`}
          </button>
        </div>

        <div className="mt-3 flex flex-wrap gap-2" role="tablist">
          {STATIONS.map((s) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={tab === s}
              onClick={() => setTab(s)}
              className={`rounded-xl px-3 py-2 text-sm font-bold ${tab === s ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-700'}`}
            >
              {STATION_EMOJI[s]} {STATION_LABEL[s]} ({stations[s].length})
            </button>
          ))}
        </div>

        <div className="mt-4 space-y-4">
          {list.length === 0 && <p className="text-sm text-slate-500">Trạm này chưa có câu hỏi.</p>}
          {list.map((q, i) => (
            <div key={q.id} className={`rounded-xl border p-3 ${q.source === 'ai' ? 'border-amber-300 bg-amber-50/40' : 'border-slate-200'}`}>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-600">
                  Câu {i + 1}{' '}
                  {q.source === 'ai' && (
                    <span className="ml-1 rounded bg-amber-200 px-1.5 py-0.5 text-amber-900">
                      AI tạo — cần duyệt
                    </span>
                  )}
                </span>
                <div className="flex gap-1">
                  {q.source === 'ai' && (
                    <button type="button" className={btn.small} onClick={() => updateQ(tab, q.id, { source: 'teacher' })}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Đã duyệt
                    </button>
                  )}
                  <button
                    type="button"
                    className={btn.danger}
                    onClick={() => setStations((p) => ({ ...p, [tab]: p[tab].filter((x) => x.id !== q.id) }))}
                    aria-label={`Xóa câu ${i + 1}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <textarea
                className={`${inputCls} mt-2`}
                rows={2}
                value={q.text}
                placeholder="Nội dung câu hỏi (hỗ trợ công thức KaTeX như $\frac{3}{10}$)"
                onChange={(e) => updateQ(tab, q.id, { text: e.target.value })}
                aria-label={`Nội dung câu ${i + 1}`}
              />
              {/[`$\\]/.test(q.text) && (
                <div className="mt-1.5 rounded-xl border border-teal-200/80 bg-teal-50/40 px-3 py-1.5 text-xs text-slate-800">
                  <span className="mb-0.5 block text-[10px] font-bold text-teal-700">
                    Xem trước hiển thị KaTeX:
                  </span>
                  <MathRichText content={q.text} className="font-semibold text-slate-900" />
                </div>
              )}
              <div className="mt-2 grid grid-cols-1 gap-2 md:grid-cols-2">
                {q.options.map((o, oi) => (
                  <label key={oi} className="flex items-center gap-2 text-sm">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={Boolean(o) && q.correct === o}
                      onChange={() => updateQ(tab, q.id, { correct: o })}
                      aria-label={`Chọn phương án ${String.fromCharCode(65 + oi)} là đáp án đúng`}
                    />
                    <span className="w-4 font-bold">{String.fromCharCode(65 + oi)}.</span>
                    <input className={inputCls} value={o} onChange={(e) => setOption(tab, q, oi, e.target.value)} />
                  </label>
                ))}
              </div>
              <input
                className={`${inputCls} mt-2`}
                placeholder="Gợi ý giúp học sinh suy nghĩ (HS xem được gợi ý, không lộ đáp án)"
                value={q.hint ?? ''}
                onChange={(e) => updateQ(tab, q.id, { hint: e.target.value })}
                aria-label={`Gợi ý câu ${i + 1}`}
              />
              <input
                className={`${inputCls} mt-2`}
                placeholder="Ghi chú giải thích (chỉ giáo viên xem khi chữa bài)"
                value={q.explanation}
                onChange={(e) => updateQ(tab, q.id, { explanation: e.target.value })}
                aria-label={`Lời giải thích câu ${i + 1}`}
              />
            </div>
          ))}
          <button type="button" className={btn.small} onClick={() => setStations((p) => ({ ...p, [tab]: [...p[tab], blankQuestion()] }))}>
            <Plus className="h-3.5 w-3.5" /> Thêm câu trắc nghiệm
          </button>
        </div>
      </div>
      )}

      <div className="rounded-2xl border border-teal-200 bg-white p-4 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-900">Câu tự luận (chung cho cả lớp, giáo viên chấm)</h3>
        <div className="mt-3 space-y-3">
          {essays.map((e, i) => (
            <div key={e.id} className="flex flex-wrap items-start gap-2">
              <textarea
                className={`${inputCls} flex-1`}
                rows={2}
                value={e.prompt}
                placeholder={`Đề bài câu tự luận ${i + 1}`}
                onChange={(ev) => setEssays((p) => p.map((x) => (x.id === e.id ? { ...x, prompt: ev.target.value } : x)))}
              />
              <label className="text-xs font-bold text-slate-600">
                Điểm tối đa
                <input
                  type="number"
                  min={1}
                  className={`${inputCls} mt-1 w-24`}
                  value={e.maxScore}
                  onChange={(ev) => setEssays((p) => p.map((x) => (x.id === e.id ? { ...x, maxScore: Number(ev.target.value) } : x)))}
                />
              </label>
              <button type="button" className={btn.danger} onClick={() => setEssays((p) => p.filter((x) => x.id !== e.id))} aria-label="Xóa câu tự luận">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
          <button type="button" className={btn.small} onClick={() => setEssays((p) => [...p, { id: newId('e'), prompt: '', maxScore: 5 }])}>
            <Plus className="h-3.5 w-3.5" /> Thêm câu tự luận
          </button>
        </div>
      </div>

      <ErrorBox msg={err} onClose={() => setErr(null)} />
      {errors.length > 0 && (
        <div role="alert" className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm text-rose-900">
          <p className="font-bold">Cần sửa trước khi giao:</p>
          <ul className="ml-5 list-disc">
            {errors.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-3.5">
        <p className="text-xs font-semibold text-teal-950">
          {(() => {
            const targetCls = classes.find((c) => c.id === classId);
            if (!targetCls) return 'Vui lòng chọn lớp nhận bài phía trên.';
            const targetSummary =
              targetScope === 'groups'
                ? `các nhóm: ${targetGroups.map((g) => ABILITY_GROUP_SHORT[g]).join(', ') || '(chưa chọn)'} (${
                    classStudents.filter((s) => targetGroups.includes(s.station)).length
                  } HS)`
                : targetScope === 'students'
                  ? `${targetStudentUids.length} học sinh đã chọn`
                  : `cả lớp (${classStudents.length} HS)`;
            return (
              <>
                Bài sẽ được giao ngay tới <strong>{targetSummary}</strong> của lớp{' '}
                <strong>{targetCls.name}</strong> (mã lớp{' '}
                <strong className="font-mono">{targetCls.code}</strong>) — học sinh thuộc đối tượng nhận bài mở trang{' '}
                <span className="font-mono">#/hoc-sinh</span> sẽ nhận được ngay.
              </>
            );
          })()}
        </p>
        <button type="button" className={btn.primary} onClick={publish} disabled={publishing}>
          <Send className="h-4 w-4" />{' '}
          {publishing
            ? 'Đang giao…'
            : (() => {
                const targetCls = classes.find((c) => c.id === classId);
                if (!targetCls) return 'Giao bài cho lớp';
                if (targetScope === 'groups') {
                  return `Giao bài cho ${targetGroups.length} nhóm lớp ${targetCls.name} (${targetCls.code})`;
                }
                if (targetScope === 'students') {
                  return `Giao bài cho ${targetStudentUids.length} HS lớp ${targetCls.name} (${targetCls.code})`;
                }
                return `Giao bài cho cả lớp ${targetCls.name} (${targetCls.code})`;
              })()}
        </button>
      </div>
    </div>
  );
};
