import React from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../data/store';
import { Clock, CheckCircle2, AlertCircle, Receipt } from 'lucide-react';

export function StudentHistoryPage({ preset }) {
  const { transactions } = useStore();

  const myTrxs = transactions.filter(t => t.studentId === preset.studentId);

  const formatRupiah = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Riwayat Pembayaran</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Seluruh riwayat transaksi tagihan atas nama <span className="font-semibold text-slate-700">{preset.studentName}</span> (NIM: <span className="font-mono">{preset.studentId}</span>)
        </p>
      </div>

      {/* Summary chips */}
      <div className="flex flex-wrap gap-2">
        {[
          { label: 'Total', val: myTrxs.length, color: 'bg-slate-100 text-slate-700 border-slate-200' },
          { label: 'Lunas', val: myTrxs.filter(t => t.status === 'SUCCESS').length, color: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
          { label: 'Pending', val: myTrxs.filter(t => t.status === 'PENDING' || t.status === 'PENDING_VERIFICATION').length, color: 'bg-amber-50 text-amber-700 border-amber-200' },
          { label: 'Gagal', val: myTrxs.filter(t => t.status === 'FAILED').length, color: 'bg-rose-50 text-rose-700 border-rose-200' },
        ].map(({ label, val, color }) => (
          <div key={label} className={`px-3 py-1.5 rounded-xl border text-xs font-semibold ${color}`}>
            {label}: {val}
          </div>
        ))}
      </div>

      {/* Transactions table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl shadow-xs overflow-hidden">
        {myTrxs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Receipt className="w-8 h-8 mx-auto mb-3 text-slate-300" />
            <p className="text-sm">Belum ada riwayat transaksi. Buka menu Pembayaran untuk memulai.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                <tr>
                  <th className="px-5 py-3">Transaction ID</th>
                  <th className="px-5 py-3">Tagihan</th>
                  <th className="px-5 py-3">Jumlah</th>
                  <th className="px-5 py-3">Metode</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Tanggal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myTrxs.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-3.5 font-mono font-semibold text-slate-900">{t.id}</td>
                    <td className="px-5 py-3.5">
                      <div className="font-medium text-slate-800">{t.description}</div>
                      <div className="text-slate-400 font-mono text-[11px]">{t.billCode}</div>
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-slate-900">{formatRupiah(t.amount)}</td>
                    <td className="px-5 py-3.5 text-slate-600">{t.paymentMethod || '—'}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={t.status === 'SUCCESS' ? 'LUNAS' : t.status} size="sm" />
                    </td>
                    <td className="px-5 py-3.5 font-mono text-slate-500 text-[11px]">{t.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
