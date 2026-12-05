import React, { Suspense, lazy, useEffect, useState } from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { isFirebaseConfigured } from './online/firebase';

// Phần giao bài online tải riêng (chứa thư viện Firebase) để trang dạy trên lớp vẫn mở nhanh.
const TeacherPortal = lazy(() => import('./online/TeacherPortal'));
const StudentPortal = lazy(() => import('./online/StudentPortal'));
const LessonLibrary = lazy(() => import('./library/LessonLibrary'));

const STUDENT_SESSION_KEY = 'mathdiff5_student_session_v1';

const routeOf = (hash: string) =>
  hash.startsWith('#/giao-bai') ? 'teacher' : hash.startsWith('#/hoc-sinh') ? 'student' : hash.startsWith('#/bai-hoc') ? 'library' : 'class';

const readStudentSessionFlag = (): boolean => {
  try {
    return localStorage.getItem(STUDENT_SESSION_KEY) === '1';
  } catch {
    return false;
  }
};

const writeStudentSessionFlag = (isStudent: boolean): void => {
  try {
    if (isStudent) localStorage.setItem(STUDENT_SESSION_KEY, '1');
    else localStorage.removeItem(STUDENT_SESSION_KEY);
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage
  }
};

const Root: React.FC = () => {
  const [route, setRoute] = useState(() => routeOf(window.location.hash));
  const [isStudentSession, setIsStudentSession] = useState<boolean>(() =>
    isFirebaseConfigured() ? readStudentSessionFlag() : false,
  );

  useEffect(() => {
    const on = () => {
      setRoute(routeOf(window.location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  // Kiểm tra phiên đăng nhập Firebase: nếu đang đăng nhập tài khoản học sinh, khóa cứng chỉ cho dùng trang học sinh (#/hoc-sinh)
  useEffect(() => {
    if (!isFirebaseConfigured()) return;
    let active = true;
    let off = () => {};
    void import('./online/api').then(({ watchAuth, isGoogleUser }) => {
      if (!active) return;
      off = watchAuth((user) => {
        const studentLoggedIn = Boolean(user && !isGoogleUser(user));
        writeStudentSessionFlag(studentLoggedIn);
        setIsStudentSession(studentLoggedIn);
      });
    });
    return () => {
      active = false;
      off();
    };
  }, []);

  // Chặn học sinh truy cập mọi đường dẫn của giáo viên (#/, #/bai-hoc, #/giao-bai)
  useEffect(() => {
    if (isStudentSession && route !== 'student') {
      window.location.hash = '#/hoc-sinh';
    }
  }, [isStudentSession, route]);

  if (isStudentSession) {
    return (
      <Suspense fallback={<div className="p-10 text-center text-sm font-semibold text-slate-500">Đang tải…</div>}>
        <StudentPortal />
      </Suspense>
    );
  }

  if (route === 'class') return <App />;
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm font-semibold text-slate-500">Đang tải…</div>}>
      {route === 'teacher' ? <TeacherPortal /> : route === 'library' ? <LessonLibrary /> : <StudentPortal />}
    </Suspense>
  );
};

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <Root />
  </React.StrictMode>,
);
