import React, { useState } from 'react';
import { CreditCard, LayoutGrid, Clock, ChevronLeft, ChevronRight, Server, Home } from 'lucide-react';

export function StudentSidebar({ currentTab, setCurrentTab, isCollapsed, setIsCollapsed, studentName, studentId }) {
  const navItems = [
    { id: 'payment', label: 'Pembayaran', icon: CreditCard },
    { id: 'history', label: 'Riwayat Pembayaran', icon: Clock },
  ];

  return (
    <aside className={`bg-white border-r border-slate-200/80 flex flex-col justify-between select-none z-30 shrink-0 transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'} min-h-screen sticky top-0`}>
      <div>
        {/* Header */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
          {!isCollapsed ? (
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                <CreditCard className="w-4.5 h-4.5 text-emerald-400" />
              </div>
              <div className="leading-tight min-w-0">
                <h1 className="font-semibold text-slate-900 text-sm tracking-tight truncate">PAYMENT GATEWAY</h1>
                <p className="text-[11px] text-slate-500 font-mono">VM3 • 10.0.2.18</p>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-emerald-400" />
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

        {/* Nav */}
        <nav className="p-3 space-y-1">
          {/* Back to Dashboard (VM1) button */}
          <button
            onClick={() => {}}
            title={isCollapsed ? 'Kembali ke Dashboard' : undefined}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-all cursor-pointer mb-2 border border-slate-200 border-dashed ${isCollapsed ? 'justify-center px-2' : ''}`}
          >
            <Home className="w-4 h-4 shrink-0 text-slate-400" />
            {!isCollapsed && <span className="truncate text-xs">Kembali ke Dashboard</span>}
          </button>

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

      {/* Bottom: Student info */}
      {!isCollapsed ? (
        <div className="p-3 border-t border-slate-100">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/70">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Logged in via VM1
            </div>
            <div className="text-xs font-semibold text-slate-900 truncate">{studentName}</div>
            <div className="text-[11px] text-slate-500 font-mono">{studentId}</div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] text-emerald-600 font-medium">Terhubung ke VM3</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-3 border-t border-slate-100">
          <div className="w-9 h-9 bg-slate-900 text-white rounded-full flex items-center justify-center text-xs font-bold mx-auto">
            {studentName.charAt(0)}
          </div>
        </div>
      )}
    </aside>
  );
}
