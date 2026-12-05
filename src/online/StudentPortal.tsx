import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock, Lightbulb, LogIn, LogOut, RefreshCw, Send, Sparkles, XCircle } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import {
  StudentLoginError,
  getMyProfile,
  isGoogleUser,
  listClassAssignments,
  listMySubmissions,
  logout,
  studentSignIn,
  submitAssignment,
  watchAuth,
  watchClassAssignments,
  watchMyProfile,
  watchMySubmissions,
  type AssignmentDoc,
  type StudentDoc,
  type SubmissionDoc,
} from './api';
import { fb, isFirebaseConfigured } from './firebase';
import {
  STATION_EMOJI,
  STATION_LABEL,
  evaluateAllStationsFlow,
  formatViDateTime,
  gradeMcq,
  isAssignmentTargetedToStudent,
  isPassed,
  isValidPin,
  normalizeClassCode,
  type AnswerKey,
  type PublicFlowQuestion,
} from './model';
import { ErrorBox, OnlineShell, Spinner, btn, friendlyError, inputCls } from './ui';
import { MathRichText } from '../components/MathRichText';

const StudentPortal: React.FC = () => {
  const [user, setUser] = useState<User | null | undefined>(undefined);
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    return watchAuth(setUser);
  }, []);

  return (
    <OnlineShell
      title="MathDiff 5 AI · Học sinh làm bài"
      subtitle="Bài tập về nhà môn Toán lớp 5"
      hideBackToClass
      right={
        user ? (
          <button type="button" className={btn.secondary} onClick={() => void logout()}>
            <LogOut className="h-4 w-4" /> Đăng xuất
          </button>
        ) : null
      }
    >
      {user === undefined ? (
        <Spinner />
      ) : user === null ? (
        <LoginForm />
      ) : isGoogleUser(user) ? (
        <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center text-sm">
          <p className="font-bold">Trình duyệt đang đăng nhập tài khoản giáo viên.</p>
          <p>
            Đây là trang của học sinh. Thầy/cô có thể vào{' '}
            <a className="font-bold underline" href="#/giao-bai">
              trang giao bài online
            </a>
            , quay lại{' '}
            <a className="font-bold underline" href="#/">
              trang dạy trên lớp
            </a>{' '}
            hoặc đăng xuất để học sinh đăng nhập.
          </p>
          <button type="button" className={btn.primary} onClick={() => void logout()}>
            Đăng xuất
          </button>
        </div>
      ) : (
        <StudentHome user={user} />
      )}
    </OnlineShell>
  );
};

const LoginForm: React.FC = () => {
  const [code, setCode] = useState('');
  const [num, setNum] = useState('');
  const [pin, setPin] = useState('');
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const c = normalizeClassCode(code);
    const n = Number(num);
    if (c.length !== 6) return setErr('Mã lớp gồm 6 kí tự, em xem trên phiếu nhé.');
    if (!Number.isInteger(n) || n <= 0) return setErr('Số thứ tự chưa đúng.');
    if (!isValidPin(pin)) return setErr('Mã PIN gồm 6 chữ số.');
    setBusy(true);
    setErr(null);
    try {
      await studentSignIn(c, n, pin);
    } catch (ex) {
      setErr(ex instanceof StudentLoginError ? ex.message : friendlyError(ex));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="mx-auto max-w-md space-y-4 rounded-2xl border border-teal-200 bg-white p-6 shadow-xs">
      <h2 className="text-center text-xl font-extrabold text-slate-900">Đăng nhập làm bài</h2>
      <p className="text-center text-sm text-slate-600">Em nhập đúng các thông tin trên phiếu thầy/cô phát.</p>
      <label className="block text-sm font-bold text-slate-700">
        Mã lớp
        <input
          className={`${inputCls} mt-1 font-mono text-lg uppercase tracking-widest`}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          inputMode="text"
        />
      </label>
      <label className="block text-sm font-bold text-slate-700">
        Số thứ tự
        <input className={`${inputCls} mt-1 font-mono text-lg`} value={num} onChange={(e) => setNum(e.target.value.replace(/\D/g, ''))} inputMode="numeric" maxLength={3} autoComplete="off" />
      </label>
      <label className="block text-sm font-bold text-slate-700">
        Mã PIN (6 chữ số)
        <input
          type="password"
          className={`${inputCls} mt-1 font-mono text-lg tracking-widest`}
          value={pin}
          onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
          inputMode="numeric"
          maxLength={6}
          autoComplete="off"
        />
      </label>
      <ErrorBox msg={err} />
      <button type="submit" className={`${btn.primary} w-full text-base`} disabled={busy}>
        <LogIn className="h-5 w-5" /> {busy ? 'Đang đăng nhập…' : 'Vào làm bài'}
      </button>
    </form>
  );
};

