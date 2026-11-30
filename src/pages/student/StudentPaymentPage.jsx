import React, { useCallback, useEffect, useState } from 'react';
import { ArrowRight, CreditCard, FileText, RefreshCw } from 'lucide-react';
import { akademikaApi, unwrapCollection } from '../../data/akademikaApi';

const cash = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0);
const field = (invoice, ...keys) => keys.map((key) => invoice?.[key]).find((value) => value !== undefined && value !== null && value !== '');
const statusOf = (invoice) => String(field(invoice, 'status', 'payment_status', 'invoice_status') || 'unpaid').toLowerCase();
const labelStatus = (status) => ({ unpaid: 'Belum dibayar', unpaid_partial: 'Belum lunas', pending: 'Menunggu konfirmasi', pending_verification: 'Menunggu verifikasi', paid: 'Lunas', settled: 'Lunas', cancelled: 'Dibatalkan', canceled: 'Dibatalkan', draft: 'Draft' }[status] || status.replaceAll('_', ' '));
const amountOf = (invoice) => field(invoice, 'amount_due', 'remaining_amount', 'balance_due', 'outstanding_amount', 'total_due', 'total_amount', 'amount', 'total') || 0;

export function StudentPaymentPage({ profile, onOpenHistory }) {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadInvoices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      setInvoices(unwrapCollection(await akademikaApi.invoices()));
    } catch (err) {
      setError(err.message || 'Tagihan tidak dapat dimuat dari Akademika.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadInvoices(); }, [loadInvoices]);

  const openInvoices = invoices.filter((invoice) => ['unpaid', 'unpaid_partial', 'partially_paid', 'partial', 'overdue', 'pending', 'pending_verification', 'processing'].includes(statusOf(invoice)));
  const totalDue = openInvoices.reduce((sum, invoice) => sum + Number(amountOf(invoice) || 0), 0);
  const overdue = openInvoices.some((invoice) => {
    const dueDate = field(invoice, 'due_date', 'due_at');
    return dueDate && !Number.isNaN(Date.parse(dueDate)) && new Date(dueDate) < new Date();
  });

  return (
    <div className="student-page">
      <header className="student-intro dashboard-greeting">
        <div><h1>Tagihan &amp; Pembayaran</h1><p className="intro-copy">{profile?.studentId || profile?.nim} · {profile?.studyProgram || profile?.program_studi || 'Tagihan dari Akademika'}</p></div>
        <button className="invoice-refresh" type="button" onClick={loadInvoices} disabled={loading}><RefreshCw size={15} className={loading ? 'spin' : ''} /> Segarkan</button>
      </header>

      <section className="payment-summary" aria-label="Ringkasan tagihan">
        <article><span>TOTAL BELUM DIBAYAR</span><strong className="summary-unpaid">{cash(totalDue)}</strong><small>Sisa kewajiban seluruh tagihan aktif</small></article>
        <article><span>TAGIHAN JATUH TEMPO</span><strong>{overdue ? 'Perlu diperiksa' : 'Tidak Ada'}</strong><small>Periksa tanggal pada rincian invoice</small></article>
        <article><span>TOTAL PEMBAYARAN LUNAS</span><strong>{cash(invoices.filter((invoice) => ['paid', 'settled'].includes(statusOf(invoice))).reduce((sum, invoice) => sum + Number(field(invoice, 'total_amount', 'amount', 'total') || 0), 0))}</strong><small>Akumulasi invoice berstatus lunas</small></article>
        <article><span>JUMLAH INVOICE</span><strong>{invoices.length} Terdaftar</strong><small>Tagihan pada akun Akademika</small></article>
      </section>

      <div className="invoice-list-heading"><div><h2>Daftar tagihan</h2><p>Data dan nominal dimuat dari akun Akademika Anda.</p></div><button type="button" onClick={onOpenHistory}>Riwayat pembayaran <ArrowRight size={15} /></button></div>
      {error && <div className="api-error" role="alert"><strong>Tagihan belum dapat dimuat.</strong><span>{error}</span><button type="button" onClick={loadInvoices}>Coba lagi</button></div>}
      {loading && <div className="api-state" role="status"><RefreshCw size={17} className="spin" /> Memuat tagihan dari Akademika…</div>}
      {!loading && !error && invoices.length === 0 && <div className="api-state empty"><FileText size={24} /><strong>Belum ada invoice</strong><span>Tagihan akademik yang aktif akan tampil di sini.</span></div>}

      {!loading && !error && invoices.map((invoice) => {
        const id = field(invoice, 'id', 'invoice_id');
        const status = statusOf(invoice);
        const items = invoice.items || invoice.invoice_items || [];
        const payable = ['unpaid', 'unpaid_partial', 'partially_paid', 'partial', 'overdue'].includes(status) && id !== undefined && id !== null;
        return (
          <article className="invoice-card" key={id}>
            <div className="invoice-card-head"><div><strong className="invoice-number">{field(invoice, 'invoice_number', 'number', 'code') || `Invoice ${id}`}</strong><p>{field(invoice, 'issued_at', 'created_at', 'date') || ''}{field(invoice, 'period', 'description', 'title') ? ` · ${field(invoice, 'period', 'description', 'title')}` : ''}</p></div><span className={`invoice-status status-${status}`}>{labelStatus(status)}</span></div>
            {items.length > 0 && <div className="invoice-items"><span>RINCIAN KOMPONEN TAGIHAN ({items.length} ITEM)</span>{items.map((item, index) => <div key={item.id || index}><span>{field(item, 'name', 'description', 'title') || 'Komponen tagihan'}</span><strong>{cash(field(item, 'amount', 'total'))}</strong></div>)}</div>}
          <div className="invoice-card-foot"><span>{payable ? `Jatuh tempo: ${field(invoice, 'due_date', 'due_at') || 'lihat detail invoice'}` : `Status: ${labelStatus(status)}`}</span><strong>{cash(amountOf(invoice))}</strong>{payable && <a href={`/?page=checkout&invoice_id=${encodeURIComponent(id)}`} className="invoice-pay-link"><CreditCard size={15} /> Bayar Sekarang</a>}</div>
          </article>
        );
      })}
    </div>
  );
}
