import React, { useEffect, useState } from 'react';
import { StoreProvider, useStore } from './data/store';
import { STUDENT_PRESETS } from './data/mockData';
import { getStudentSession, logoutStudent } from './data/authClient';

// Layout components
import { TopNavbar } from './components/TopNavbar';
import { StudentSidebar } from './components/StudentSidebar';
import { AdminSidebar } from './components/AdminSidebar';
import { ToastContainer } from './components/ToastContainer';

// Student pages
import { StudentPaymentPage } from './pages/student/StudentPaymentPage';
import { StudentHistoryPage } from './pages/student/StudentHistoryPage';
import { StudentLoginPage } from './pages/student/StudentLoginPage';

// Admin pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage';
import { AdminApiLogsPage } from './pages/admin/AdminApiLogsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

function normalizeStudent(student) {
  return {
    ...student,
    studentId: student.studentId,
    studentName: student.studentName,
    studyProgram: student.studyProgram || 'Program studi belum tersedia',
    billCode: student.billCode || 'Tagihan belum tersedia',
    amount: student.amount || 0,
    description: student.description || 'Tagihan UKT',
  };
}

function AppInner() {
  const { resetAllData } = useStore();
  const [session, setSession] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    getStudentSession()
      .then((result) => {
        if (result.role === 'admin' && result.admin?.name) {
          setRole('admin');
          setSession({ role: 'admin', adminName: result.admin.name });
          return;
        }
        const student = result.student;
        if (student?.studentId && student?.studentName) {
          const profile = normalizeStudent(student);
          setStudentPreset(profile);
          setSession(profile);
        }
      })
      .catch(() => setSession(null))
      .finally(() => setCheckingSession(false));
  }, []);

  // Role state: 'student' | 'admin'
  const [role, setRole] = useState('student');
  const [studentPreset, setStudentPreset] = useState(STUDENT_PRESETS[0]);


  // Tab states per role
  const [studentTab, setStudentTab] = useState('payment');
  const [adminTab, setAdminTab] = useState('dashboard');

  // Sidebar collapse
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Search (passed to admin transactions)
  const [searchQuery, setSearchQuery] = useState('');

  // When role changes, navigate to default tab for that role
  const handleSetRole = (newRole) => {
    setRole(newRole);
    if (newRole === 'student') setStudentTab('payment');
    if (newRole === 'admin') setAdminTab('dashboard');
    setSearchQuery('');
  };

  const handleSetStudentPreset = (preset) => {
    setStudentPreset(preset);
    setStudentTab('payment');
  };

  // Admin tab navigation helpers
  const goToAdminTransactions = () => setAdminTab('transactions');

  const handleLogin = (student) => {
    if (student.role === 'admin' && student.admin?.name) {
      setRole('admin');
      setSession({ role: 'admin', adminName: student.admin.name });
      return;
    }
    const profile = normalizeStudent(student);
    setRole('student');
    setStudentPreset(profile);
    setSession(profile);
  };
  const handleLogout = async () => {
    try { await logoutStudent(); } catch { /* Session cookie may already be expired. */ }
    setSession(null);
    setRole('student');
    setStudentTab('payment');
  };

  if (checkingSession) {
    return <div className="auth-loading" role="status">Memeriksa sesi akun…</div>;
  }
  if (!session) {
    return <StudentLoginPage onLogin={handleLogin} />;
  }

  return (
    <div className={`flex min-h-screen bg-[#f8fafc] ${role === 'student' ? 'student-shell' : ''}`}>
      {/* Sidebar — conditional on role */}
      {role === 'student' ? (
        <StudentSidebar
          currentTab={studentTab}
          setCurrentTab={setStudentTab}
          isCollapsed={sidebarCollapsed}
          studentName={studentPreset.studentName}
          studentId={studentPreset.studentId}
        />
      ) : (
        <AdminSidebar
          currentTab={adminTab}
          setCurrentTab={setAdminTab}
          isCollapsed={sidebarCollapsed}
          setIsCollapsed={setSidebarCollapsed}
        />
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Unified top navbar with role toggle */}
        <TopNavbar
          role={role}
          setRole={handleSetRole}
          studentPreset={studentPreset}
          setStudentPreset={handleSetStudentPreset}
          searchQuery={searchQuery}
          setSearchQuery={(q) => {
            setSearchQuery(q);
            // Auto-jump to transactions when searching in admin mode
            if (q && role === 'admin') setAdminTab('transactions');
          }}
          onReset={resetAllData}
          onLogout={handleLogout}
        />

        {/* Page content */}
        <main className={`flex-1 overflow-auto ${role === 'student' ? 'student-main' : 'p-6 md:p-8'}`}>
          <div className="max-w-7xl mx-auto">
            {/* ─── STUDENT VIEWS ─── */}
            {role === 'student' && studentTab === 'payment' && (
              <StudentPaymentPage preset={studentPreset} onOpenHistory={() => setStudentTab('history')} />
            )}
            {role === 'student' && studentTab === 'history' && (
              <StudentHistoryPage preset={studentPreset} />
            )}

            {/* ─── ADMIN VIEWS ─── */}
            {role === 'admin' && adminTab === 'dashboard' && (
              <AdminDashboardPage onGoToTransactions={goToAdminTransactions} />
            )}
            {role === 'admin' && adminTab === 'transactions' && (
              <AdminTransactionsPage searchQuery={searchQuery} />
            )}
            {role === 'admin' && adminTab === 'logs' && (
              <AdminApiLogsPage />
            )}
            {role === 'admin' && adminTab === 'settings' && (
              <AdminSettingsPage />
            )}
          </div>
        </main>

        {/* VM3 footer badge */}
        {role === 'admin' && <footer className="px-6 py-3 border-t border-slate-100 bg-white flex items-center justify-between text-[11px] text-slate-500">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">VM3 — Payment Gateway Simulator • 10.0.2.18</span>
          </span>
          <span className="font-mono">Proxmox VE 8.2 • pve-campus-srv01 • vmbr0 (10.0.2.0/24)</span>
        </footer>}
      </div>

      {/* Global toast notifications */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppInner />
    </StoreProvider>
  );
}
