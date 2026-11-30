import React from 'react';
import { LogOut } from 'lucide-react';

export function TopNavbar({ studentPreset, onLogout }) {
  return (
    <header className="student-topbar">
      <div className="topbar-context"><span className="topbar-rule" /><span>Portal pembayaran</span><span className="context-divider">/</span><span className="context-muted">Akses mahasiswa</span></div>
      <div className="topbar-actions">
        <a href="https://akademika.cloudfree.my.id/">Kembali ke Akademika</a>
        <span className="student-mini-profile"><strong>{studentPreset?.studentName}</strong><small>{studentPreset?.studentId}</small></span>
        <button className="student-logout" type="button" onClick={onLogout} aria-label="Keluar dari MikaPay" title="Keluar"><LogOut size={16} /></button>
      </div>
    </header>
  );
}
