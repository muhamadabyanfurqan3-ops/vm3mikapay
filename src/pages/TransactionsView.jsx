import React, { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { Search, Filter, ArrowUpDown, ExternalLink, CreditCard, Check, Clock, AlertTriangle, X } from 'lucide-react';

export function TransactionsView({ transactions, searchQuery, setSearchQuery, onOpenDetail }) {
  const [statusFilter, setStatusFilter] = useState('ALL');

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(Number(val) || 0);
  };

  const filteredTransactions = transactions.filter((t) => {
    // Search query matching
    const q = searchQuery.toLowerCase();
    const matchQuery = 
      t.id.toLowerCase().includes(q) ||
      t.studentId.toLowerCase().includes(q) ||
      t.studentName.toLowerCase().includes(q) ||
      t.billCode.toLowerCase().includes(q);

    // Status filter matching
    if (!matchQuery) return false;
    if (statusFilter === 'ALL') return true;
    return t.status === statusFilter;
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Daftar Semua Transaksi
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Riwayat dan status seluruh transaksi pembayaran tagihan akademik yang diproses oleh VM3.
          </p>
        </div>

        <div className="text-xs text-slate-500 font-medium bg-slate-100/80 px-3 py-1.5 rounded-lg self-start sm:self-center">
          Total: <span className="text-slate-900 font-bold">{transactions.length}</span> transaksi
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: 'ALL', label: 'Semua' },
            { id: 'SUCCESS', label: 'Sukses (Lunas)' },
            { id: 'PENDING', label: 'Pending' },
            { id: 'FAILED', label: 'Gagal' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === tab.id
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search inside table */}
        <div className="relative w-full md:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter NIM, ID, Mahasiswa..."
            className="w-full pl-8 pr-8 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-slate-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 font-semibold text-xs uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3">Transaction ID</th>
                <th className="px-5 py-3">Mahasiswa & NIM</th>
                <th className="px-5 py-3">Tagihan & Kode</th>
                <th className="px-5 py-3">Nominal (IDR)</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Waktu Masuk</th>
                <th className="px-5 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredTransactions.map((trx) => (
                <tr key={trx.id} className="hover:bg-slate-50/60 transition-colors">
                  <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-900">
                    {trx.id}
                    <div className="text-[10px] text-slate-400 font-sans font-normal">Source: {trx.sourceIp}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-semibold text-slate-900 text-xs">{trx.studentName}</div>
                    <div className="text-[11px] text-slate-500 font-mono">NIM: {trx.studentId}</div>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="text-xs text-slate-800 font-medium">{trx.description}</div>
                    <div className="text-[11px] text-slate-400 font-mono">{trx.billCode}</div>
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold text-xs text-slate-900">
                    {formatRupiah(trx.amount)}
                  </td>
                  <td className="px-5 py-3.5">
                    <StatusBadge status={trx.status} size="sm" />
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-500 font-mono">
                    {trx.createdAt}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => onOpenDetail(trx)}
                      className="px-2.5 py-1 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      Detail
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTransactions.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-5 py-12 text-center text-slate-400 text-sm">
                    Tidak ditemukan transaksi yang cocok dengan kriteria pencarian.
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
