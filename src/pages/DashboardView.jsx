import React from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { 
  CreditCard, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ArrowRight, 
  Server, 
  Cpu, 
  HardDrive, 
  Activity, 
  ArrowUpRight,
  ExternalLink,
  ShieldCheck,
  Zap,
  Globe
} from 'lucide-react';

export function DashboardView({ transactions, onNavigateToSimulation, onNavigateToTransactions, onOpenDetail }) {
  // Compute Stats
  const totalCount = transactions.length;
  const successCount = transactions.filter(t => t.status === 'SUCCESS').length;
  const pendingCount = transactions.filter(t => t.status === 'PENDING').length;
  const failedCount = transactions.filter(t => t.status === 'FAILED').length;

  const totalVolume = transactions
    .filter(t => t.status === 'SUCCESS')
    .reduce((acc, curr) => acc + (curr.amount || 0), 0);

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header section matching VM1 Selamat Malam header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Payment Gateway — VM3
            </h1>
            <StatusBadge status="ACTIVE" size="sm" />
          </div>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-2">
            <span>IP: <span className="font-mono text-slate-700 font-medium">10.0.2.18:3000</span></span>
            <span>•</span>
            <span>Proxmox IaaS Virtual Network (10.0.2.0/24)</span>
            <span>•</span>
            <span className="text-emerald-600 font-medium">Connected to VM1 (10.0.2.16)</span>
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={onNavigateToSimulation}
            className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-xl transition-all shadow-xs hover:shadow"
          >
            <Zap className="w-4 h-4 text-emerald-400" />
            <span>Buka Simulasi Demo</span>
            <ArrowRight className="w-4 h-4 ml-0.5" />
          </button>
        </div>
      </div>

      {/* Banner Card matching "Periode Akademik Aktif" card */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
            <Server className="w-5 h-5 text-slate-800" />
          </div>
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Infrastruktur Kampus Berbasis IaaS (Proxmox VE)
            </div>
            <div className="text-base font-bold text-slate-900 mt-0.5">
              VM3 Payment Gateway Simulator Aktif
            </div>
            <p className="text-xs text-slate-500 mt-1 max-w-2xl">
              Node ini menerima request pembayaran <span className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-800 font-medium">POST /payment</span> dari VM1 Sistem Akademik (<span className="font-mono text-slate-700">10.0.2.16</span>), mencatat transaksi, dan mengirim response callback webhook secara terisolasi.
            </p>
          </div>
        </div>

        <button
          onClick={onNavigateToSimulation}
          className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors whitespace-nowrap self-start md:self-center"
        >
          <span>Uji Simulasi Pembayaran</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4 Stat Summary Cards matching the screenshot */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Transaksi */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="uppercase tracking-wider">TOTAL TRANSAKSI</span>
            <CreditCard className="w-4 h-4 text-slate-400" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-bold text-slate-900 tracking-tight">
              {totalCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Vol. Berhasil: <span className="font-semibold text-slate-700">{formatRupiah(totalVolume)}</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Virtual Account H2H</span>
            <span className="font-mono">VM1 ⇄ VM3</span>
          </div>
        </div>

        {/* Card 2: Transaksi Sukses */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="uppercase tracking-wider">TRANSAKSI SUKSES</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-bold text-emerald-600 tracking-tight">
              {successCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Status di VM1: <span className="font-semibold text-emerald-700">LUNAS</span>
            </div>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Callback terkirim</span>
            <span className="text-emerald-600 font-medium">200 OK</span>
          </div>
        </div>

        {/* Card 3: Transaksi Pending */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="uppercase tracking-wider">MENUNGGU (PENDING)</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-bold text-amber-600 tracking-tight">
              {pendingCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Perlu tindakan simulasi demo
            </div>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Menunggu pembayaran</span>
            <span className="text-amber-600 font-medium">Awaiting Action</span>
          </div>
        </div>

        {/* Card 4: Transaksi Gagal */}
        <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs flex flex-col justify-between hover:border-slate-300 transition-colors">
          <div className="flex items-center justify-between text-xs font-medium text-slate-500">
            <span className="uppercase tracking-wider">TRANSAKSI GAGAL</span>
            <AlertCircle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="my-3">
            <div className="text-3xl font-bold text-slate-700 tracking-tight">
              {failedCount}
            </div>
            <div className="text-xs text-slate-500 mt-1">
              Ditolak / Kedaluwarsa
            </div>
          </div>
          <div className="text-[11px] text-slate-400 border-t border-slate-100 pt-2 flex items-center justify-between">
            <span>Callback Failure</span>
            <span className="text-rose-600 font-medium">Rejected/Expired</span>
          </div>
        </div>
      </div>

      {/* Main Bottom Grid: Recent Transactions (Left) + IaaS Node Topology (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Tabel Transaksi Terbaru */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Transaksi Terbaru</h2>
              <p className="text-xs text-slate-500">Daftar tagihan yang masuk dari VM1 Sistem Akademik</p>
            </div>
            <button
              onClick={onNavigateToTransactions}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1"
            >
              <span>Semua Transaksi</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="bg-white border border-slate-200/90 rounded-2xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 font-semibold text-xs">
                  <tr>
                    <th className="px-4 py-3">Transaction ID</th>
                    <th className="px-4 py-3">Mahasiswa & NIM</th>
                    <th className="px-4 py-3">Nominal</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentTransactions.map((trx) => (
                    <tr key={trx.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-slate-900">
                        {trx.id}
                        <div className="text-[11px] text-slate-400 font-sans">{trx.createdAt}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-900">{trx.studentName}</div>
                        <div className="text-xs text-slate-500 font-mono">{trx.studentId} • {trx.billCode}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">
                          {formatRupiah(trx.amount)}
                        </div>
                        <div className="text-[11px] text-slate-400 truncate max-w-[140px]">
                          {trx.description}
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={trx.status} size="sm" />
                      </td>
                      <td className="px-4 py-3.5 text-right">
                        <button
                          onClick={() => onOpenDetail(trx)}
                          className="px-2.5 py-1 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
                        >
                          Detail
                        </button>
                      </td>
                    </tr>
                  ))}
                  {recentTransactions.length === 0 && (
                    <tr>
                      <td colSpan="5" className="px-4 py-8 text-center text-slate-400 text-sm">
                        Belum ada transaksi. Buka tab Simulasi untuk membuat transaksi baru.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Topologi IaaS & Resource VM3 */}
        <div className="space-y-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Spesifikasi & Topologi IaaS</h2>
            <p className="text-xs text-slate-500">Resource isolation di atas Proxmox VE</p>
          </div>

          {/* VM3 Resource Spec Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-slate-700" />
                <span className="font-semibold text-sm text-slate-900">Resource VM3 (Payment)</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-medium">
                QEMU VM #103
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-slate-400 font-medium flex items-center gap-1.5 mb-1">
                  <Cpu className="w-3.5 h-3.5 text-slate-600" /> vCPU
                </div>
                <div className="font-bold text-slate-800 text-sm">1 Core</div>
                <div className="text-[11px] text-slate-400">Host Passthrough</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-slate-400 font-medium flex items-center gap-1.5 mb-1">
                  <Activity className="w-3.5 h-3.5 text-slate-600" /> RAM
                </div>
                <div className="font-bold text-slate-800 text-sm">1024 MB</div>
                <div className="text-[11px] text-slate-400">1 GB Dedicated</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-slate-400 font-medium flex items-center gap-1.5 mb-1">
                  <HardDrive className="w-3.5 h-3.5 text-slate-600" /> Storage
                </div>
                <div className="font-bold text-slate-800 text-sm">8 GB</div>
                <div className="text-[11px] text-slate-400">VirtIO SCSI</div>
              </div>

              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                <div className="text-slate-400 font-medium flex items-center gap-1.5 mb-1">
                  <Globe className="w-3.5 h-3.5 text-slate-600" /> Network
                </div>
                <div className="font-bold text-slate-800 text-sm">10.0.2.18</div>
                <div className="text-[11px] text-slate-400">Bridge vmbr0</div>
              </div>
            </div>
          </div>

          {/* Inter-VM Network Status */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Status Koneksi Antar-VM (10.0.2.0/24)
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <div>
                    <div className="font-medium text-slate-900">VM1 — Sistem Akademik</div>
                    <div className="text-[11px] font-mono text-slate-500">10.0.2.16 (Port 80/8080)</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                  0.8ms (OK)
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  <div>
                    <div className="font-medium text-slate-900">VM2 — File Server</div>
                    <div className="text-[11px] font-mono text-slate-500">10.0.2.17 (Nextcloud/NFS)</div>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                  0.9ms (OK)
                </span>
              </div>

              <div className="flex items-center justify-between p-2 rounded-xl bg-emerald-50/40 border border-emerald-200/60">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
                  <div>
                    <div className="font-semibold text-slate-900">VM3 — Payment Gateway</div>
                    <div className="text-[11px] font-mono text-slate-600">10.0.2.18 (This Simulator)</div>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded">
                  HOST
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
