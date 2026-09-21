import React, { useState } from 'react';
import { Terminal, ChevronDown, ChevronRight, Copy, Check, Filter, Trash2, ArrowUpRight } from 'lucide-react';

export function ApiLogsView({ apiLogs, onClearLogs }) {
  const [expandedLogId, setExpandedLogId] = useState(apiLogs[0]?.id || null);
  const [copiedId, setCopiedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedLogId(expandedLogId === id ? null : id);
  };

  const handleCopyJson = (id, obj) => {
    navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Log Komunikasi API Inter-VM
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Audit trail pertukaran data HTTP REST antara VM1 Sistem Akademik (<span className="font-mono text-slate-700">10.0.2.16</span>) dan VM3 Payment Gateway (<span className="font-mono text-slate-700">10.0.2.18</span>).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onClearLogs}
            className="px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Bersihkan Log</span>
          </button>
        </div>
      </div>

      {/* API Logs List & Table */}
      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50/90 border-b border-slate-200/80 text-slate-500 font-semibold text-xs uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 w-10"></th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Method & Endpoint</th>
                <th className="px-4 py-3">Arah Aliran (Client IP)</th>
                <th className="px-4 py-3">Status Code</th>
                <th className="px-4 py-3">Latency</th>
                <th className="px-4 py-3 text-right">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apiLogs.map((log) => {
                const isExpanded = expandedLogId === log.id;
                const isSuccess = log.status >= 200 && log.status < 300;

                return (
                  <React.Fragment key={log.id}>
                    <tr 
                      onClick={() => toggleExpand(log.id)}
                      className={`hover:bg-slate-50/70 transition-colors cursor-pointer ${
                        isExpanded ? 'bg-slate-50/40' : ''
                      }`}
                    >
                      <td className="px-4 py-3 text-slate-400 text-center">
                        {isExpanded ? <ChevronDown className="w-4 h-4 text-slate-700" /> : <ChevronRight className="w-4 h-4" />}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {log.timestamp}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-xs bg-slate-900 text-white px-2 py-0.5 rounded">
                            {log.method}
                          </span>
                          <span className="font-mono text-xs text-slate-900 font-medium">
                            {log.endpoint}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-600">
                        {log.clientIp}
                      </td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center gap-1 font-mono text-xs font-bold px-2 py-0.5 rounded ${
                          isSuccess ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {log.status} {isSuccess ? 'OK' : 'ERR'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs font-mono text-slate-500">
                        {log.latency}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpand(log.id);
                          }}
                          className="text-xs font-medium text-slate-600 hover:text-slate-900 px-2 py-1 rounded hover:bg-slate-200"
                        >
                          {isExpanded ? 'Tutup' : 'Inspect'}
                        </button>
                      </td>
                    </tr>

                    {/* Expanded JSON Inspector */}
                    {isExpanded && (
                      <tr className="bg-slate-50/90 border-b border-slate-200">
                        <td colSpan="7" className="p-4 sm:p-6">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {/* Request Payload */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs text-slate-700 font-semibold">
                                <span>Request Body (Payload Masuk):</span>
                                <button
                                  onClick={() => handleCopyJson(`${log.id}-req`, log.payload)}
                                  className="text-[11px] text-slate-500 hover:text-slate-900 flex items-center gap-1"
                                >
                                  {copiedId === `${log.id}-req` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>{copiedId === `${log.id}-req` ? 'Disalin' : 'Copy'}</span>
                                </button>
                              </div>
                              <pre className="p-3 bg-slate-900 text-emerald-300 font-mono text-xs rounded-xl overflow-x-auto border border-slate-800 leading-relaxed">
                                {JSON.stringify(log.payload, null, 2)}
                              </pre>
                            </div>

                            {/* Response Payload */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs text-slate-700 font-semibold">
                                <span>Response Body (Kembalian ke VM1):</span>
                                <button
                                  onClick={() => handleCopyJson(`${log.id}-res`, log.response)}
                                  className="text-[11px] text-slate-500 hover:text-slate-900 flex items-center gap-1"
                                >
                                  {copiedId === `${log.id}-res` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                  <span>{copiedId === `${log.id}-res` ? 'Disalin' : 'Copy'}</span>
                                </button>
                              </div>
                              <pre className="p-3 bg-slate-900 text-sky-300 font-mono text-xs rounded-xl overflow-x-auto border border-slate-800 leading-relaxed">
                                {JSON.stringify(log.response, null, 2)}
                              </pre>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {apiLogs.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-slate-400 text-sm">
                    Belum ada log API yang tercatat.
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
