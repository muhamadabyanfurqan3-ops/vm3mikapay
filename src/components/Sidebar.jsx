import React from 'react';
import { 
  LayoutGrid, 
  CreditCard, 
  PlayCircle, 
  Terminal, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  ShieldCheck,
  Server,
  Layers
} from 'lucide-react';

export function Sidebar({ currentTab, setCurrentTab, isCollapsed, setIsCollapsed }) {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: LayoutGrid,
    },
    {
      id: 'transactions',
      label: 'Transaksi',
      icon: CreditCard,
    },
    {
      id: 'simulation',
      label: 'Simulasi Pembayaran',
      icon: PlayCircle,
      badge: 'Demo'
    },
    {
      id: 'logs',
      label: 'Log API',
      icon: Terminal,
    }
  ];

  return (
    <aside 
      className={`bg-white border-r border-slate-200/80 transition-all duration-300 flex flex-col justify-between select-none z-30 shrink-0 ${
        isCollapsed ? 'w-20' : 'w-64'
      } min-h-screen sticky top-0`}
    >
      {/* Top Header */}
      <div>
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-100">
          {!isCollapsed ? (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <CreditCard className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="leading-tight">
                <h1 className="font-semibold text-slate-900 text-sm tracking-tight">PAYMENT GATEWAY</h1>
                <p className="text-[11px] text-slate-500 font-mono">VM3 • 10.0.2.18</p>
              </div>
            </div>
          ) : (
            <div className="mx-auto">
              <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs">
                <CreditCard className="w-5 h-5 text-emerald-400" />
              </div>
            </div>
          )}

          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-7 h-7 rounded-lg border border-slate-200 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
            title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          >
            {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation List */}
        <nav className="p-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-slate-900 text-white shadow-xs font-semibold' 
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                } ${isCollapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                {!isCollapsed && (
                  <span className="flex-1 text-left truncate">{item.label}</span>
                )}
                {!isCollapsed && item.badge && (
                  <span className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded tracking-wider ${
                    isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-emerald-100 text-emerald-700'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Settings & IaaS Node Status */}
      <div className="p-3 border-t border-slate-100 space-y-2">
        <button
          onClick={() => setCurrentTab('settings')}
          title={isCollapsed ? "Pengaturan" : undefined}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
            currentTab === 'settings'
              ? 'bg-slate-900 text-white shadow-xs font-semibold'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
          } ${isCollapsed ? 'justify-center px-2' : ''}`}
        >
          <Settings className={`w-4 h-4 shrink-0 ${currentTab === 'settings' ? 'text-emerald-400' : 'text-slate-500'}`} />
          {!isCollapsed && <span className="flex-1 text-left">Pengaturan</span>}
        </button>

        {/* Proxmox Node Pill */}
        {!isCollapsed && (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-500 font-medium flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-slate-400" /> Proxmox IaaS
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
            <div className="text-[11px] text-slate-600 font-mono flex items-center justify-between">
              <span>Node VM3</span>
              <span className="text-slate-800 font-medium">10.0.2.18</span>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