type View = { kind: 'list' } | { kind: 'do'; a: AssignmentDoc } | { kind: 'result'; a: AssignmentDoc };

const StudentHome: React.FC<{ user: User }> = ({ user }) => {
  const [me, setMe] = useState<StudentDoc | null | undefined>(undefined);
  const [assignments, setAssignments] = useState<AssignmentDoc[] | null>(null);
  const [subs, setSubs] = useState<SubmissionDoc[]>([]);
  const [view, setView] = useState<View>({ kind: 'list' });
  const [err, setErr] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    setErr(null);
    try {
      const p = await getMyProfile(user.uid);
      setMe(p);
      if (!p || !p.active) return;
      const [asRes, ssRes] = await Promise.allSettled([
        listClassAssignments(p.classId),
        listMySubmissions(user.uid),
      ]);
      if (asRes.status === 'fulfilled') {
        setAssignments(asRes.value);
      } else {
        setErr(friendlyError(asRes.reason));
        setAssignments([]);
      }
      if (ssRes.status === 'fulfilled') {
        setSubs(ssRes.value);
      }
    } catch (e) {
      setErr(friendlyError(e));
      setAssignments([]);
    } finally {
      setRefreshing(false);
    }
  }, [user.uid]);

  useEffect(() => {
    void load();
  }, [load]);

  // Lắng nghe hồ sơ học sinh theo thời gian thực (khi GV đổi trạm hoặc khóa/mở tài khoản)
  useEffect(() => {
    return watchMyProfile(
      user.uid,
      (profile) => setMe(profile),
      (e) => setErr(friendlyError(e)),
    );
  }, [user.uid]);

  // Lắng nghe bài giao & bài nộp theo thời gian thực: GV vừa bấm Giao bài hoặc chấm điểm, màn hình HS cập nhật ngay
  const activeClassId = me?.active ? me.classId : '';
  useEffect(() => {
    if (!activeClassId) return;
    const unsubAssignments = watchClassAssignments(
      activeClassId,
      (list) => {
        setAssignments(list);
        setErr(null);
      },
      (e) => setErr(friendlyError(e)),
    );
    const unsubSubs = watchMySubmissions(
      user.uid,
      (list) => setSubs(list),
      () => {
        // Không làm mất danh sách bài nếu chỉ lỗi phụ ở bài nộp
      },
    );
    return () => {
      unsubAssignments();
      unsubSubs();
    };
  }, [activeClassId, user.uid]);

  // Khi học sinh chuyển quay lại tab trình duyệt, tự kiểm tra bài mới một lần nữa
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        void load();
      }
    };
    window.addEventListener('focus', onVisible);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.removeEventListener('focus', onVisible);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [load]);

  if (me === undefined) return <Spinner />;
  if (me === null || !me.active)
    return (
      <div className="mx-auto max-w-lg space-y-3 rounded-2xl border border-amber-300 bg-amber-50 p-6 text-center text-sm">
        <p className="font-bold">Tài khoản này hiện không dùng được.</p>
        <p>Có thể thầy/cô đã cấp mã PIN mới hoặc tạm khóa đăng nhập. Em hỏi thầy/cô để nhận phiếu mới nhé.</p>
        <button type="button" className={btn.primary} onClick={() => void logout()}>
          Đăng xuất
        </button>
      </div>
    );

  const subOf = (aid: string) => subs.find((s) => s.assignmentId === aid);

  if (view.kind === 'do')
    return (
      <DoAssignment
        a={view.a}
        me={me}
        onBack={() => setView({ kind: 'list' })}
        onSubmitted={async () => {
          await load();
          setView({ kind: 'result', a: view.a });
        }}
      />
    );
  if (view.kind === 'result') {
    const s = subOf(view.a.id);
    if (s) return <ResultView a={view.a} sub={s} onBack={() => setView({ kind: 'list' })} />;
  }

  const now = Date.now();
  const classCodeFromKey = me.loginKey.split('-')[0] || '';
  const visibleAssignments =
    assignments === null
      ? null
      : assignments.filter((a) => isAssignmentTargetedToStudent(a, me) || Boolean(subOf(a.id)));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
        <div>
          <p className="text-sm text-slate-600">Chào em</p>
          <p className="text-2xl font-extrabold text-slate-900">{me.name}</p>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs font-semibold text-teal-800 sm:text-sm">
            <span>
              {STATION_EMOJI[me.station]} {STATION_LABEL[me.station]}
            </span>
            {classCodeFromKey && (
              <span className="rounded-lg bg-slate-100 px-2 py-0.5 font-mono text-xs font-bold text-slate-700">
                Mã lớp: {classCodeFromKey} · STT {String(me.number).padStart(2, '0')}
              </span>
            )}
          </div>
        </div>
        <button
          type="button"
          className={btn.secondary}
          disabled={refreshing}
          onClick={() => void load()}
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Đang kiểm tra bài mới…' : 'Tải lại bài mới'}
        </button>
      </div>
      <ErrorBox msg={err} onClose={() => setErr(null)} />
      {visibleAssignments === null ? (
        <Spinner />
      ) : visibleAssignments.length === 0 ? (
        <div className="space-y-2 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-600">
          <p className="font-bold text-slate-800">Hiện chưa có bài tập nào dành cho em ở mã lớp {classCodeFromKey || 'này'}.</p>
          <p className="text-xs text-slate-500">
            Khi thầy/cô giao bài cho cả lớp, cho nhóm của em hoặc giao riêng cho em (mã <strong className="font-mono">{classCodeFromKey}</strong>), bài sẽ tự hiện lên ngay tại đây (hoặc bấm nút "Tải lại bài mới").
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {visibleAssignments.map((a) => {
            const s = subOf(a.id);
            const canDo = !s && a.isOpen && a.dueAt.getTime() > now;
            return (
              <div key={a.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-extrabold text-slate-900">{a.title}</p>
                    {a.mode === 'all-stations-core-plus-ext' && (
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-900">
                        🏁 3 trạm (SGK bắt buộc + mở rộng tự chọn)
                      </span>
                    )}
                  </div>
                  <p className="mt-1 flex items-center gap-1 text-xs text-slate-600">
                    <Clock className="h-3.5 w-3.5" /> Hạn nộp: {formatViDateTime(a.dueAt)}
                  </p>
                </div>
                {s ? (
                  <button type="button" className={btn.secondary} onClick={() => setView({ kind: 'result', a })}>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Đã nộp · Xem kết quả
                  </button>
                ) : canDo ? (
                  <button type="button" className={btn.primary} onClick={() => setView({ kind: 'do', a })}>
                    Làm bài
                  </button>
                ) : (
                  <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-500">Đã hết hạn</span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const DoAssignment: React.FC<{ a: AssignmentDoc; me: StudentDoc; onBack: () => void; onSubmitted: () => Promise<void> }> = ({
  a,
  me,
  onBack,
  onSubmitted,
}) => {
  if (a.mode === 'all-stations-core-plus-ext' && a.allStationFlow && a.allStationFlow.length > 0) {
    return <DoAllStationsFlow a={a} me={me} onBack={onBack} onSubmitted={onSubmitted} />;
  }
  const qs = a.stations[me.station] ?? [];
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [essays, setEssays] = useState<Record<string, string>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const answered = qs.filter((q) => answers[q.id] !== undefined).length;

  const submit = async () => {
    const missing = qs.length - answered;
    const msg = missing > 0 ? `Em còn ${missing} câu chưa chọn đáp án. Vẫn nộp bài?` : 'Em chắc chắn nộp bài? Sau khi nộp sẽ không sửa được.';
    if (!window.confirm(msg)) return;
    setBusy(true);
    setErr(null);
    try {
      await submitAssignment(a, me, answers, essays);
      await onSubmitted();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setErr(code.includes('permission-denied') ? 'Không nộp được: bài đã hết hạn, đã bị khóa hoặc em đã nộp rồi.' : friendlyError(e));
      setBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <button type="button" className={btn.secondary} onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Danh sách bài
      </button>
      <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
        <h2 className="text-xl font-extrabold text-slate-900">{a.title}</h2>
        {a.instructions && <MathRichText content={a.instructions} className="mt-1 text-sm text-slate-700" />}
        <p className="mt-1 text-xs text-slate-500">Hạn nộp: {formatViDateTime(a.dueAt)}</p>
      </div>
      {qs.length === 0 && a.essays.length === 0 && (
        <p className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">Bài này chưa có câu hỏi cho trạm của em. Em báo thầy/cô nhé.</p>
      )}
      {qs.map((q, i) => (
        <fieldset key={q.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <legend className="px-1 text-xs font-bold text-teal-700">Câu {i + 1}</legend>
          <MathRichText content={q.text} className="text-lg font-bold text-slate-900" />
          {q.hint && (
            <div className="mt-2">
              <button
                type="button"
                onClick={() => setOpenHints((p) => ({ ...p, [q.id]: !p[q.id] }))}
                className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
              >
                <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
                {openHints[q.id] ? 'Ẩn gợi ý' : 'Xem gợi ý giúp em suy nghĩ'}
              </button>
              {openHints[q.id] && (
                <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-sm text-amber-950">
                  <MathRichText content={`💡 ${q.hint}`} />
                </div>
              )}
            </div>
          )}
          <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {q.options.map((o, oi) => {
              const chosen = answers[q.id] === o;
              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, [q.id]: o }))}
                  aria-pressed={chosen}
                  className={`flex min-h-[52px] items-start gap-2 rounded-xl border-2 px-4 py-2 text-left text-base font-semibold transition ${
                    chosen ? 'border-teal-600 bg-teal-50 text-teal-900' : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                  }`}
                >
                  <span className="font-extrabold text-teal-700">{String.fromCharCode(65 + oi)}.</span>
                  <MathRichText content={o} />
                </button>
              );
            })}
          </div>
        </fieldset>
      ))}
      {a.essays.map((e, i) => (
        <div key={e.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <p className="text-xs font-bold text-teal-700">Tự luận {i + 1}</p>
          <MathRichText content={e.prompt} className="mt-1 text-lg font-bold text-slate-900" />
          <textarea
            className={`${inputCls} mt-3 text-base`}
            rows={5}
            maxLength={3000}
            placeholder="Em trình bày lời giải ở đây"
            value={essays[e.id] ?? ''}
            onChange={(ev) => setEssays((p) => ({ ...p, [e.id]: ev.target.value }))}
          />
        </div>
      ))}
      <ErrorBox msg={err} />
      <div className="sticky bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-teal-300 bg-white/95 p-3 shadow-lg">
        <span className="text-sm font-semibold text-slate-700">
          Đã chọn {answered}/{qs.length} câu trắc nghiệm
        </span>
        <button type="button" className={btn.primary} onClick={submit} disabled={busy}>
          <Send className="h-4 w-4" /> {busy ? 'Đang nộp…' : 'Nộp bài'}
        </button>
      </div>
    </div>
  );
};

/** Trải nghiệm học sinh đi qua đủ 3 trạm: làm xong Câu 1 SGK (bắt buộc) → mở khóa chuyển trạm ngay; Câu 2, 3 mở rộng tự chọn cho HS làm nhanh. */
const DoAllStationsFlow: React.FC<{
  a: AssignmentDoc;
  me: StudentDoc;
  onBack: () => void;
  onSubmitted: () => Promise<void>;
}> = ({ a, me, onBack, onSubmitted }) => {
  const flow = a.allStationFlow ?? [];
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [essays, setEssays] = useState<Record<string, string>>({});
  const [openHints, setOpenHints] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const cur = flow[stepIdx];
  const isCoreDone = (idx: number) => Boolean((answers[flow[idx]?.coreQuestion.id ?? ''] ?? '').trim());
  const coreDoneCount = flow.filter((_, i) => isCoreDone(i)).length;
  const extDoneCount = flow.reduce(
    (sum, st) => sum + st.extensionQuestions.filter((eq) => Boolean((answers[eq.id] ?? '').trim())).length,
    0,
  );
  const curCoreDone = isCoreDone(stepIdx);
  const isLastStep = stepIdx >= flow.length - 1;

  const submit = async () => {
    const missingCore = flow.length - coreDoneCount;
    const msg =
      missingCore > 0
        ? `Em còn ${missingCore} trạm chưa hoàn thành bài tập SGK bắt buộc. Em vẫn muốn nộp bài?`
        : `Em đã hoàn thành đủ ${coreDoneCount}/${flow.length} bài tập SGK bắt buộc${extDoneCount > 0 ? ` và làm thêm ${extDoneCount} câu mở rộng` : ''}. Chắc chắn nộp bài nhé?`;
    if (!window.confirm(msg)) return;
    setBusy(true);
    setErr(null);
    try {
      await submitAssignment(a, me, answers, essays);
      await onSubmitted();
    } catch (e) {
      const code = (e as { code?: string }).code ?? '';
      setErr(code.includes('permission-denied') ? 'Không nộp được: bài đã hết hạn, đã bị khóa hoặc em đã nộp rồi.' : friendlyError(e));
      setBusy(false);
    }
  };

  const renderQuestionInput = (q: PublicFlowQuestion, placeholder: string) => {
    const val = answers[q.id] ?? '';
    return (
      <div className="space-y-3">
        <MathRichText content={q.text} className="text-base leading-relaxed font-bold text-slate-900 md:text-lg" />
        {q.hint && (
          <div>
            <button
              type="button"
              onClick={() => setOpenHints((p) => ({ ...p, [q.id]: !p[q.id] }))}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
            >
              <Lightbulb className="h-3.5 w-3.5 text-amber-600" />
              {openHints[q.id] ? 'Ẩn gợi ý' : 'Xem gợi ý giúp em suy nghĩ'}
            </button>
            {openHints[q.id] && (
              <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50/90 p-3 text-sm text-amber-950">
                <MathRichText content={`💡 ${q.hint}`} />
              </div>
            )}
          </div>
        )}
        {q.kind === 'mcq' && q.options && q.options.length > 0 ? (
          <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
            {q.options.map((o, oi) => {
              const chosen = val === o;
              return (
                <button
                  key={oi}
                  type="button"
                  onClick={() => setAnswers((p) => ({ ...p, [q.id]: o }))}
                  aria-pressed={chosen}
                  className={`flex min-h-[52px] items-start gap-2 rounded-xl border-2 px-4 py-2 text-left text-base font-semibold transition ${
                    chosen
                      ? 'border-teal-600 bg-teal-50 text-teal-900'
                      : 'border-slate-200 bg-white text-slate-800 hover:border-teal-300'
                  }`}
                >
                  <span className="font-extrabold text-teal-700">{String.fromCharCode(65 + oi)}.</span>
                  <MathRichText content={o} />
                </button>
              );
            })}
          </div>
        ) : (
          <textarea
            rows={4}
            maxLength={1500}
            value={val}
            onChange={(e) => setAnswers((p) => ({ ...p, [q.id]: e.target.value }))}
            placeholder={placeholder}
            className={`${inputCls} bg-white text-base`}
          />
        )}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <button type="button" className={btn.secondary} onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Danh sách bài
      </button>

      <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
        <h2 className="text-xl font-extrabold text-slate-900">{a.title}</h2>
        <p className="mt-1 text-sm text-slate-700">
          Em hoàn thành <strong>Câu 1 (bài tập SGK — bắt buộc)</strong> ở mỗi trạm để chuyển sang trạm tiếp theo. Nếu làm xong nhanh, em có thể thử sức thêm các câu mở rộng bên dưới!
        </p>
        <p className="mt-1 text-xs text-slate-500">Hạn nộp: {formatViDateTime(a.dueAt)}</p>
      </div>

      {/* Thanh tiến trình 3 trạm */}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {flow.map((st, idx) => {
          const done = isCoreDone(idx);
          const active = idx === stepIdx;
          return (
            <button
              key={st.id}
              type="button"
              onClick={() => setStepIdx(idx)}
              className={`flex min-h-[54px] items-center justify-between rounded-2xl border-2 px-4 py-2.5 text-left transition ${
                active
                  ? 'border-teal-600 bg-teal-600 text-white shadow-sm'
                  : done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-950'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-teal-300'
              }`}
            >
              <div>
                <span className="text-[11px] font-bold opacity-90">Trạm {idx + 1}/{flow.length}</span>
                <p className="text-sm font-extrabold">
                  {STATION_EMOJI[st.tier]} {STATION_LABEL[st.tier].replace(/^Trạm\s+/i, '')}
                </p>
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                  active
                    ? 'bg-white/25 text-white'
                    : done
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-slate-100 text-slate-500'
                }`}
              >
                {done ? '✓ Xong SGK' : 'Chưa xong'}
              </span>
            </button>
          );
        })}
      </div>

      {cur && (
        <div className="space-y-4">
          {/* Đề bài SGK ảnh (nếu có) */}
          {cur.sgkImageUrl && (
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
              <p className="mb-2 text-xs font-extrabold text-teal-800">
                📖 {cur.sgkImageCaption || `Hình bài tập SGK — ${cur.title}`}
              </p>
              <img
                src={cur.sgkImageUrl}
                alt={cur.sgkImageCaption || cur.title}
                className="mx-auto max-h-72 rounded-xl border border-slate-200 object-contain"
              />
            </div>
          )}

          {/* HỘP XANH LÁ: CÂU 1 BẮT BUỘC (BÀI TẬP SGK) */}
          <div className="space-y-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50/40 p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="rounded-full bg-emerald-700 px-3 py-1 text-xs font-extrabold text-white">
                ★ Nhiệm vụ bắt buộc · {cur.title}
              </span>
              {curCoreDone && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Đã hoàn thành bài SGK
                </span>
              )}
            </div>
            {renderQuestionInput(cur.coreQuestion, 'Em viết đáp số hoặc cách làm bài tập SGK vào đây...')}

            {curCoreDone && (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-100/80 px-4 py-3">
                <p className="text-sm font-extrabold text-emerald-950">
                  ✅ Tuyệt vời! Em đã hoàn thành bài tập SGK của trạm này.
                </p>
                {!isLastStep ? (
                  <button
                    type="button"
                    onClick={() => setStepIdx((i) => Math.min(flow.length - 1, i + 1))}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-sm font-extrabold text-white shadow-xs hover:bg-emerald-800"
                  >
                    Chuyển sang Trạm {stepIdx + 2} <ArrowRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => void submit()}
                    disabled={busy}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-extrabold text-white shadow-xs hover:bg-teal-800 disabled:opacity-60"
                  >
                    <Send className="h-4 w-4" /> {busy ? 'Đang nộp…' : 'Hoàn thành & nộp bài'}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* HỘP MỞ RỘNG TỰ CHỌN CHO HS LÀM NHANH XONG TRƯỚC */}
          {cur.extensionQuestions.length > 0 && (
            <div className="space-y-3 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/40 p-5">
              <div>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-200 px-3 py-1 text-xs font-extrabold text-amber-950">
                  <Sparkles className="h-3.5 w-3.5" /> Mở rộng tự chọn · Không bắt buộc
                </span>
                <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                  🌟 Em làm xong sớm? Thử sức thêm câu mở rộng của trạm này nhé!
                </h3>
                <p className="text-xs text-slate-600">
                  Em có thể chuyển ngay sang trạm tiếp theo sau khi làm xong bài SGK ở trên, hoặc làm thêm câu mở rộng dưới đây để rèn tư duy sâu hơn.
                </p>
              </div>

              {cur.extensionQuestions.map((eq, ei) => (
                <div key={eq.id} className="rounded-xl border border-amber-200 bg-white p-4">
                  <p className="mb-2 text-xs font-extrabold text-amber-900">
                    {ei === 0 ? '+ Câu mở rộng 1 (tự chọn)' : '+ Câu mở rộng 2 (thử thách tư duy)'}
                  </p>
                  {renderQuestionInput(eq, 'Em ghi câu trả lời mở rộng vào đây (có thể bỏ trống nếu không làm)...')}
                </div>
              ))}
            </div>
          )}

          {/* Câu tự luận bổ sung (nếu giáo viên có thêm ở cuối bài) */}
          {isLastStep &&
            a.essays.map((e, i) => (
              <div key={e.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-xs font-bold text-teal-700">Tự luận bổ sung {i + 1}</p>
                <MathRichText content={e.prompt} className="mt-1 text-lg font-bold text-slate-900" />
                <textarea
                  className={`${inputCls} mt-3 text-base`}
                  rows={4}
                  maxLength={3000}
                  placeholder="Em trình bày lời giải ở đây"
                  value={essays[e.id] ?? ''}
                  onChange={(ev) => setEssays((p) => ({ ...p, [e.id]: ev.target.value }))}
                />
              </div>
            ))}
        </div>
      )}

      <ErrorBox msg={err} />

      <div className="sticky bottom-3 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-teal-300 bg-white/95 p-3 shadow-lg">
        <div className="text-xs font-semibold text-slate-700 sm:text-sm">
          Bài SGK bắt buộc: <strong>{coreDoneCount}/{flow.length}</strong> trạm
          {extDoneCount > 0 && (
            <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900">
              ⭐ +{extDoneCount} mở rộng
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {stepIdx > 0 && (
            <button
              type="button"
              className={btn.secondary}
              onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            >
              <ArrowLeft className="h-4 w-4" /> Trạm trước
            </button>
          )}
          {!isLastStep ? (
            <button
              type="button"
              className={btn.primary}
              onClick={() => setStepIdx((i) => Math.min(flow.length - 1, i + 1))}
            >
              Trạm tiếp theo <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button type="button" className={btn.primary} onClick={() => void submit()} disabled={busy}>
              <Send className="h-4 w-4" /> {busy ? 'Đang nộp…' : 'Nộp bài'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const ResultView: React.FC<{ a: AssignmentDoc; sub: SubmissionDoc; onBack: () => void }> = ({ a, sub, onBack }) => {
  const [key, setKey] = useState<AnswerKey | null>(null);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => {
    getDoc(doc(fb().db, 'assignments', a.id, 'private', 'key'))
      .then((s) => setKey((s.data()?.answers as AnswerKey) ?? {}))
      .catch((e) => setErr(friendlyError(e)));
  }, [a.id]);

  const isAllFlow = a.mode === 'all-stations-core-plus-ext' && Boolean(a.allStationFlow?.length);
  const flowSummary =
    isAllFlow && key && a.allStationFlow
      ? evaluateAllStationsFlow(a.allStationFlow, sub.answers ?? {}, key)
      : null;

  const qs = a.stations[sub.station] ?? [];
  const g = !isAllFlow && key ? gradeMcq(sub.station, qs, sub.answers ?? {}, key) : null;
  const essayMax = a.essays.reduce((n, e) => n + e.maxScore, 0);
  const essayTotal = sub.essayScores ? Object.values(sub.essayScores).reduce((n, v) => n + (Number(v) || 0), 0) : undefined;

  return (
    <div className="space-y-4">
      <button type="button" className={btn.secondary} onClick={onBack}>
        <ArrowLeft className="h-4 w-4" /> Danh sách bài
      </button>
      <div className="rounded-2xl border border-teal-200 bg-white p-5 shadow-xs">
        <h2 className="text-xl font-extrabold text-slate-900">{a.title}</h2>
        <p className="text-xs text-slate-500">Đã nộp lúc {sub.submittedAt ? formatViDateTime(sub.submittedAt) : ''}</p>
        {flowSummary && (
          <div className="mt-3 space-y-1.5">
            <p className="text-lg font-extrabold text-emerald-700">
              ✅ Bài tập SGK bắt buộc: em đã hoàn thành {flowSummary.coreCompleted}/{flowSummary.coreTotal} trạm
              {flowSummary.coreMcqTotal > 0 && ` (đúng ${flowSummary.coreMcqCorrect}/${flowSummary.coreMcqTotal} câu trắc nghiệm)`}
            </p>
            <p className="text-sm font-bold text-amber-800">
              🌟 Thử thách mở rộng tự chọn: em đã làm thêm {flowSummary.extAttempted}/{flowSummary.extTotal} câu
              {flowSummary.extMcqTotal > 0 && flowSummary.extAttempted > 0
                ? ` (đúng ${flowSummary.extMcqCorrect}/${flowSummary.extMcqTotal} câu trắc nghiệm)`
                : ''}
            </p>
          </div>
        )}
        {g && g.total > 0 && (
          <p className={`mt-3 text-lg font-extrabold ${isPassed(g.percent, a.passingScore) ? 'text-emerald-700' : 'text-amber-700'}`}>
            Trắc nghiệm: đúng {g.correct}/{g.total} câu ({g.percent}%) —{' '}
            {isPassed(g.percent, a.passingScore) ? 'Đạt yêu cầu. Giỏi lắm!' : 'Chưa đạt, em xem gợi ý để tự kiểm tra lại nhé.'}
          </p>
        )}
        {essayMax > 0 && (
          <p className="mt-1 text-sm font-semibold text-slate-700">
            Tự luận (thầy/cô chấm): {essayTotal !== undefined ? `${String(Number(essayTotal.toFixed(2))).replace('.', ',')}/${essayMax} điểm` : 'thầy/cô đang chấm'}
          </p>
        )}
        {sub.feedback && (
          <div className="mt-3 rounded-xl border-2 border-teal-200 bg-teal-50/80 p-3.5 text-sm text-teal-950">
            <p className="text-xs font-extrabold text-teal-800">💬 Lời nhận xét của thầy/cô gửi em:</p>
            <MathRichText content={sub.feedback} className="mt-1 leading-relaxed font-medium" />
          </div>
        )}
        <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs font-semibold text-amber-900">
          💡 Chế độ học sinh chỉ hiển thị gợi ý giúp em tự kiểm tra lại bài làm — đáp án chi tiết sẽ được thầy/cô chữa chung trên lớp.
        </p>
      </div>
      <ErrorBox msg={err} />
      {!key && !err && <Spinner label="Đang tải kết quả…" />}
      {key &&
        isAllFlow &&
        a.allStationFlow?.map((st, sIdx) => {
          const cq = st.coreQuestion;
          const cAns = sub.answers?.[cq.id];
          const cInfo = flowSummary?.perQuestion[cq.id];
          const heading = /^Trạm\s+\d+/i.test(st.title.trim()) ? st.title : `Trạm ${sIdx + 1}: ${st.title}`;
          return (
            <div key={st.id} className="space-y-2.5 rounded-2xl border border-teal-200 bg-white p-4 shadow-xs">
              <h3 className="text-base font-extrabold text-teal-950">
                {STATION_EMOJI[st.tier]} {heading}
              </h3>
              <div className="rounded-xl border-2 border-emerald-200 bg-emerald-50/40 p-3.5 text-sm">
                <p className="text-xs font-extrabold text-emerald-900">★ Câu 1 — Bài tập SGK (bắt buộc)</p>
                <MathRichText content={cq.text} className="mt-1 font-bold text-slate-900" />
                <div className="mt-1.5">
                  Bài làm của em:{' '}
                  <strong>
                    {cAns?.trim() ? <MathRichText inline content={cAns.trim()} /> : '(bỏ trống)'}
                  </strong>
                  {cInfo?.correct !== undefined && (cInfo.correct ? ' ✅ Chính xác' : ' ❌ Chưa đúng')}
                </div>
                {cq.hint && (
                  <div className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-950">
                    <MathRichText content={`💡 Gợi ý giúp em kiểm tra lại: ${cq.hint}`} />
                  </div>
                )}
              </div>

              {st.extensionQuestions.map((eq, ei) => {
                const eAns = sub.answers?.[eq.id];
                const eInfo = flowSummary?.perQuestion[eq.id];
                return (
                  <div key={eq.id} className="rounded-xl border border-dashed border-amber-300 bg-amber-50/40 p-3 text-sm">
                    <p className="text-xs font-extrabold text-amber-900">
                      + Câu mở rộng {ei + 1} (tự chọn)
                    </p>
                    <MathRichText content={eq.text} className="mt-1 font-semibold text-slate-900" />
                    <div className="mt-1">
                      Bài làm của em:{' '}
                      <strong>
                        {eAns?.trim() ? <MathRichText inline content={eAns.trim()} /> : '(em chưa làm — không bắt buộc)'}
                      </strong>
                      {eInfo?.correct !== undefined && eAns?.trim() && (eInfo.correct ? ' ✅ Chính xác' : ' ❌ Chưa đúng')}
                    </div>
                    {eq.hint && (
                      <div className="mt-2 rounded-lg border border-amber-200 bg-white p-2.5 text-xs text-amber-950">
                        <MathRichText content={`💡 Gợi ý: ${eq.hint}`} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      {key &&
        !isAllFlow &&
        qs.map((q, i) => {
          const ans = sub.answers?.[q.id];
          const ok = g?.perQuestion[q.id];
          return (
            <div key={q.id} className={`rounded-2xl border-2 bg-white p-4 ${ok ? 'border-emerald-300' : 'border-rose-300'}`}>
              <div className="flex items-start gap-2 font-bold text-slate-900">
                {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />}
                <MathRichText content={`Câu ${i + 1}: ${q.text}`} />
              </div>
              <div className="mt-1 text-sm">
                Em chọn:{' '}
                <strong>{ans !== undefined ? <MathRichText inline content={ans} /> : '(bỏ trống)'}</strong>{' '}
                <span className={ok ? 'font-bold text-emerald-700' : 'font-bold text-rose-700'}>
                  {ok ? '— Chính xác!' : '— Chưa đúng, em hãy suy nghĩ kiểm tra lại nhé.'}
                </span>
              </div>
              {!ok && q.hint && (
                <div className="mt-2 rounded-xl border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-950">
                  <MathRichText content={`💡 Gợi ý: ${q.hint}`} />
                </div>
              )}
            </div>
          );
        })}
    </div>
  );
};

export default StudentPortal;
