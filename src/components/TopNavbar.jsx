import React from 'react';
import { LogOut, Search, RefreshCw } from 'lucide-react';
import { RoleToggle } from './RoleToggle';

export function TopNavbar({ role, setRole, studentPreset, setStudentPreset, searchQuery, setSearchQuery, onReset, onLogout }) {
  if (role === 'student') {
    return (
      <header className="student-topbar">
        <div className="topbar-context"><span className="topbar-rule" /><span>Portal pembayaran</span><span className="context-divider">/</span><span className="context-muted">Akses mahasiswa</span></div>
        <div className="topbar-actions">
          <a href="https://akademika.cloudfree.my.id/">Kembali ke Akademika</a>
          <span className="student-mini-profile"><strong>{studentPreset.studentName}</strong><small>{studentPreset.studentId}</small></span>
          <button className="student-logout" type="button" onClick={onLogout} aria-label="Keluar dari MikaPay" title="Keluar"><LogOut size={16} /></button>
        </div>
      </header>
    );
  }

  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-20 shrink-0">
      {/* Left: Search */}
      <div className="flex items-center gap-3 w-full max-w-md">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari transaksi, NIM, ID pembayaran..."
            className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 transition-all outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
          />
        </div>
      </div>

      {/* Right: Tools */}
      <div className="flex items-center gap-3">
        {/* VM status badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="font-mono text-slate-500">VM3 Online — 10.0.2.18</span>
        </div>

        {/* Reset */}
        {onReset && (
          <button
            onClick={onReset}
            title="Reset data simulasi"
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors border border-transparent hover:border-slate-200 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        )}


        {/* Role Toggle */}
        <RoleToggle
          role={role}
          setRole={setRole}
          studentPreset={studentPreset}
          setStudentPreset={setStudentPreset}
        />
      </div>
    </header>
  );
}
