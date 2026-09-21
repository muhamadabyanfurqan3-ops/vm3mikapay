import React, { useState } from 'react';
import { StatusBadge } from './StatusBadge';
import { X, Copy, Check, ExternalLink, CheckCircle2, XCircle, Clock, Server, ArrowRight } from 'lucide-react';

export function TransactionModal({ transaction, onClose, onSimulateSuccess, onSimulateFailed }) {
  const [copied, setCopied] = useState(false);

  if (!transaction) return null;

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(Number(val) || 0);
  };

  const handleCopyId = () => {
    navigator.clipboard.writeText(transaction.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
      <div 
        className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-slate-900 text-base">Rincian Transaksi</h2>
            <StatusBadge status={transaction.status} size="sm" />
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4 text-xs">
          {/* Main Transaction Header */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 uppercase tracking-wider block font-medium">
                Transaction ID
              </span>
              <span className="font-mono font-bold text-sm text-slate-900">
                {transaction.id}
              </span>
            </div>
            <button
              onClick={handleCopyId}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-white rounded-lg border border-slate-200 transition-colors flex items-center gap-1 text-[11px]"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Disalin' : 'Salin'}</span>
            </button>
          </div>

          {/* Student & Bill Details */}
          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
              <span className="text-slate-400 block text-[11px]">Mahasiswa:</span>
              <span className="font-semibold text-slate-900 text-sm block mt-0.5">{transaction.studentName}</span>
              <span className="text-slate-500 font-mono text-[11px]">{transaction.studentId}</span>
            </div>

            <div className="p-3 rounded-xl border border-slate-100 bg-slate-50/50">
              <span className="text-slate-400 block text-[11px]">Nominal Tagihan:</span>
              <span className="font-mono font-bold text-slate-900 text-sm block mt-0.5">
                {formatRupiah(transaction.amount)}
              </span>
              <span className="text-slate-500 text-[11px]">{transaction.billCode}</span>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Keterangan Tagihan:</span>
              <span className="font-medium text-slate-800 text-right">{transaction.description}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Kanal Pembayaran:</span>
              <span className="font-medium text-slate-800">{transaction.channel}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Waktu Dibuat:</span>
              <span className="font-mono text-slate-700">{transaction.createdAt}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">IP Sumber (VM1):</span>
              <span className="font-mono text-slate-700">{transaction.sourceIp}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-500">Callback Status:</span>
              <span className="font-semibold text-slate-800 font-mono">{transaction.callbackStatus}</span>
            </div>
          </div>

          {/* Quick Simulation Action inside modal if Pending */}
          {transaction.status === 'PENDING' && (
            <div className="pt-3 border-t border-slate-100 space-y-2">
              <div className="font-semibold text-slate-700">Tindakan Simulasi untuk Transaksi Ini:</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    onSimulateSuccess(transaction.id);
                    onClose();
                  }}
                  className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simulate Success</span>
                </button>

                <button
                  onClick={() => {
                    onSimulateFailed(transaction.id);
                    onClose();
                  }}
                  className="py-2.5 px-3 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Simulate Failed</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 font-medium text-xs rounded-xl transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
