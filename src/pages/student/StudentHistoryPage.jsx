import React, { useEffect, useState } from 'react';
import { ArrowLeft, FileText, RefreshCw } from 'lucide-react';
import { akademikaApi, unwrapCollection } from '../../data/akademikaApi';

const money = (amount) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(amount) || 0);
const pick = (item, ...keys) => keys.map((key) => item?.[key]).find((value) => value !== undefined && value !== null && value !== '');

export function StudentHistoryPage({ profile }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    akademikaApi.invoices().then((data) => setInvoices(unwrapCollection(data))).catch((err) => setError(err.message || 'Riwayat tidak dapat dimuat.')).finally(() => setLoading(false));
  }, []);

  return (
    <div className="student-page history-page">
      <header className="student-intro dashboard-greeting"><div><h1>Riwayat pembayaran</h1><p className="intro-copy">Invoice dan status pembayaran dari Akademika · {profile?.studentId || profile?.nim}</p></div><a href="/" className="invoice-refresh"><ArrowLeft size={15} /> Kembali ke tagihan</a></header>
      {loading && <div className="api-state"><RefreshCw size={17} className="spin" /> Memuat riwayat…</div>}
      {error && <div className="api-error" role="alert">{error}</div>}
      {!loading && !error && invoices.length === 0 && <div className="api-state empty"><FileText size={24} /><strong>Belum ada riwayat invoice</strong></div>}
      {!loading && !error && invoices.map((invoice) => {
        const status = String(pick(invoice, 'status', 'payment_status') || 'unpaid').toLowerCase();
        const amount = ['paid', 'settled', 'fully_paid'].includes(status)
          ? pick(invoice, 'paid_amount', 'total_amount', 'amount', 'total')
          : pick(invoice, 'amount_due', 'remaining_amount', 'total_amount', 'amount', 'total');
        return <article className="history-invoice" key={pick(invoice, 'id', 'invoice_id')}><div><strong>{pick(invoice, 'invoice_number', 'number', 'code') || `Invoice ${pick(invoice, 'id', 'invoice_id')}`}</strong><span>{pick(invoice, 'description', 'title', 'period') || 'Tagihan akademik'}</span><small>{pick(invoice, 'created_at', 'issued_at', 'date') || ''}</small></div><strong>{money(amount)}</strong><span className="invoice-status">{status.replaceAll('_', ' ')}</span></article>;
      })}
    </div>
  );
}
