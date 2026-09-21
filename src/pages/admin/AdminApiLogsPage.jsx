import React, { useState } from 'react';
import { useStore } from '../../data/store';
import { Terminal, Trash2, ChevronDown, ChevronRight, Copy, Check, ArrowRight, ArrowLeft } from 'lucide-react';

export function AdminApiLogsPage() {
  const { apiLogs, clearApiLogs } = useStore();
  const [expandedId, setExpandedId] = useState(apiLogs[0]?.id || null);
  const [copied, setCopied] = useState(null);

  const handleCopy = (key, obj) => {
    navigator.clipboard.writeText(JSON.stringify(obj, null, 2));
    setCopied(key);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Log Komunikasi API</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Audit trail pertukaran data HTTP antara VM1 (<span className="font-mono">10.0.2.16</span>) dan VM3 (<span className="font-mono">10.0.2.18</span>)
          </p>
        </div>
        <button
          onClick={clearApiLogs}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-xl transition-colors cursor-pointer self-start sm:self-center"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Bersihkan Log
        </button>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50/90 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
              <tr>
                <th className="px-4 py-3 w-8"></th>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-4 py-3">Arah</th>
                <th className="px-4 py-3">Method & Endpoint</th>
                <th className="px-4 py-3">Client / Target</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Latency</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {apiLogs.map((log) => {
                const isExp = expandedId === log.id;
                const isOk = log.status >= 200 && log.status < 300;
                const isInbound = log.direction === 'INBOUND';
                return (
                  <React.Fragment key={log.id}>
                    <tr
                      onClick={() => setExpandedId(isExp ? null : log.id)}
                      className={`hover:bg-slate-50/60 transition-colors cursor-pointer ${isExp ? 'bg-slate-50/40' : ''}`}
                    >
                      <td className="px-4 py-3 text-center text-slate-400">
                        {isExp ? <ChevronDown className="w-3.5 h-3.5 text-slate-600 mx-auto" /> : <ChevronRight className="w-3.5 h-3.5 mx-auto" />}
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600">{log.timestamp}</td>
                      <td className="px-4 py-3.5">
                        {isInbound ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 bg-sky-50 border border-sky-200/60 px-2 py-0.5 rounded">
                            <ArrowRight className="w-3 h-3" /> Masuk
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-700 bg-purple-50 border border-purple-200/60 px-2 py-0.5 rounded">
                            <ArrowLeft className="w-3 h-3" /> Keluar
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold bg-slate-900 text-white px-1.5 py-0.5 rounded text-[10px]">{log.method}</span>
                          <span className="font-mono text-slate-800 font-medium break-all">{log.endpoint}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-slate-600 break-all">{log.clientIp}</td>
                      <td className="px-4 py-3.5">
                        <span className={`font-mono font-bold text-[11px] px-2 py-0.5 rounded ${isOk ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'}`}>
                          {log.status} {isOk ? 'OK' : 'ERR'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-slate-500">{log.latency}</td>
                    </tr>

                    {isExp && (
                      <tr className="bg-slate-50/90 border-b border-slate-200">
                        <td colSpan="7" className="px-6 py-4">
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                            {[
                              { title: 'Request Body (Payload):', key: 'req', data: log.payload, color: 'text-emerald-300' },
                              { title: 'Response Body:', key: 'res', data: log.response, color: 'text-sky-300' },
                            ].map(({ title, key, data, color }) => (
                              <div key={key} className="space-y-1.5">
                                <div className="flex items-center justify-between text-xs text-slate-700 font-semibold">
                                  <span>{title}</span>
                                  <button
                                    onClick={() => handleCopy(`${log.id}-${key}`, data)}
                                    className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-700"
                                  >
                                    {copied === `${log.id}-${key}` ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                                    {copied === `${log.id}-${key}` ? 'Disalin' : 'Copy'}
                                  </button>
                                </div>
                                <pre className={`p-3 bg-slate-900 ${color} font-mono text-xs rounded-xl overflow-x-auto border border-slate-800 leading-relaxed`}>
                                  {JSON.stringify(data, null, 2)}
                                </pre>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {apiLogs.length === 0 && (
                <tr>
                  <td colSpan="7" className="px-4 py-10 text-center text-slate-400">
                    <Terminal className="w-6 h-6 mx-auto mb-2 text-slate-300" />
                    Log kosong. Mulai simulasi untuk melihat request masuk.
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
