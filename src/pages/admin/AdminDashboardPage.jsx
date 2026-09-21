import React from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../data/store';
import {
  CreditCard, CheckCircle2, Clock, AlertCircle, ArrowRight, Zap, Server
} from 'lucide-react';

export function AdminDashboardPage({ onGoToTransactions }) {
  const { transactions, adminSimulateSuccess, adminSimulateFailed } = useStore();

  const total = transactions.length;
  const success = transactions.filter(t => t.status === 'SUCCESS').length;
  const pending = transactions.filter(t => t.status === 'PENDING').length;
  const pendingVerif = transactions.filter(t => t.status === 'PENDING_VERIFICATION').length;
  const failed = transactions.filter(t => t.status === 'FAILED').length;
  const totalVolume = transactions.filter(t => t.status === 'SUCCESS').reduce((a, c) => a + c.amount, 0);

  const formatRupiah = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

  const actionableTrxs = transactions.filter(t => t.status === 'PENDING_VERIFICATION' || t.status === 'PENDING');
  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Payment Gateway — VM3</h1>
            <StatusBadge status="ACTIVE" size="sm" />
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            <span className="font-mono text-slate-700">10.0.2.18</span>
            <span className="mx-2">•</span>
            <span>Proxmox VE Virtual Network <span className="font-mono">10.0.2.0/24</span></span>
            <span className="mx-2">•</span>
            <span className="text-emerald-600 font-medium">Connected to VM1 (10.0.2.16)</span>
          </p>
        </div>
        <button
          onClick={onGoToTransactions}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer shadow-xs"
        >
          <Zap className="w-3.5 h-3.5 text-emerald-400" />
          Kelola Transaksi
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Infrastructure Banner */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
            <Server className="w-4.5 h-4.5 text-slate-800" />
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Infrastruktur IaaS — Proxmox VE 8.2</div>
            <div className="text-sm font-bold text-slate-900 mt-0.5">VM3 Payment Gateway Simulator Aktif</div>
            <p className="text-xs text-slate-500 mt-1">
              Menerima request <span className="font-mono bg-slate-100 text-slate-800 px-1 rounded">POST /payment</span> dari VM1 Sistem Akademik (<span className="font-mono">10.0.2.16</span>), memproses tagihan, dan mengirim webhook callback status.
            </p>
          </div>
        </div>
        <button
          onClick={onGoToTransactions}
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap self-start md:self-center cursor-pointer"
        >
          Lihat Semua Transaksi
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'TOTAL TRANSAKSI',
            value: total,
            sub: `Vol. Lunas: ${formatRupiah(totalVolume)}`,
            icon: CreditCard,
            iconColor: 'text-slate-400',
            valueColor: 'text-slate-900',
            foot: 'Semua status'
          },
          {
            label: 'TRANSAKSI SUKSES',
            value: success,
            sub: `Status di VM1: LUNAS`,
            icon: CheckCircle2,
            iconColor: 'text-emerald-500',
            valueColor: 'text-emerald-600',
            foot: 'Callback 200 OK'
          },
          {
            label: 'PENDING & VERIFIKASI',
            value: pending + pendingVerif,
            sub: `${pendingVerif} menunggu verifikasi`,
            icon: Clock,
            iconColor: 'text-amber-500',
            valueColor: 'text-amber-600',
            foot: 'Perlu tindakan'
          },
          {
            label: 'TRANSAKSI GAGAL',
            value: failed,
            sub: 'Ditolak / Kedaluwarsa',
            icon: AlertCircle,
            iconColor: 'text-rose-500',
            valueColor: 'text-slate-700',
            foot: 'Callback Failure'
          },
        ].map(({ label, value, sub, icon: Icon, iconColor, valueColor, foot }) => (
          <div key={label} className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs hover:border-slate-300 transition-colors flex flex-col justify-between">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500">
              <span>{label}</span>
              <Icon className={`w-4 h-4 ${iconColor}`} />
            </div>
            <div className="my-3">
              <div className={`text-3xl font-bold tracking-tight ${valueColor}`}>{value}</div>
              <div className="text-xs text-slate-500 mt-1">{sub}</div>
            </div>
            <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">{foot}</div>
          </div>
        ))}
      </div>

      {/* Actionable Transactions */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Transaksi Menunggu Tindakan</h2>
            <p className="text-xs text-slate-500">Status PENDING / PENDING_VERIFICATION — perlu dikonfirmasi admin</p>
          </div>
          {actionableTrxs.length > 0 && (
            <span className="text-xs font-bold text-orange-700 bg-orange-100 border border-orange-200 px-2 py-0.5 rounded-full">
              {actionableTrxs.length} perlu aksi
            </span>
          )}
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
          {actionableTrxs.length === 0 ? (
            <div className="p-10 text-center text-slate-400 text-sm">
              <CheckCircle2 className="w-7 h-7 mx-auto mb-2 text-slate-300" />
              Tidak ada transaksi yang menunggu konfirmasi.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">ID & Mahasiswa</th>
                    <th className="px-4 py-3">Nominal</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Aksi Admin</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {actionableTrxs.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="font-mono font-semibold text-slate-900">{t.id}</div>
                        <div className="text-slate-500">{t.studentName} — <span className="font-mono">{t.studentId}</span></div>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                        {formatRupiah(t.amount)}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={t.status} size="sm" />
                        {t.paymentMethod && (
                          <div className="text-[11px] text-slate-400 mt-1">{t.paymentMethod}</div>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => adminSimulateSuccess(t.id)}
                            className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            ✓ Sukses
                          </button>
                          <button
                            onClick={() => adminSimulateFailed(t.id)}
                            className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                          >
                            ✕ Gagal
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Transaksi Terbaru</h2>
            <p className="text-xs text-slate-500">Daftar tagihan yang masuk dari VM1 Sistem Akademik</p>
          </div>
          <button
            onClick={onGoToTransactions}
            className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 cursor-pointer"
          >
            Semua Transaksi <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Mahasiswa & NIM</th>
                  <th className="px-4 py-3">Nominal</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTransactions.map((trx) => (
                  <tr key={trx.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="font-mono font-semibold text-slate-900">{trx.id}</div>
                      <div className="text-[11px] text-slate-400 font-mono">{trx.billCode}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{trx.studentName}</div>
                      <div className="text-slate-500 font-mono text-[11px]">{trx.studentId}</div>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-slate-900">
                      {formatRupiah(trx.amount)}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={trx.status} size="sm" />
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[11px] text-slate-500">{trx.createdAt}</td>
                  </tr>
                ))}
                {recentTransactions.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-slate-400 text-sm">
                      Belum ada transaksi.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
