import React, { useState } from 'react';
import { useStore } from '../../data/store';
import { IAAS_TOPOLOGY } from '../../data/mockData';
import { Server, RefreshCw, CheckCircle2, Globe, Cpu, HardDrive, Activity } from 'lucide-react';

export function AdminSettingsPage() {
  const { resetAllData } = useStore();
  const [pingStatus, setPingStatus] = useState({ '10.0.2.16': 'OK (0.8ms)', '10.0.2.17': 'OK (0.9ms)' });
  const [isPinging, setIsPinging] = useState(false);
  const [saved, setSaved] = useState(false);

  const [cfg, setCfg] = useState({
    vm3Ip: '10.0.2.18',
    vm3Port: '3000',
    vm1Callback: 'http://10.0.2.16:8080/api/payment-callback',
    gateway: '10.0.2.1',
    subnet: '10.0.2.0/24',
    cloudflareTunnel: 'https://payment-demo.kampus.ac.id'
  });

  const handlePing = () => {
    setIsPinging(true);
    setTimeout(() => {
      setPingStatus({
        '10.0.2.16': `OK (${(Math.random() * 0.4 + 0.6).toFixed(2)}ms)`,
        '10.0.2.17': `OK (${(Math.random() * 0.4 + 0.7).toFixed(2)}ms)`
      });
      setIsPinging(false);
    }, 600);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Pengaturan VM3 & IaaS</h1>
        <p className="text-sm text-slate-500 mt-0.5">Konfigurasi jaringan virtual, endpoint VM1, dan parameter payment gateway.</p>
      </div>

      <form onSubmit={handleSave} className="space-y-5">
        {/* Network Config */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Server className="w-4 h-4 text-slate-600" /> Konfigurasi Jaringan Virtual
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">Virtual bridge vmbr0 pada Proxmox Hypervisor</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { label: 'IP Address VM3 (Payment Gateway)', key: 'vm3Ip' },
              { label: 'Port Layanan Web', key: 'vm3Port' },
              { label: 'Subnet Jaringan Virtual', key: 'subnet' },
              { label: 'Default Gateway', key: 'gateway' },
            ].map(({ label, key }) => (
              <div key={key}>
                <label className="text-xs font-semibold text-slate-700 block mb-1">{label}:</label>
                <input
                  type="text"
                  value={cfg[key]}
                  onChange={(e) => setCfg({ ...cfg, [key]: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
                />
              </div>
            ))}
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">Callback Endpoint VM1 Sistem Akademik:</label>
              <input
                type="text"
                value={cfg.vm1Callback}
                onChange={(e) => setCfg({ ...cfg, vm1Callback: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>
          </div>
        </div>

        {/* Topology overview */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Uji Konektivitas Antar-VM (Ping)</h2>
            <button
              type="button"
              onClick={handlePing}
              disabled={isPinging}
              className="px-3 py-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
              {isPinging ? 'Pinging...' : 'Uji Ping'}
            </button>
          </div>
          <div className="grid sm:grid-cols-2 gap-3">
            {IAAS_TOPOLOGY.vms.slice(0, 2).map((vm) => (
              <div key={vm.ip} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{vm.name}</div>
                  <div className="font-mono text-slate-500 text-[11px]">{vm.ip} • {vm.specs}</div>
                </div>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                  {pingStatus[vm.ip] || '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Cloudflare Tunnel */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Globe className="w-4 h-4 text-sky-600" /> Akses Publik via Cloudflare Tunnel
          </h2>
          <p className="text-xs text-slate-600">Ekspos interface web VM3 ke internet tanpa membuka port database/SSH.</p>
          <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
            <input
              type="text"
              value={cfg.cloudflareTunnel}
              onChange={(e) => setCfg({ ...cfg, cloudflareTunnel: e.target.value })}
              className="flex-1 bg-transparent font-mono text-slate-700 focus:outline-none"
            />
            <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded whitespace-nowrap">Tunnel Standby</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
          >
            Simpan Konfigurasi
          </button>
          {saved && (
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Tersimpan!
            </span>
          )}
          <button
            type="button"
            onClick={resetAllData}
            className="px-4 py-2.5 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition-colors cursor-pointer ml-auto"
          >
            Reset Semua Data Demo
          </button>
        </div>
      </form>
    </div>
  );
}
