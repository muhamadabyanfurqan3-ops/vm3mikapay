import React, { useState } from 'react';
import { StatusBadge } from '../components/StatusBadge';
import { STUDENT_PRESETS } from '../data/mockData';
import { 
  PlayCircle, 
  CheckCircle2, 
  XCircle, 
  Send, 
  Terminal, 
  ArrowRight, 
  Server, 
  RefreshCw, 
  Check, 
  Copy, 
  Sparkles,
  Layers,
  Clock,
  Laptop
} from 'lucide-react';

export function SimulationView({ transactions, onAddTransaction, onUpdateTransactionStatus, onAddApiLog }) {
  // Preset selection state
  const [selectedPresetIndex, setSelectedPresetIndex] = useState(0);
  const [customStudentId, setCustomStudentId] = useState('');
  const [customStudentName, setCustomStudentName] = useState('');
  const [customAmount, setCustomAmount] = useState('2500000');
  const [customBillCode, setCustomBillCode] = useState('UKT-20252-099');
  const [isCustom, setIsCustom] = useState(false);

  // Active transaction being simulated
  const [activeTransaction, setActiveTransaction] = useState(transactions[0] || null);
  
  // Animation / simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [simulationStep, setSimulationStep] = useState(0); // 0 = idle, 1 = sending, 2 = received/settled
  const [consoleLogs, setConsoleLogs] = useState([
    {
      time: new Date().toLocaleTimeString(),
      type: 'info',
      msg: 'Simulator siap. Menunggu request pembayaran dari VM1 Sistem Akademik (10.0.2.16)...'
    }
  ]);

  const addLog = (msg, type = 'info') => {
    const time = new Date().toLocaleTimeString();
    setConsoleLogs(prev => [...prev.slice(-25), { time, type, msg }]);
  };

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(Number(val) || 0);
  };

  // Generate payload representation
  const currentStudentId = isCustom ? customStudentId || '20260001' : STUDENT_PRESETS[selectedPresetIndex].studentId;
  const currentStudentName = isCustom ? customStudentName || 'Mahasiswa Baru' : STUDENT_PRESETS[selectedPresetIndex].studentName;
  const currentAmount = isCustom ? Number(customAmount) || 2500000 : STUDENT_PRESETS[selectedPresetIndex].amount;
  const currentBillCode = isCustom ? customBillCode || 'UKT-20252' : STUDENT_PRESETS[selectedPresetIndex].billCode;
  const currentDescription = isCustom ? 'Pembayaran Tagihan Akademik' : STUDENT_PRESETS[selectedPresetIndex].description;

  const currentPayloadPreview = {
    student_id: currentStudentId,
    student_name: currentStudentName,
    bill_code: currentBillCode,
    amount: currentAmount,
    description: currentDescription,
    timestamp: new Date().toISOString()
  };

  // Handle incoming request simulation
  const handleReceiveIncomingRequest = () => {
    setIsSimulating(true);
    setSimulationStep(1);
    addLog(`[INCOMING] Request diterima dari VM1 (10.0.2.16): POST /api/v1/payment`, 'cyan');
    addLog(`Payload: ${JSON.stringify({ student_id: currentStudentId, amount: currentAmount })}`, 'dim');

    setTimeout(() => {
      // Auto-generate Transaction ID: PAY-YYYYMMDD-XXX
      const now = new Date();
      const yyyy = now.getFullYear();
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const dd = String(now.getDate()).padStart(2, '0');
      const randomSeq = String(Math.floor(Math.random() * 900) + 100);
      const newTrxId = `PAY-${yyyy}${mm}${dd}-${randomSeq}`;

      const newTrx = {
        id: newTrxId,
        studentId: currentStudentId,
        studentName: currentStudentName,
        studyProgram: "Informatika (S1)",
        billCode: currentBillCode,
        description: currentDescription,
        amount: currentAmount,
        status: "PENDING",
        channel: "Virtual Account (H2H VM1)",
        createdAt: `${yyyy}-${mm}-${dd} ${now.toLocaleTimeString()}`,
        updatedAt: `${yyyy}-${mm}-${dd} ${now.toLocaleTimeString()}`,
        sourceIp: "10.0.2.16",
        callbackUrl: "http://10.0.2.16:8080/api/payment-callback",
        callbackStatus: "WAITING_ACTION"
      };

      onAddTransaction(newTrx);
      setActiveTransaction(newTrx);

      // Add to API logs
      onAddApiLog({
        id: `LOG-${Math.floor(Math.random() * 8000) + 1000}`,
        timestamp: `${yyyy}-${mm}-${dd} ${now.toLocaleTimeString()}`,
        method: "POST",
        endpoint: "/api/v1/payment",
        clientIp: "10.0.2.16 (VM1 Akademik)",
        status: 201,
        latency: `${Math.floor(Math.random() * 20) + 25}ms`,
        payload: currentPayloadPreview,
        response: {
          code: "ORDER_CREATED",
          transaction_id: newTrxId,
          status: "PENDING",
          message: "Transaction generated in VM3. Awaiting payment action."
        }
      });

      setSimulationStep(0);
      setIsSimulating(false);
      addLog(`[SUCCESS] Transaksi baru dibuat di VM3: ${newTrxId} (Status: PENDING)`, 'success');
      addLog(`Menunggu konfirmasi pembayaran mahasiswa... Klik tombol [Simulate Success] atau [Simulate Failed].`, 'warning');
    }, 700);
  };

  // Simulate Payment Success
  const handleSimulateSuccess = () => {
    if (!activeTransaction) return;

    setIsSimulating(true);
    setSimulationStep(1);
    addLog(`[ACTION] Memproses pembayaran ${activeTransaction.id}... Validasi kredensial perbankan OK.`, 'info');

    setTimeout(() => {
      onUpdateTransactionStatus(activeTransaction.id, 'SUCCESS', 'DELIVERED_200');
      
      const updated = {
        ...activeTransaction,
        status: 'SUCCESS',
        callbackStatus: 'DELIVERED_200'
      };
      setActiveTransaction(updated);

      addLog(`[GATEWAY] Transaksi ${activeTransaction.id} berhasil (SUCCESS)!`, 'success');
      addLog(`[WEBHOOK] Mengirim callback ke VM1 Sistem Akademik: POST http://10.0.2.16:8080/api/payment-callback`, 'cyan');
      addLog(`[CALLBACK RESPONSE] 200 OK dari VM1 (10.0.2.16) ➔ Status Tagihan Akademik Diperbarui: LUNAS.`, 'success');

      const now = new Date();
      onAddApiLog({
        id: `LOG-${Math.floor(Math.random() * 8000) + 1000}`,
        timestamp: `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${now.toLocaleTimeString()}`,
        method: "POST",
        endpoint: "http://10.0.2.16:8080/api/payment-callback",
        clientIp: "10.0.2.18 (VM3) ➔ 10.0.2.16 (VM1)",
        status: 200,
        latency: "26ms",
        payload: {
          transaction_id: activeTransaction.id,
          student_id: activeTransaction.studentId,
          bill_code: activeTransaction.billCode,
          amount: activeTransaction.amount,
          status: "SUCCESS",
          academic_status: "LUNAS",
          settlement_time: now.toISOString()
        },
        response: {
          status: "OK",
          message: "Payment acknowledged. Student UKT updated to LUNAS in VM1 database."
        }
      });

      setIsSimulating(false);
      setSimulationStep(2);
    }, 900);
  };

  // Simulate Payment Failed
  const handleSimulateFailed = () => {
    if (!activeTransaction) return;

    setIsSimulating(true);
    setSimulationStep(1);
    addLog(`[ACTION] Mensimulasikan kegagalan transaksi ${activeTransaction.id}...`, 'warning');

    setTimeout(() => {
      onUpdateTransactionStatus(activeTransaction.id, 'FAILED', 'DELIVERED_FAILED');

      const updated = {
        ...activeTransaction,
        status: 'FAILED',
        callbackStatus: 'DELIVERED_FAILED'
      };
      setActiveTransaction(updated);

      addLog(`[GATEWAY] Transaksi ${activeTransaction.id} dinyatakan GAGAL (FAILED).`, 'error');
      addLog(`[WEBHOOK] Mengirim notifikasi kegagalan ke VM1 Sistem Akademik: POST http://10.0.2.16:8080/api/payment-callback`, 'cyan');
      addLog(`[CALLBACK RESPONSE] 200 OK diterima dari VM1 ➔ Status Tagihan di VM1 tetap BELUM LUNAS / GAGAL.`, 'warning');

      const now = new Date();
      onAddApiLog({
        id: `LOG-${Math.floor(Math.random() * 8000) + 1000}`,
        timestamp: `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')} ${now.toLocaleTimeString()}`,
        method: "POST",
        endpoint: "http://10.0.2.16:8080/api/payment-callback",
        clientIp: "10.0.2.18 (VM3) ➔ 10.0.2.16 (VM1)",
        status: 200,
        latency: "32ms",
        payload: {
          transaction_id: activeTransaction.id,
          student_id: activeTransaction.studentId,
          bill_code: activeTransaction.billCode,
          status: "FAILED",
          reason: "SIMULATED_PAYMENT_FAILURE",
          time: now.toISOString()
        },
        response: {
          status: "OK",
          message: "Failure recorded in VM1."
        }
      });

      setIsSimulating(false);
      setSimulationStep(2);
    }, 900);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Simulasi Pembayaran (VM1 ⇄ VM3 Demo)
          </h1>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            IaaS Live Simulator
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Demonstrasi komunikasi API antar-VM: Sistem Akademik (<span className="font-mono text-slate-700">10.0.2.16</span>) mengirim request pembayaran ke Gateway (<span className="font-mono text-slate-700">10.0.2.18</span>).
        </p>
      </div>

      {/* Network Architecture Flow Visualization */}
      <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
          <span>ALUR KOMUNIKASI ANTAR-VM (PROXMOX VIRTUAL NETWORK 10.0.2.0/24)</span>
          <span className="font-mono text-[11px] text-slate-500">Bridge vmbr0</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center relative">
          {/* Node 1: VM1 */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center relative">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-2 shadow-xs">
              <Laptop className="w-5 h-5 text-sky-400" />
            </div>
            <div className="font-bold text-sm text-slate-900">VM1 — Sistem Akademik</div>
            <div className="text-xs font-mono text-slate-500 mt-0.5">10.0.2.16</div>
            <div className="mt-2 text-[11px] text-slate-600 bg-white py-1 px-2 rounded border border-slate-200">
              Mahasiswa klik <span className="font-semibold text-slate-800">"Bayar Sekarang"</span>
            </div>
          </div>

          {/* Flow Indicator in Middle */}
          <div className="flex flex-col items-center justify-center py-2 px-3 text-center">
            <div className="text-xs font-semibold text-slate-600 mb-1 flex items-center gap-1.5">
              <span>POST /payment</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </div>

            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden my-1">
              <div className={`h-full bg-emerald-500 transition-all duration-500 ${
                isSimulating ? 'w-full animate-pulse' : 'w-2/3'
              }`} />
            </div>

            <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
              <ArrowRight className="w-3 h-3 text-slate-400 rotate-180" />
              <span>Callback Webhook: Status <strong className="text-emerald-700">LUNAS</strong></span>
            </div>
          </div>

          {/* Node 2: VM3 */}
          <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-200 text-center relative shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center mx-auto mb-2 shadow-xs">
              <Server className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="font-bold text-sm text-slate-900">VM3 — Payment Gateway</div>
            <div className="text-xs font-mono text-slate-600 mt-0.5 font-medium">10.0.2.18 (Simulator)</div>
            <div className="mt-2 text-[11px] text-emerald-800 bg-emerald-100/70 py-1 px-2 rounded border border-emerald-200">
              Memproses & mengembalikan status
            </div>
          </div>
        </div>
      </div>

      {/* Main Simulation Workspace Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 5 cols: Request Generator from VM1 */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <span>1. Simulasi Request Masuk dari VM1</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Pilih data mahasiswa untuk tagihan UKT</p>
              </div>
              <span className="text-[11px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium">
                10.0.2.16
              </span>
            </div>

            {/* Preset Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                Pilih Preset Tagihan Mahasiswa:
              </label>
              <div className="grid grid-cols-1 gap-2">
                {STUDENT_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.studentId}
                    type="button"
                    onClick={() => {
                      setSelectedPresetIndex(idx);
                      setIsCustom(false);
                    }}
                    className={`p-3 rounded-xl text-left border text-xs transition-all ${
                      !isCustom && selectedPresetIndex === idx
                        ? 'border-slate-900 bg-slate-900 text-white shadow-xs'
                        : 'border-slate-200 hover:border-slate-300 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center justify-between font-semibold">
                      <span>{preset.studentName}</span>
                      <span className={!isCustom && selectedPresetIndex === idx ? 'text-emerald-300 font-mono' : 'text-slate-900 font-mono'}>
                        {formatRupiah(preset.amount)}
                      </span>
                    </div>
                    <div className={`mt-0.5 text-[11px] ${!isCustom && selectedPresetIndex === idx ? 'text-slate-300 font-mono' : 'text-slate-500 font-mono'}`}>
                      NIM: {preset.studentId} • {preset.studyProgram}
                    </div>
                    <div className={`text-[11px] truncate mt-1 ${!isCustom && selectedPresetIndex === idx ? 'text-slate-300' : 'text-slate-500'}`}>
                      {preset.description}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* JSON Payload Preview */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-slate-600">
                <span className="font-semibold flex items-center gap-1.5">
                  <Terminal className="w-3.5 h-3.5 text-slate-500" />
                  Payload JSON Masuk (VM1 ➔ VM3):
                </span>
                <span className="text-[10px] font-mono text-emerald-600 font-medium">application/json</span>
              </div>

              <pre className="p-3 bg-slate-900 text-emerald-400 font-mono text-xs rounded-xl overflow-x-auto leading-relaxed border border-slate-800">
                {JSON.stringify({
                  student_id: currentStudentId,
                  student_name: currentStudentName,
                  bill_code: currentBillCode,
                  amount: currentAmount,
                  description: currentDescription
                }, null, 2)}
              </pre>
            </div>

            {/* Trigger Button */}
            <button
              onClick={handleReceiveIncomingRequest}
              disabled={isSimulating}
              className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs disabled:opacity-50"
            >
              <Send className="w-4 h-4 text-emerald-400" />
              <span>Kirim Request dari VM1 & Generate Transaksi</span>
            </button>
          </div>
        </div>

        {/* Right 7 cols: Payment Processing & Action Buttons */}
        <div className="lg:col-span-7 space-y-4">
          {/* Active Transaction Card */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  2. Status Pemrosesan Transaksi di VM3
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">Kontrol status dan eksekusi callback webhook ke VM1</p>
              </div>
              {activeTransaction && (
                <StatusBadge status={activeTransaction.status} size="md" />
              )}
            </div>

            {activeTransaction ? (
              <div className="space-y-4">
                {/* Transaction Detail Card */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Transaction ID</div>
                      <div className="text-base font-mono font-bold text-slate-900 mt-0.5">
                        {activeTransaction.id}
                      </div>
                    </div>
                    <div className="sm:text-right">
                      <div className="text-[11px] uppercase tracking-wider text-slate-400 font-medium">Nominal Pembayaran</div>
                      <div className="text-xl font-bold text-slate-900 mt-0.5 font-mono">
                        {formatRupiah(activeTransaction.amount)}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-2 border-t border-slate-200/60 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[11px]">Mahasiswa:</span>
                      <span className="font-medium text-slate-800">{activeTransaction.studentName}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">NIM:</span>
                      <span className="font-mono text-slate-800">{activeTransaction.studentId}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[11px]">Waktu Masuk:</span>
                      <span className="text-slate-600 font-mono text-[11px]">{activeTransaction.createdAt}</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-xs flex items-center justify-between">
                    <span className="text-slate-500 font-mono text-[11px]">
                      Target VM1: {activeTransaction.callbackUrl}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-700">
                      {activeTransaction.callbackStatus}
                    </span>
                  </div>
                </div>

                {/* Simulation Action Buttons */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-700">
                    Aksi Simulasi Pembayaran:
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={handleSimulateSuccess}
                      disabled={isSimulating || activeTransaction.status === 'SUCCESS'}
                      className="py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>[ Simulate Success ]</span>
                    </button>

                    <button
                      onClick={handleSimulateFailed}
                      disabled={isSimulating || activeTransaction.status === 'FAILED'}
                      className="py-3 px-4 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl flex items-center justify-center gap-2 transition-all shadow-xs hover:shadow disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <XCircle className="w-4 h-4" />
                      <span>[ Simulate Failed ]</span>
                    </button>
                  </div>

                  <p className="text-[11px] text-slate-500 mt-1">
                    * Klik <span className="font-medium text-emerald-700">Simulate Success</span> untuk mengubah status menjadi SUCCESS dan mengirim callback <span className="font-semibold text-slate-700">"Status: LUNAS"</span> ke VM1 Sistem Akademik.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-sm">
                Belum ada transaksi aktif. Klik "Kirim Request dari VM1" di panel kiri.
              </div>
            )}
          </div>

          {/* Live Simulator Console / Terminal Log */}
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-xs space-y-2">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-slate-700" />
                <span className="text-xs font-semibold text-slate-900">Console Log Inter-VM Communication</span>
              </div>
              <button
                onClick={() => setConsoleLogs([{ time: new Date().toLocaleTimeString(), type: 'info', msg: 'Console dibersihkan.' }])}
                className="text-[11px] text-slate-400 hover:text-slate-700"
              >
                Clear Log
              </button>
            </div>

            <div className="bg-slate-950 text-slate-200 p-3.5 rounded-xl font-mono text-xs max-h-56 overflow-y-auto space-y-1.5 border border-slate-900">
              {consoleLogs.map((log, i) => {
                let colorClass = 'text-slate-300';
                if (log.type === 'cyan') colorClass = 'text-cyan-400 font-medium';
                if (log.type === 'success') colorClass = 'text-emerald-400 font-semibold';
                if (log.type === 'warning') colorClass = 'text-amber-400 font-medium';
                if (log.type === 'error') colorClass = 'text-rose-400 font-semibold';
                if (log.type === 'dim') colorClass = 'text-slate-500 text-[11px]';

                return (
                  <div key={i} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-slate-500 text-[10px] shrink-0 font-sans">{log.time}</span>
                    <span className={colorClass}>{log.msg}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
