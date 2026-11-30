import React from 'react';
import { LayoutGrid, CreditCard, Terminal, Settings, ChevronLeft, ChevronRight, ShieldCheck, Home } from 'lucide-react';

export function AdminSidebar({ currentTab, setCurrentTab, isCollapsed, setIsCollapsed }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
    { id: 'transactions', label: 'Semua Transaksi', icon: CreditCard },
    { id: 'logs', label: 'Log API', icon: Terminal },
    { id: 'settings', label: 'Pengaturan', icon: Settings },
  ];

  return (
    <aside className={`bg-white border-r border-slate-200/80 flex flex-col justify-between select-none z-30 shrink-0 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'} min-h-screen sticky top-0`}>
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
          {!isCollapsed ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="leading-tight min-w-0">
                <h1 className="font-semibold text-slate-900 text-sm tracking-tight">ADMIN PANEL</h1>
                <p className="text-[11px] text-slate-500 font-mono">VM3 • 10.0.2.18</p>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-6 h-6 rounded-md border border-slate-200 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-50 transition-colors shrink-0"
          >
            {isCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
          </button>
        </div>

        <nav className="p-3 space-y-1">
          {/* Return to the academic portal */}
          <a
            href="https://akademika.cloudfree.my.id/"
            title={isCollapsed ? 'Kembali ke Akademika' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer mb-2 border border-slate-200 border-dashed ${isCollapsed ? 'justify-center px-2' : ''}`}
          >
            <Home className="w-4 h-4 shrink-0 text-slate-400" />
            {!isCollapsed && <span className="truncate text-xs">Kembali ke Akademika</span>}
          </a>

          <div className="h-px bg-slate-100 mb-1" />

          {navItems.map(({ id, label, icon: Icon }) => {
            const active = currentTab === id;
            return (
              <button
                key={id}
                onClick={() => setCurrentTab(id)}
                title={isCollapsed ? label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  active ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                } ${isCollapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-400' : 'text-slate-500'}`} />
                {!isCollapsed && <span className="truncate">{label}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {!isCollapsed ? (
        <div className="p-3 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70 text-xs space-y-1.5">
            <div className="font-semibold text-slate-500 text-[10px] uppercase tracking-wider">Proxmox IaaS Node</div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-mono">pve-campus-srv01</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="font-mono text-slate-700 font-semibold">10.0.2.18 (VM3)</div>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-slate-100">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse mx-auto" />
        </div>
      )}
    </aside>
  );
}
