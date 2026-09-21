import React from 'react';
import { Search, Bell, Activity, Wifi, ShieldCheck, RefreshCw } from 'lucide-react';

export function Navbar({ searchQuery, setSearchQuery, onResetData }) {
  return (
    <header className="h-16 bg-white border-b border-slate-200/80 px-6 flex items-center justify-between sticky top-0 z-20">
      {/* Search Input Bar */}
      <div className="flex items-center gap-3 w-full max-w-md">
        <div className="relative w-full">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari transaksi, NIM mahasiswa, ID pembayaran..."
            className="w-full pl-9 pr-4 py-1.5 text-sm bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 transition-all outline-none focus:ring-2 focus:ring-slate-900/10 focus:border-slate-400"
          />
        </div>
      </div>

      {/* Right Tools & Profile Info */}
      <div className="flex items-center gap-4">
        {/* Network & IaaS connection badge */}
        <div className="hidden lg:flex items-center gap-2 px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span className="font-medium text-slate-700">Link to VM1:</span>
          <span className="font-mono text-slate-500">10.0.2.16 (vmbr0)</span>
        </div>

        {/* Refresh simulation button */}
        <button
          onClick={onResetData}
          title="Reset ke data awal simulasi"
          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors border border-transparent hover:border-slate-200"
        >
          <RefreshCw className="w-4 h-4" />
        </button>

        {/* Notifications */}
        <div className="relative">
          <button 
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors relative"
            title="Notifikasi API & Transaksi"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full"></span>
          </button>
        </div>

        {/* User / Node Admin Profile (matches MD Mahasiswa Deve... style in screenshot) */}
        <div className="flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-medium text-xs flex items-center justify-center tracking-wider">
            PG
          </div>
          <div className="hidden md:block text-left">
            <div className="text-xs font-semibold text-slate-900 leading-tight">Payment Ops</div>
            <div className="text-[11px] text-slate-500 leading-none">VM3 Admin (10.0.2.18)</div>
          </div>
        </div>
      </div>
    </header>
  );
}
