import React, { useState } from 'react';
import { StoreProvider, useStore } from './data/store';
import { STUDENT_PRESETS } from './data/mockData';

// Layout components
import { TopNavbar } from './components/TopNavbar';
import { StudentSidebar } from './components/StudentSidebar';
import { AdminSidebar } from './components/AdminSidebar';
import { ToastContainer } from './components/ToastContainer';

// Student pages
import { StudentPaymentPage } from './pages/student/StudentPaymentPage';
import { StudentHistoryPage } from './pages/student/StudentHistoryPage';

// Admin pages
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminTransactionsPage } from './pages/admin/AdminTransactionsPage';
import { AdminApiLogsPage } from './pages/admin/AdminApiLogsPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';

function AppInner() {
  const { resetAllData } = useStore();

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

  return (
    <div className="flex min-h-screen bg-[#f8fafc] font-sans">
      {/* Sidebar — conditional on role */}
      {role === 'student' ? (
        <StudentSidebar
          currentTab={studentTab}
          setCurrentTab={setStudentTab}
          isCollapsed={sidebarCollapsed}
          setIsCollapsed={setSidebarCollapsed}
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
        />

        {/* Page content */}
        <main className="flex-1 p-6 md:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {/* ─── STUDENT VIEWS ─── */}
            {role === 'student' && studentTab === 'payment' && (
              <StudentPaymentPage preset={studentPreset} />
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
        <footer className="px-6 py-3 border-t border-slate-100 bg-white flex items-center justify-between text-[11px] text-slate-400">
          <span className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-mono">VM3 — Payment Gateway Simulator • 10.0.2.18</span>
          </span>
          <span className="font-mono">Proxmox VE 8.2 • pve-campus-srv01 • vmbr0 (10.0.2.0/24)</span>
        </footer>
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
