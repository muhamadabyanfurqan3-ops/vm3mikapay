import React, { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Clock3, CreditCard, Info, QrCode, RefreshCw, WalletCards } from 'lucide-react';
import { akademikaApi, PAYMENT_METHODS, unwrapCollection, unwrapResource } from '../data/akademikaApi';

const BANKS = [
  { id: 'bni', label: 'Virtual Account BNI', apiValue: PAYMENT_METHODS.bni, icon: WalletCards },
  { id: 'mandiri', label: 'Virtual Account Mandiri', apiValue: PAYMENT_METHODS.mandiri, icon: WalletCards },
  { id: 'bca', label: 'Virtual Account BCA', apiValue: PAYMENT_METHODS.bca, icon: WalletCards },
  { id: 'qris', label: 'QRIS', apiValue: PAYMENT_METHODS.qris, icon: QrCode },
];
const cash = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(Number(value) || 0);
const first = (obj, ...keys) => keys.map((key) => obj?.[key]).find((value) => value !== undefined && value !== null && value !== '');
const unwrap = (payload) => unwrapResource(payload);

export function CheckoutPage({ profile }) {
  const params = new URLSearchParams(window.location.search);
  const invoiceId = params.get('invoice_id') || params.get('invoiceId') || params.get('id');
  const [invoice, setInvoice] = useState(null);
  const [items, setItems] = useState([]);
  const [method, setMethod] = useState('bni');
  const [payment, setPayment] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const loadInvoice = useCallback(async () => {
    if (!invoiceId) { setError('ID invoice tidak ditemukan. Buka halaman ini dari tombol Bayar Sekarang di Akademika.'); setLoading(false); return; }
    setLoading(true); setError('');
    try {
      const [invoiceResponse, itemsResponse] = await Promise.all([akademikaApi.invoice(invoiceId), akademikaApi.invoiceItems(invoiceId)]);
      setInvoice(unwrap(invoiceResponse));
      setItems(unwrapCollection(itemsResponse));
    } catch (err) { setError(err.message || 'Invoice tidak dapat dimuat dari Akademika.'); }
    finally { setLoading(false); }
  }, [invoiceId]);

  useEffect(() => { loadInvoice(); }, [loadInvoice]);

  const createPayment = async () => {
    setBusy(true); setError(''); setPaymentStatus('');
    try {
      setPayment(unwrap(await akademikaApi.payInvoice(invoiceId, BANKS.find((bank) => bank.id === method).apiValue)));
    } catch (err) { setError(err.message || 'Instruksi pembayaran gagal dibuat.'); }
    finally { setBusy(false); }
  };

  const checkPaid = async () => {
    if (!transactionId) { setError('ID transaksi belum tersedia dari respons Akademika.'); return; }
    setBusy(true); setError('');
    try {
      const result = unwrap(await akademikaApi.paymentStatus(transactionId));
      const statusData = result?.payment || result?.transaction || result;
      const status = String(first(statusData, 'status', 'transaction_status', 'payment_status') || '').toLowerCase().replaceAll(' ', '_');
      setPaymentStatus(['settlement', 'paid', 'success', 'completed'].includes(status) ? 'paid' : ['pending_verification', 'waiting_verification', 'awaiting_review'].includes(status) ? 'review' : ['pending', 'capture', 'processing'].includes(status) ? 'pending' : 'unpaid');
    } catch (err) { setError(err.message || 'Status transaksi belum dapat diperiksa.'); }
    finally { setBusy(false); }
  };

  const amount = first(invoice, 'amount_due', 'remaining_amount', 'total_due', 'total_amount', 'amount', 'total');
  const invoiceNumber = first(invoice, 'invoice_number', 'number', 'code') || invoiceId;
  const invoiceStatus = String(first(invoice, 'status', 'payment_status', 'invoice_status') || '').toLowerCase();
  const invoiceClosed = ['paid', 'settled', 'pending', 'pending_verification', 'processing', 'cancelled', 'canceled', 'void', 'fully_paid'].includes(invoiceStatus);
  const paymentDetail = payment?.payment || payment?.transaction || payment;
  const instructions = paymentDetail?.instructions || paymentDetail?.payment_instructions || payment?.instructions || payment?.payment_instructions || {};
  const vaNumber = first(instructions, 'va_number', 'virtual_account_number', 'account_number') || first(paymentDetail, 'va_number', 'virtual_account_number', 'account_number');
  const qrUrl = first(instructions, 'qr_url', 'qr_code_url', 'qr_image_url', 'qr_code') || first(paymentDetail, 'qr_url', 'qr_code_url', 'qr_image_url', 'qr_code');
  const paymentUrl = first(paymentDetail, 'redirect_url', 'payment_url', 'checkout_url');
  const transactionId = first(paymentDetail, 'transaction_id', 'transactionId', 'id') || first(payment, 'transaction_id', 'transactionId');

  return (
    <main className="checkout-page">
      <a className="checkout-back" href="/"><ArrowLeft size={15} /> Kembali ke tagihan</a>
      <header className="checkout-title"><div><p className="eyebrow">MIKAPAY <span>/</span> PEMBAYARAN AKADEMIK</p><h1>Selesaikan pembayaran</h1><p>Invoice dan nominal dimuat langsung dari Akademika.</p></div></header>
      {loading && <div className="api-state"><RefreshCw className="spin" size={17} /> Memuat invoice…</div>}
      {error && <div className="api-error" role="alert"><strong>Checkout tidak dapat dilanjutkan.</strong><span>{error}</span><button onClick={loadInvoice} type="button">Muat ulang</button></div>}

      {!loading && !error && invoice && <div className="checkout-grid">
        <section className="checkout-invoice-card">
          <p className="eyebrow">TOTAL TAGIHAN</p><h2>{cash(amount)}</h2>
          <dl><div><dt>Nama mahasiswa</dt><dd>{profile?.studentName || profile?.name}</dd></div><div><dt>NIM</dt><dd>{profile?.studentId || profile?.nim}</dd></div><div><dt>Kode invoice</dt><dd>{invoiceNumber}</dd></div><div><dt>Jatuh tempo</dt><dd>{first(invoice, 'due_date', 'due_at') || '—'}</dd></div></dl>
          <div className="checkout-items"><strong>Rincian tagihan</strong>{items.length ? items.map((item, index) => <div key={item.id || index}><span>{first(item, 'name', 'description', 'title') || 'Komponen tagihan'}</span><b>{cash(first(item, 'amount', 'total'))}</b></div>) : <p>Rincian item tidak tersedia.</p>}</div>
        </section>
        <section className="checkout-method-card">
          <p className="eyebrow">PILIH METODE</p><h2>Metode pembayaran</h2>
          {!payment && !invoiceClosed && <div className="checkout-methods">{BANKS.map(({ id, label, icon: Icon }) => <button type="button" key={id} aria-pressed={method === id} className={method === id ? 'selected' : ''} onClick={() => setMethod(id)}><Icon size={18} /><span>{label}</span><i /></button>)}</div>}
          {!payment && !invoiceClosed && <button className="checkout-primary" type="button" onClick={createPayment} disabled={busy}>{busy ? <RefreshCw size={16} className="spin" /> : <CreditCard size={16} />}{busy ? 'Meminta instruksi…' : 'Buat instruksi pembayaran'}</button>}
          {!payment && invoiceClosed && <div className="payment-wait"><Info size={18} /> Invoice ini berstatus {invoiceStatus.replaceAll('_', ' ')} dan tidak dapat dibayar dari halaman ini.</div>}
          {payment && <div className="payment-instructions">
            <div className="payment-ref"><span>ID transaksi</span><strong>{transactionId || 'Diterima Akademika'}</strong></div>
            {vaNumber && <div className="payment-code"><span>Nomor Virtual Account</span><strong>{vaNumber}</strong></div>}
            {qrUrl && <img className="payment-qr" src={qrUrl} alt="QR pembayaran dari penyedia pembayaran" />}
            {paymentUrl && <a className="checkout-primary payment-redirect" href={paymentUrl}>Lanjut ke halaman pembayaran <ArrowRight size={16} /></a>}
            {!vaNumber && !qrUrl && !paymentUrl && <div className="payment-wait"><Info size={18} /> Instruksi pembayaran akan ditampilkan dari respons gateway Akademika.</div>}
            <p>Periksa status setelah membayar. Status yang ditampilkan mengikuti data transaksi dari Akademika.</p>
            <div className="payment-actions"><button type="button" className="payment-paid" onClick={checkPaid} disabled={busy}>{busy ? <RefreshCw size={15} className="spin" /> : <CheckCircle2 size={15} />}Sudah membayar</button><button type="button" className="payment-not-yet" onClick={() => setPaymentStatus('not_paid')} disabled={busy}><Clock3 size={15} />Belum membayar</button></div>
            {paymentStatus && <div className={`payment-result ${paymentStatus}`} role="status">{paymentStatus === 'paid' ? 'Pembayaran telah dikonfirmasi oleh Akademika.' : paymentStatus === 'review' ? 'Akademika mencatat pembayaran dengan status Pending Verifikasi. Admin Akademika akan memeriksa transaksi ini.' : paymentStatus === 'pending' ? 'Transaksi masih menunggu konfirmasi. Status invoice mengikuti respons Akademika.' : paymentStatus === 'not_paid' ? 'Pembayaran belum dilakukan. Tombol ini tidak mengubah status di Akademika; instruksi pembayaran tetap dapat digunakan.' : 'Belum ada konfirmasi pembayaran. Silakan lanjutkan pembayaran dan periksa kembali.'}</div>}
          </div>}
        </section>
      </div>}
    </main>
  );
}
