import React, { useState } from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../data/store';
import { PAYMENT_METHODS, STUDENT_PRESETS } from '../../data/mockData';
import {
  CreditCard, ArrowRight, CheckCircle2, Clock, Send, QrCode,
  Banknote, RefreshCw, ChevronDown, FileText, Wifi, Info
} from 'lucide-react';

export function StudentPaymentPage({ preset }) {
  const { transactions, studentInitiatePayment, studentSubmitPayment } = useStore();

  // Find the latest transaction for this student
  const myTrx = transactions.find(t => t.studentId === preset.studentId && t.status !== 'SUCCESS' && t.status !== 'FAILED')
    || transactions.find(t => t.studentId === preset.studentId);

  // Steps: 0=tagihan, 1=pending (choose method), 2=pending_verification, 3=final
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [showMethodDropdown, setShowMethodDropdown] = useState(false);

  const formatRupiah = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

  const handleBayarSekarang = () => {
    setIsProcessing(true);
    setTimeout(() => {
      studentInitiatePayment(preset.studentId, preset);
      setIsProcessing(false);
    }, 600);
  };

  const handleSimulasiBayar = () => {
    if (!myTrx || !selectedMethod) return;
    setIsProcessing(true);
    setTimeout(() => {
      studentSubmitPayment(myTrx.id, selectedMethod.label);
      setIsProcessing(false);
    }, 500);
  };

  const hasPendingTrx = myTrx && myTrx.status === 'PENDING';
  const hasPendingVerification = myTrx && myTrx.status === 'PENDING_VERIFICATION';
  const isSuccess = myTrx && myTrx.status === 'SUCCESS';
  const isFailed = myTrx && myTrx.status === 'FAILED';

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Greeting + Context banner */}
      <div>
        <div className="flex items-center gap-3 mb-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pembayaran Tagihan</h1>
          <StatusBadge status="ACTIVE" size="sm" />
        </div>
        <p className="text-sm text-slate-500 flex items-center gap-2 flex-wrap">
          <span>Terhubung dari <span className="font-semibold text-slate-700">VM1 Sistem Akademik</span></span>
          <span className="text-slate-300">•</span>
          <span className="font-mono text-xs text-slate-600">10.0.2.16 → 10.0.2.18 (vmbr0)</span>
        </p>
      </div>

      {/* Notice banner tunnel info */}
      <div className="flex items-start gap-3 p-4 bg-sky-50 border border-sky-200/70 rounded-2xl text-xs">
        <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
        <p className="text-sky-800 leading-relaxed">
          Halaman ini merupakan simulasi <strong>Payment Gateway VM3 (10.0.2.18)</strong> yang menerima request pembayaran dari <strong>VM1 Sistem Akademik (10.0.2.16)</strong> melalui jaringan virtual Proxmox <span className="font-mono">10.0.2.0/24</span>. Ini adalah demo IaaS, bukan transaksi uang sesungguhnya.
        </p>
      </div>

      {/* ─── Card Detail Tagihan ─── */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center">
              <FileText className="w-4 h-4 text-slate-700" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Detail Tagihan Akademik</h2>
              <p className="text-[11px] text-slate-500">Periode: Semester Genap 2025/2026 (20252)</p>
            </div>
          </div>
          {myTrx && <StatusBadge status={myTrx.status === 'SUCCESS' ? 'LUNAS' : myTrx.status} />}
        </div>

        <div className="p-5 space-y-4">
          {/* Student identity */}
          <div className="grid grid-cols-2 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70">
            <div>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Nama Mahasiswa</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">{preset.studentName}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">NIM</p>
              <p className="text-sm font-mono font-semibold text-slate-900 mt-0.5">{preset.studentId}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Program Studi</p>
              <p className="text-sm font-semibold text-slate-900 mt-0.5">{preset.studyProgram}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider">Kode Tagihan</p>
              <p className="text-sm font-mono font-semibold text-slate-900 mt-0.5">{preset.billCode}</p>
            </div>
          </div>

          {/* Bill detail */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900 text-white">
            <div>
              <p className="text-[11px] text-slate-400">{preset.description}</p>
              <p className="text-xl font-bold mt-0.5">{formatRupiah(preset.amount)}</p>
            </div>
            <CreditCard className="w-8 h-8 text-emerald-400" />
          </div>

          {/* ─── State Machine: no transaction yet ─── */}
          {!myTrx && (
            <button
              onClick={handleBayarSekarang}
              disabled={isProcessing}
              className="w-full py-3 px-4 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer"
            >
              {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{isProcessing ? 'Mengirim request ke VM3...' : '[ Bayar Sekarang ]'}</span>
            </button>
          )}

          {/* ─── State: PENDING → Choose method ─── */}
          {hasPendingTrx && (
            <div className="space-y-4 pt-2 border-t border-slate-100">
              <div className="p-3 bg-amber-50 border border-amber-200/70 rounded-xl text-xs text-amber-800 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                <span>Request diterima oleh VM3. Pilih metode pembayaran untuk melanjutkan.</span>
              </div>

              {/* Method selector */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-700">Pilih Metode Pembayaran (Simulasi):</p>
                {PAYMENT_METHODS.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMethod(m)}
                    className={`w-full p-3 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      selectedMethod?.id === m.id
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{m.icon} {m.label}</span>
                      {selectedMethod?.id === m.id && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <div className={`text-[11px] mt-0.5 font-mono ${selectedMethod?.id === m.id ? 'text-slate-300' : 'text-slate-400'}`}>
                      {m.number}
                    </div>
                  </button>
                ))}
              </div>

              <button
                onClick={handleSimulasiBayar}
                disabled={!selectedMethod || isProcessing}
                className="w-full py-3 px-4 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer"
              >
                {isProcessing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                <span>{isProcessing ? 'Memproses...' : '[ Simulasi Bayar ]'}</span>
              </button>
            </div>
          )}

          {/* ─── State: PENDING_VERIFICATION ─── */}
          {hasPendingVerification && (
            <div className="p-4 rounded-xl bg-orange-50 border border-orange-200/70 space-y-2">
              <div className="flex items-center gap-2 text-orange-800 font-semibold text-sm">
                <Clock className="w-4 h-4 animate-pulse" />
                Menunggu Verifikasi Admin
              </div>
              <p className="text-xs text-orange-700">
                Pembayaran Anda via <strong>{myTrx.paymentMethod}</strong> sedang diverifikasi oleh admin keuangan. Silakan tunggu notifikasi perubahan status.
              </p>
              <p className="text-[11px] text-orange-600 font-mono">
                Admin akan mengonfirmasi melalui VM3 Panel → callback dikirim ke VM1 Sistem Akademik.
              </p>
            </div>
          )}

          {/* ─── State: SUCCESS ─── */}
          {isSuccess && (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200/70 space-y-2">
              <div className="flex items-center gap-2 text-emerald-800 font-semibold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                Pembayaran Berhasil — Status: LUNAS
              </div>
              <p className="text-xs text-emerald-700">
                Tagihan Anda telah dikonfirmasi lunas oleh admin. Status telah diperbarui di VM1 Sistem Akademik.
              </p>
              <div className="text-[11px] font-mono text-emerald-600">Metode: {myTrx.paymentMethod}</div>
            </div>
          )}

          {/* ─── State: FAILED ─── */}
          {isFailed && (
            <div className="space-y-3 p-4 rounded-xl bg-rose-50 border border-rose-200/70">
              <div className="flex items-center gap-2 text-rose-800 font-semibold text-sm">
                Pembayaran Gagal / Ditolak
              </div>
              <p className="text-xs text-rose-700">Transaksi Anda gagal diverifikasi. Silakan coba bayar kembali.</p>
              <button
                onClick={handleBayarSekarang}
                disabled={isProcessing}
                className="w-full py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Bayar Ulang
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ─── Transaction detail card (once created) ─── */}
      {myTrx && (
        <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <span>Detail Transaksi</span>
            <span className="text-xs font-normal text-slate-500">(diproses oleh VM3 — 10.0.2.18)</span>
          </h3>

          <div className="space-y-2 text-xs">
            {[
              ['Transaction ID', myTrx.id, true],
              ['Jumlah', formatRupiah(myTrx.amount), false],
              ['Status', null, false, myTrx.status === 'SUCCESS' ? 'LUNAS' : myTrx.status],
              ['Metode Pembayaran', myTrx.paymentMethod || '—', false],
              ['Waktu Request', myTrx.createdAt, true],
              ['Diproses oleh', 'VM3 Payment Gateway (10.0.2.18)', false],
            ].map(([label, value, mono, badgeStatus]) => (
              <div key={label} className="flex items-center justify-between py-2 border-b border-slate-100 last:border-0">
                <span className="text-slate-500 font-medium">{label}</span>
                {badgeStatus
                  ? <StatusBadge status={badgeStatus} size="sm" />
                  : <span className={`font-semibold text-slate-900 ${mono ? 'font-mono text-[11px]' : ''}`}>{value}</span>
                }
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
