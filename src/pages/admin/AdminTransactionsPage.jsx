import React, { useState } from 'react';
import { StatusBadge } from '../../components/StatusBadge';
import { useStore } from '../../data/store';
import { Search, X, CheckCircle2, XCircle, ChevronDown, ChevronRight, Filter } from 'lucide-react';

export function AdminTransactionsPage() {
  const { transactions, adminSimulateSuccess, adminSimulateFailed } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [expandedId, setExpandedId] = useState(null);

  const formatRupiah = (v) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(v);

  const filtered = transactions.filter((t) => {
    const q = search.toLowerCase();
    const matchQ = !q || t.id.toLowerCase().includes(q) || t.studentId.toLowerCase().includes(q) || t.studentName.toLowerCase().includes(q);
    const matchStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchQ && matchStatus;
  });

  const statusTabs = [
    { id: 'ALL', label: 'Semua' },
    { id: 'PENDING', label: 'Pending' },
    { id: 'PENDING_VERIFICATION', label: 'Perlu Verifikasi' },
    { id: 'SUCCESS', label: 'Sukses' },
    { id: 'FAILED', label: 'Gagal' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Semua Transaksi</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Daftar seluruh request pembayaran masuk dari VM1 Sistem Akademik (<span className="font-mono">10.0.2.16</span>)
          </p>
        </div>
        <div className="text-xs text-slate-500 font-medium bg-slate-100 px-3 py-1.5 rounded-lg self-start sm:self-center">
          Total: <span className="text-slate-900 font-bold">{transactions.length}</span>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center gap-3">
        <div className="flex items-center gap-1.5 flex-wrap flex-1">
          {statusTabs.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setStatusFilter(id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                statusFilter === id ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari NIM, ID, Nama..."
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 w-10"></th>
                <th className="px-4 py-3">Transaction ID</th>
                <th className="px-4 py-3">Mahasiswa</th>
                <th className="px-4 py-3">Nominal</th>
                <th className="px-4 py-3">Metode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => {
                const isExp = expandedId === t.id;
                const canAct = t.status === 'PENDING' || t.status === 'PENDING_VERIFICATION';
                return (
                  <React.Fragment key={t.id}>
                    <tr
                      onClick={() => setExpandedId(isExp ? null : t.id)}
                      className={`hover:bg-slate-50/70 transition-colors cursor-pointer ${isExp ? 'bg-slate-50/40' : ''}`}
                    >
                      <td className="px-4 py-3 text-center text-slate-400">
                        {isExp ? <ChevronDown className="w-3.5 h-3.5 text-slate-600 mx-auto" /> : <ChevronRight className="w-3.5 h-3.5 mx-auto" />}
                      </td>
                      <td className="px-4 py-3.5 font-mono font-semibold text-slate-900">{t.id}</td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{t.studentName}</div>
                        <div className="text-slate-400 font-mono">{t.studentId}</div>
                      </td>
                      <td className="px-4 py-3.5 font-mono font-bold text-slate-900">{formatRupiah(t.amount)}</td>
                      <td className="px-4 py-3.5 text-slate-600">{t.paymentMethod || <span className="text-slate-300">—</span>}</td>
                      <td className="px-4 py-3.5"><StatusBadge status={t.status} size="sm" /></td>
                      <td className="px-4 py-3.5 text-slate-500 font-mono text-[11px]">{t.createdAt}</td>
                      <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                        {canAct ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => adminSimulateSuccess(t.id)}
                              className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3 h-3" /> Sukses
                            </button>
                            <button
                              onClick={() => adminSimulateFailed(t.id)}
                              className="px-2.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-[11px] font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                            >
                              <XCircle className="w-3 h-3" /> Gagal
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-300 text-[11px]">—</span>
                        )}
                      </td>
                    </tr>
                    {isExp && (
                      <tr className="bg-slate-50/80">
                        <td colSpan="8" className="px-8 py-4 text-xs space-y-1 text-slate-600">
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {[
                              ['Kode Tagihan', t.billCode],
                              ['Keterangan', t.description],
                              ['Source IP (VM1)', t.sourceIp],
                              ['Callback Status', t.callbackStatus],
                              ['Callback URL', t.callbackUrl],
                              ['Updated At', t.updatedAt],
                            ].map(([k, v]) => (
                              <div key={k}>
                                <span className="text-slate-400 text-[11px] block">{k}:</span>
                                <span className="font-mono font-medium text-slate-800 text-[11px] break-all">{v}</span>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan="8" className="px-4 py-10 text-center text-slate-400">
                    Tidak ada transaksi yang cocok.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
