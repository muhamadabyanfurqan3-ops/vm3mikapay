import React, { useCallback, useEffect, useState } from 'react';
import { akademikaApi, unwrapResource } from './data/akademikaApi';
import { StudentSidebar } from './components/StudentSidebar';
import { TopNavbar } from './components/TopNavbar';
import { StudentPaymentPage } from './pages/student/StudentPaymentPage';
import { StudentHistoryPage } from './pages/student/StudentHistoryPage';
import { CheckoutPage } from './pages/CheckoutPage';

const PREVIEW_STUDENT = {
  studentId: 'DEMO-2026001',
  studentName: 'Mahasiswa Demo',
  studyProgram: 'Informatika (Demo)',
};

function rolesOf(user) {
  const roles = user?.roles?.data || user?.roles || user?.role || [];
  return (Array.isArray(roles) ? roles : [roles]).map((role) => typeof role === 'string' ? role : role?.name).filter(Boolean).map((role) => role.toLowerCase());
}

function pageFromLocation() {
  const params = new URLSearchParams(window.location.search);
  if (window.location.pathname === '/checkout' || params.get('page') === 'checkout' || params.get('checkout') === '1') return 'checkout';
  if (window.location.pathname === '/history' || params.get('page') === 'history') return 'history';
  return 'invoices';
}

function AppInner() {
  const [profile, setProfile] = useState(null);
  const [checking, setChecking] = useState(true);
  const [page, setPage] = useState(pageFromLocation);

  const loadStudent = useCallback(async () => {
    const user = unwrapResource(await akademikaApi.me());
    if (!rolesOf(user).includes('student')) throw new Error('Akun ini tidak memiliki akses mahasiswa ke MikaPay.');
    const result = unwrapResource(await akademikaApi.profile());
    setProfile({ ...user, ...result, studentId: result?.nim || result?.studentId, studentName: result?.name || result?.studentName || user?.name, studyProgram: result?.study_program || result?.studyProgram || result?.program_studi });
  }, []);

  useEffect(() => {
    loadStudent().catch(() => setProfile(null)).finally(() => setChecking(false));
  }, [loadStudent]);

  const logout = async () => {
    try { await akademikaApi.logout(); } finally { setProfile(null); setPage('invoices'); window.history.replaceState({}, '', '/'); }
  };

  const navigate = (next) => {
    setPage(next);
    if (next === 'history') window.history.pushState({}, '', '/?page=history');
    else if (next === 'invoices') window.history.pushState({}, '', '/');
    else if (next === 'checkout') {
      const params = new URLSearchParams(window.location.search);
      params.set('page', 'checkout');
      window.history.pushState({}, '', `/?${params}`);
    }
  };

  useEffect(() => {
    const handlePop = () => setPage(pageFromLocation());
    window.addEventListener('popstate', handlePop);
    return () => window.removeEventListener('popstate', handlePop);
  }, []);

  if (checking) return <div className="auth-loading" role="status">Memeriksa akun Akademika…</div>;
  const activeProfile = profile || PREVIEW_STUDENT;

  return (
    <div className="flex min-h-screen bg-[#f8fafc] student-shell">
      <StudentSidebar currentTab={page === 'history' ? 'history' : 'payment'} setCurrentTab={(tab) => navigate(tab === 'history' ? 'history' : 'invoices')} isCollapsed={false} studentName={activeProfile.studentName} studentId={activeProfile.studentId} />
      <div className="flex-1 flex flex-col min-w-0">
        <TopNavbar studentPreset={{ studentName: activeProfile.studentName, studentId: activeProfile.studentId }} onLogout={logout} />
        <main className="flex-1 overflow-auto student-main"><div className="max-w-7xl mx-auto">
          {page === 'checkout' ? <CheckoutPage profile={activeProfile} /> : page === 'history' ? <StudentHistoryPage profile={activeProfile} /> : <StudentPaymentPage profile={activeProfile} onOpenHistory={() => navigate('history')} />}
        </div></main>
      </div>
    </div>
  );
}

export default function App() {
  return <AppInner />;
}
