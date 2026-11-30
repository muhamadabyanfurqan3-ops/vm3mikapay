import React from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../data/store';
import { ArrowUpRight, ReceiptText } from 'lucide-react';

const money = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0);

export function StudentHistoryPage({ preset }) {
  const { transactions } = useStore();
  const rows = transactions.filter((trx) => trx.studentId === preset.studentId);
  const paid = rows.filter((trx) => trx.status === 'SUCCESS').length;

  return (
    <div className="student-page history-page">
      <header className="student-intro">
        <div><p className="eyebrow">MIKAPAY <span>/</span> ARSIP PEMBAYARAN</p><h1>Riwayat<br /><em>tagihan Anda.</em></h1><p className="intro-copy">Catatan transaksi yang tercatat untuk {preset.studentName}.</p></div>
        <div className="history-count"><strong>{rows.length.toString().padStart(2, '0')}</strong><span>TRANSAKSI</span><small>{paid} lunas</small></div>
      </header>

      <section className="history-sheet" aria-labelledby="history-title">
        <div className="history-heading"><div><p className="eyebrow">NIM <span className="mono">{preset.studentId}</span></p><h2 id="history-title">Semua transaksi</h2></div><a className="back-link" href="https://akademika.cloudfree.my.id/">Portal Akademika <ArrowUpRight size={14} /></a></div>
        {rows.length === 0 ? (
          <div className="history-empty"><ReceiptText size={28} /><h3>Belum ada transaksi</h3><p>Tagihan yang Anda buat akan muncul di halaman ini.</p></div>
        ) : (
          <div className="history-table-wrap"><table className="history-table"><thead><tr><th>Referensi / Tanggal</th><th>Tagihan</th><th>Metode</th><th>Status</th><th className="amount-col">Jumlah</th></tr></thead><tbody>{rows.map((trx) => <tr key={trx.id}><td><strong className="mono">{trx.id}</strong><small>{trx.createdAt}</small></td><td><strong>{trx.description}</strong><small className="mono">{trx.billCode}</small></td><td>{trx.paymentMethod || 'Belum dipilih'}</td><td><StatusBadge status={trx.status === 'SUCCESS' ? 'LUNAS' : trx.status} size="sm" /></td><td className="amount-col mono">{money(trx.amount)}</td></tr>)}</tbody></table></div>
        )}
      </section>
      <footer className="student-footnote"><span>Data ini menampilkan transaksi yang tersedia di MIKAPAY.</span><span>Untuk koreksi data, hubungi bagian keuangan.</span></footer>
    </div>
  );
}
