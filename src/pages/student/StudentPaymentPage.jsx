import React, { useState } from 'react';
import { useStore } from '../../data/store';
import { PAYMENT_METHODS } from '../../data/mockData';
import { ArrowUpRight, BookOpen, Check, CheckCircle2, Clock3, Copy, CreditCard, Info, QrCode, RefreshCw, ShieldCheck, WalletCards } from 'lucide-react';

const money = (value) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(value || 0);

export function StudentPaymentPage({ preset, onOpenHistory }) {
  const { transactions, studentInitiatePayment, studentSubmitPayment } = useStore();
  const [selectedMethod, setSelectedMethod] = useState('va_bni');
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const myTrx = transactions.find((trx) => trx.studentId === preset.studentId && !['SUCCESS', 'FAILED'].includes(trx.status))
    || transactions.find((trx) => trx.studentId === preset.studentId);
  const due = preset.amount || 0;
  const isPaid = myTrx?.status === 'SUCCESS';
  const isReported = myTrx?.status === 'PENDING_VERIFICATION';
  const isAwaiting = myTrx?.status === 'PENDING';
  const method = PAYMENT_METHODS.find((item) => item.id === selectedMethod) || PAYMENT_METHODS[0];

  const startPayment = () => {
    setIsProcessing(true);
    window.setTimeout(() => {
      studentInitiatePayment(preset.studentId, preset);
      setIsProcessing(false);
    }, 450);
  };

  const reportPayment = () => {
    if (!myTrx) return;
    setIsProcessing(true);
    window.setTimeout(() => {
      studentSubmitPayment(myTrx.id, method.label);
      setIsProcessing(false);
    }, 350);
  };

  const copyAccount = async () => {
    const number = method.id === 'va_bni' ? '8277 0000 1234 5678' : method.number;
    try {
      await navigator.clipboard.writeText(number);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch { setCopied(false); }
  };

  return (
    <div className="student-page">
      <header className="student-intro dashboard-greeting">
        <div>
          <h1>Selamat datang, {preset.studentName}</h1>
          <p className="intro-copy">{preset.studentId} <span>·</span> {preset.studyProgram}</p>
        </div>
        <span className={`academic-status ${isPaid ? 'paid' : isReported ? 'review' : ''}`}><i />{isPaid ? 'Lunas' : isReported ? 'Menunggu verifikasi' : 'Belum dibayar'}</span>
      </header>

      <section className="term-banner"><BookOpen size={20} /><div><small>TAGIHAN SEMESTER</small><strong>{preset.description}</strong></div><a href="https://akademika.cloudfree.my.id/">Portal Akademika <ArrowUpRight size={14} /></a></section>

      <section className="payment-summary" aria-label="Ringkasan tagihan">
        <article><span>STATUS TAGIHAN</span><strong className={isPaid ? 'summary-paid' : isReported ? 'summary-review' : 'summary-unpaid'}>{isPaid ? 'Lunas' : isReported ? 'Diproses' : 'Belum dibayar'}</strong><small>Kode: {preset.billCode}</small></article>
        <article><span>JUMLAH TAGIHAN</span><strong>{money(due)}</strong><small>Uang Kuliah Tunggal</small></article>
        <article><span>METODE PEMBAYARAN</span><strong>BNI VA / QRIS</strong><small>Pilih metode saat membayar</small></article>
        <article><span>RIWAYAT</span><strong>{transactions.filter((trx) => trx.studentId === preset.studentId).length} transaksi</strong><small><button type="button" onClick={onOpenHistory}>Lihat riwayat</button></small></article>
      </section>

      <div className="demo-notice" role="status">
        <Info size={17} aria-hidden="true" />
        <p><strong>Mode pratinjau.</strong> Pembayaran BNI/QRIS dan pembaruan MikaStorage belum terhubung ke server. Status Lunas di sini hanya dapat muncul setelah konfirmasi sistem.</p>
        <span className="notice-code">PAYMENT API: OFFLINE</span>
      </div>

      <div className="payment-layout">
        <section className="bill-sheet" aria-labelledby="bill-title">
          <div className="bill-head">
            <div><p className="eyebrow">RINCIAN TAGIHAN</p><h2 id="bill-title">Uang Kuliah Tunggal</h2></div>
            <span className={`status-stamp ${isPaid ? 'is-paid' : isReported ? 'is-review' : ''}`}><i />{isPaid ? 'LUNAS' : isReported ? 'DILAPORKAN' : 'BELUM BAYAR'}</span>
          </div>

          <div className="bill-amount"><span>Jumlah yang harus dibayar</span><strong>{money(due)}</strong><small>Nominal contoh, belum diambil dari tagihan Akademika.</small></div>

          <dl className="bill-details">
            <div><dt>Nama</dt><dd>{preset.studentName}</dd></div>
            <div><dt>NIM</dt><dd className="mono">{preset.studentId}</dd></div>
            <div><dt>Program studi</dt><dd>{preset.studyProgram}</dd></div>
            <div><dt>Kode tagihan</dt><dd className="mono">{preset.billCode}</dd></div>
          </dl>

          <div className="bill-foot"><span><ShieldCheck size={15} /> Profil contoh, belum memakai sesi Akademika</span><span className="mono">MIKAPAY / VM3</span></div>
        </section>

        <section className="checkout-panel" aria-labelledby="checkout-title">
          <div className="checkout-heading"><div><p className="eyebrow">LANGKAH PEMBAYARAN</p><h2 id="checkout-title">{isPaid ? 'Pembayaran tercatat' : isReported ? 'Menunggu pemeriksaan' : 'Pilih metode'}</h2></div><span className="step-number">{isPaid ? '03' : isReported ? '02' : '01'} <i>/ 03</i></span></div>

          {isPaid ? (
            <div className="result-state success-state"><span className="result-icon"><CheckCircle2 size={24} /></span><h3>Contoh status lunas</h3><p>Konfirmasi sukses pada data pratinjau. Status MikaStorage belum berubah karena layanan belum tersambung.</p><div className="result-ref">Referensi <strong>{myTrx?.id}</strong></div></div>
          ) : isReported ? (
            <div className="result-state pending-state"><span className="result-icon"><Clock3 size={24} /></span><h3>Laporan diterima</h3><p>Status belum berubah menjadi lunas. Sistem perlu memeriksa pembayaran sebelum memperbarui tagihan akademik.</p><div className="result-ref">Referensi <strong>{myTrx?.id}</strong></div><button className="text-action" onClick={() => window.location.reload()}><RefreshCw size={14} /> Periksa status terbaru</button></div>
          ) : (
            <>
              <div className="method-list" role="radiogroup" aria-label="Metode pembayaran">
                <button type="button" role="radio" aria-checked={selectedMethod === 'va_bni'} className={`method-option ${selectedMethod === 'va_bni' ? 'selected' : ''}`} onClick={() => setSelectedMethod('va_bni')}>
                  <span className="method-symbol"><WalletCards size={19} /></span><span className="method-copy"><strong>BNI Virtual Account</strong><small>Bayar melalui ATM, mobile banking, atau teller</small></span><span className="radio-mark" />
                </button>
                <button type="button" role="radio" aria-checked={selectedMethod === 'qris'} className={`method-option ${selectedMethod === 'qris' ? 'selected' : ''}`} onClick={() => setSelectedMethod('qris')}>
                  <span className="method-symbol"><QrCode size={19} /></span><span className="method-copy"><strong>QRIS</strong><small>Scan dari aplikasi pembayaran yang mendukung QRIS</small></span><span className="radio-mark" />
                </button>
              </div>

              {isAwaiting && (
                <div className="instruction-card">
                  <div className="instruction-title"><span>INSTRUKSI PEMBAYARAN</span><span className="preview-tag">CONTOH</span></div>
                  {selectedMethod === 'qris' ? <div className="qr-placeholder"><QrCode size={48} /><span>QR pembayaran muncul dari penyedia pembayaran</span></div> : <div className="account-number"><span>Nomor Virtual Account BNI</span><strong>8277 0000 1234 5678</strong><button onClick={copyAccount} aria-label="Salin nomor rekening">{copied ? <Check size={16} /> : <Copy size={16} />}{copied ? 'Tersalin' : 'Salin'}</button></div>}
                  <p>Nomor dan QR di atas adalah contoh UI. Jangan gunakan untuk transfer sungguhan.</p>
                </div>
              )}

              {!myTrx || myTrx.status === 'FAILED' ? (
                <button className="primary-action" onClick={startPayment} disabled={isProcessing}>
                  {isProcessing ? <RefreshCw size={17} className="spin" /> : <CreditCard size={17} />}
                  {isProcessing ? 'Menyiapkan instruksi…' : 'Buat instruksi pembayaran'}<ArrowUpRight size={16} />
                </button>
              ) : (
                <button className="primary-action" onClick={reportPayment} disabled={isProcessing}>
                  {isProcessing ? <RefreshCw size={17} className="spin" /> : <CheckCircle2 size={17} />}
                  {isProcessing ? 'Mengirim laporan…' : 'Saya sudah membayar'}<ArrowUpRight size={16} />
                </button>
              )}
              <p className="action-caption">Tombol ini hanya melaporkan pembayaran. Status Lunas menunggu konfirmasi sistem.</p>
            </>
          )}

          <div className="checkout-help"><Info size={15} /><span>Butuh bantuan? Simpan kode tagihan <b>{preset.billCode}</b> saat menghubungi bagian keuangan.</span></div>
        </section>
      </div>

      <footer className="student-footnote"><span>MIKAPAY — layanan pembayaran akademik</span><a href="https://akademika.cloudfree.my.id/">Kembali ke Akademika <ArrowUpRight size={13} /></a></footer>
    </div>
  );
}
