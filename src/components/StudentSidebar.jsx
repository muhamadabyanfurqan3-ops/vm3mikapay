import React from 'react';
import { ArrowLeft, CreditCard, Clock3, GraduationCap } from 'lucide-react';

export function StudentSidebar({ currentTab, setCurrentTab, isCollapsed, studentName, studentId }) {
  const items = [
    { id: 'payment', label: 'Tagihan UKT', icon: CreditCard },
    { id: 'history', label: 'Riwayat', icon: Clock3 },
  ];

  return (
    <aside className={`student-sidebar ${isCollapsed ? 'collapsed' : ''}`}>
      <a className="brand-lockup" href="https://akademika.cloudfree.my.id/" aria-label="Kembali ke Akademika">
        <span className="brand-mark"><GraduationCap size={20} /></span>
        <span className="brand-name">MIKAPAY<small>PEMBAYARAN AKADEMIK</small></span>
      </a>
      <a className="student-back-link" href="https://akademika.cloudfree.my.id/"><ArrowLeft size={16} /><span>Kembali ke Akademika</span></a>
      <nav className="student-nav" aria-label="Menu mahasiswa">
        {items.map(({ id, label, icon: Icon }) => <button key={id} type="button" onClick={() => setCurrentTab(id)} className={currentTab === id ? 'active' : ''} aria-current={currentTab === id ? 'page' : undefined}><Icon size={17} /><span>{label}</span></button>)}
      </nav>
      <div className="sidebar-identity"><span className="identity-monogram">{studentName?.charAt(0) || 'M'}</span><span className="identity-text"><strong>{studentName}</strong><small>{studentId}</small></span></div>
    </aside>
  );
}
