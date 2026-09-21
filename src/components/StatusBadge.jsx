import React from 'react';

export function StatusBadge({ status, size = 'md', className = '' }) {
  const norm = String(status || '').toUpperCase();

  let cfg = { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-200', dot: 'bg-slate-400', pulse: false, label: status };

  switch (norm) {
    case 'SUCCESS':
    case 'LUNAS':
      cfg = { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200/60', dot: 'bg-emerald-500', pulse: false, label: norm === 'LUNAS' ? 'Lunas' : 'Sukses' };
      break;
    case 'ACTIVE':
    case 'ONLINE':
      cfg = { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200/60', dot: 'bg-emerald-500', pulse: true, label: norm === 'ACTIVE' ? 'Active' : 'Online' };
      break;
    case 'PENDING':
      cfg = { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200/60', dot: 'bg-amber-400', pulse: false, label: 'Pending' };
      break;
    case 'PENDING_VERIFICATION':
      cfg = { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200/60', dot: 'bg-orange-400', pulse: true, label: 'Pending Verifikasi' };
      break;
    case 'FAILED':
    case 'EXPIRED':
      cfg = { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200/60', dot: 'bg-rose-500', pulse: false, label: norm === 'EXPIRED' ? 'Expired' : 'Gagal' };
      break;
    default:
      break;
  }

  const sz = size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${cfg.bg} ${cfg.text} ${cfg.border} ${sz} ${className}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} ${cfg.pulse ? 'animate-pulse' : ''}`} />
      {cfg.label}
    </span>
  );
}
