import React, { useState } from 'react';
import { Server, Globe, Cpu, HardDrive, Wifi, Shield, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';
import { IAAS_TOPOLOGY } from '../data/mockData';

export function SettingsView() {
  const [pingStatus, setPingStatus] = useState({
    vm1: 'OK (0.8ms)',
    vm2: 'OK (0.9ms)'
  });
  const [isPinging, setIsPinging] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [settings, setSettings] = useState({
    vm3Ip: '10.0.2.18',
    vm3Port: '3000',
    vm1CallbackUrl: 'http://10.0.2.16:8080/api/payment-callback',
    timeoutMs: '5000',
    autoCallback: true,
    cloudflareTunnel: 'https://payment-demo.kampus.ac.id'
  });

  const handlePing = () => {
    setIsPinging(true);
    setTimeout(() => {
      setPingStatus({
        vm1: `${(Math.random() * 0.4 + 0.6).toFixed(2)}ms (OK)`,
        vm2: `${(Math.random() * 0.4 + 0.7).toFixed(2)}ms (OK)`
      });
      setIsPinging(false);
    }, 500);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Pengaturan Node VM3 & Infrastruktur IaaS
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Konfigurasi alamat IP virtual network, endpoint webhook VM1 Sistem Akademik, dan parameter gateway.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Network & Inter-VM Settings Card */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Alamat IP & Jaringan Virtual (IaaS)</h2>
              <p className="text-xs text-slate-500">Virtual bridge vmbr0 pada Proxmox Hypervisor</p>
            </div>
            <span className="text-[11px] font-mono bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded font-medium">
              Subnet: 10.0.2.0/24
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                IP Address VM3 (Payment Gateway):
              </label>
              <input
                type="text"
                value={settings.vm3Ip}
                onChange={(e) => setSettings({ ...settings, vm3Ip: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Port Layanan Web:
              </label>
              <input
                type="text"
                value={settings.vm3Port}
                onChange={(e) => setSettings({ ...settings, vm3Port: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-semibold text-slate-700 block mb-1">
                Target Endpoint Callback ke VM1 Sistem Akademik:
              </label>
              <input
                type="text"
                value={settings.vm1CallbackUrl}
                onChange={(e) => setSettings({ ...settings, vm1CallbackUrl: e.target.value })}
                className="w-full px-3 py-2 text-xs font-mono bg-slate-50 border border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-slate-400"
              />
              <p className="text-[11px] text-slate-400 mt-1">
                URL ini dipanggil saat simulasi sukses / gagal untuk mengubah status tagihan mahasiswa di VM1.
              </p>
            </div>
          </div>
        </div>

        {/* Proxmox Node & Ping Diagnostics */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Uji Konektivitas Antar-VM (Ping Diagnostic)</h2>
              <p className="text-xs text-slate-500">Memeriksa throughput jaringan virtual internal</p>
            </div>
            <button
              type="button"
              onClick={handlePing}
              disabled={isPinging}
              className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isPinging ? 'animate-spin' : ''}`} />
              <span>{isPinging ? 'Pinging...' : 'Uji Ping VM'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-slate-900">VM1 — Sistem Akademik</div>
                <div className="text-[11px] font-mono text-slate-500">10.0.2.16</div>
              </div>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                {pingStatus.vm1}
              </span>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <div className="font-semibold text-xs text-slate-900">VM2 — File Server (Nextcloud)</div>
                <div className="text-[11px] font-mono text-slate-500">10.0.2.17</div>
              </div>
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                {pingStatus.vm2}
              </span>
            </div>
          </div>
        </div>

        {/* Cloudflare Tunnel Note */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
            <Globe className="w-4 h-4 text-sky-600" />
            <span>Akses Internet Publik via Cloudflare Tunnel</span>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Sesuai skema cloud kampus, interface web VM3 dapat diekspos ke publik menggunakan <strong>Cloudflare Tunnel</strong> untuk kebutuhan presentasi demo tanpa perlu membuka port database atau SSH ke publik.
          </p>
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
            <span className="font-mono text-slate-600">{settings.cloudflareTunnel}</span>
            <span className="text-[10px] font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded">
              Tunnel Standby
            </span>
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            Simpan Konfigurasi
          </button>
          {savedSuccess && (
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Pengaturan berhasil disimpan!
            </span>
          )}
        </div>
      </form>
    </div>
  );
}
