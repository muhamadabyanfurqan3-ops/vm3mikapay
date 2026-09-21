import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { INITIAL_TRANSACTIONS, INITIAL_API_LOGS, STUDENT_PRESETS } from './mockData';

const StoreContext = createContext(null);

// Shared counter for sequential transaction IDs
let trxCounter = 100;

function generateTrxId() {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const seq = String(++trxCounter).padStart(3, '0');
  return `PAY-${yyyy}${mm}${dd}-${seq}`;
}

function generateLogId() {
  return `LOG-${Math.floor(Math.random() * 90000) + 10000}`;
}

function nowTimestamp() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')} ${d.toLocaleTimeString()}`;
}

export function StoreProvider({ children }) {
  const [transactions, setTransactions] = useState(() => {
    try {
      const s = localStorage.getItem('vm3_trx_v2');
      return s ? JSON.parse(s) : INITIAL_TRANSACTIONS;
    } catch { return INITIAL_TRANSACTIONS; }
  });

  const [apiLogs, setApiLogs] = useState(() => {
    try {
      const s = localStorage.getItem('vm3_logs_v2');
      return s ? JSON.parse(s) : INITIAL_API_LOGS;
    } catch { return INITIAL_API_LOGS; }
  });

  const [toasts, setToasts] = useState([]);

  // Persist to localStorage
  useEffect(() => {
    localStorage.setItem('vm3_trx_v2', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('vm3_logs_v2', JSON.stringify(apiLogs));
  }, [apiLogs]);

  const addToast = useCallback((title, message, type = 'info') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addLog = useCallback((logData) => {
    const newLog = {
      id: generateLogId(),
      timestamp: nowTimestamp(),
      ...logData
    };
    setApiLogs(prev => [newLog, ...prev.slice(0, 49)]);
    return newLog;
  }, []);

  // Student: initiates "Bayar Sekarang" — creates PENDING transaction
  const studentInitiatePayment = useCallback((studentId, preset) => {
    const trxId = generateTrxId();
    const ts = nowTimestamp();

    const newTrx = {
      id: trxId,
      studentId: preset.studentId,
      studentName: preset.studentName,
      studyProgram: preset.studyProgram,
      billCode: preset.billCode,
      description: preset.description,
      amount: preset.amount,
      status: 'PENDING',
      paymentMethod: null,
      channel: 'Virtual Account (H2H VM1)',
      createdAt: ts,
      updatedAt: ts,
      sourceIp: '10.0.2.16',
      callbackUrl: 'http://10.0.2.16:8080/api/payment-callback',
      callbackStatus: 'WAITING_ACTION',
      initiatedBy: 'STUDENT'
    };

    setTransactions(prev => [newTrx, ...prev]);

    // Log: incoming request from VM1
    addLog({
      direction: 'INBOUND',
      method: 'POST',
      endpoint: '/api/v1/payment',
      clientIp: '10.0.2.16 (VM1 Akademik)',
      status: 201,
      latency: `${Math.floor(Math.random() * 20) + 30}ms`,
      payload: {
        student_id: preset.studentId,
        student_name: preset.studentName,
        bill_code: preset.billCode,
        amount: preset.amount,
        description: preset.description,
        callback_url: 'http://10.0.2.16:8080/api/payment-callback'
      },
      response: {
        transaction_id: trxId,
        status: 'PENDING',
        message: 'Payment order created. Awaiting student settlement.'
      }
    });

    addToast('Request Dikirim ke VM3', `Transaksi ${trxId} dibuat. Status: PENDING`, 'info');
    return trxId;
  }, [addLog, addToast]);

  // Student: picks payment method and submits "Simulasi Bayar" → PENDING_VERIFICATION
  const studentSubmitPayment = useCallback((trxId, method) => {
    const ts = nowTimestamp();
    setTransactions(prev => prev.map(t =>
      t.id === trxId
        ? { ...t, status: 'PENDING_VERIFICATION', paymentMethod: method, updatedAt: ts }
        : t
    ));

    addLog({
      direction: 'INBOUND',
      method: 'PUT',
      endpoint: `/api/v1/payment/${trxId}/submit`,
      clientIp: '10.0.2.16 (VM1 Student Browser)',
      status: 200,
      latency: `${Math.floor(Math.random() * 10) + 20}ms`,
      payload: {
        transaction_id: trxId,
        payment_method: method,
        action: 'STUDENT_SUBMITTED'
      },
      response: {
        status: 'PENDING_VERIFICATION',
        message: 'Payment submitted. Awaiting admin verification.'
      }
    });

    addToast('Pembayaran Terkirim', 'Menunggu verifikasi admin. Harap tunggu...', 'info');
  }, [addLog, addToast]);

  // Admin: simulate success
  const adminSimulateSuccess = useCallback((trxId) => {
    const ts = nowTimestamp();
    let trx = null;
    setTransactions(prev => prev.map(t => {
      if (t.id === trxId) {
        trx = { ...t, status: 'SUCCESS', callbackStatus: 'DELIVERED_200', updatedAt: ts };
        return trx;
      }
      return t;
    }));

    setTimeout(() => {
      addLog({
        direction: 'OUTBOUND',
        method: 'POST',
        endpoint: 'http://10.0.2.16:8080/api/payment-callback',
        clientIp: '10.0.2.18 (VM3) → 10.0.2.16 (VM1)',
        status: 200,
        latency: `${Math.floor(Math.random() * 15) + 22}ms`,
        payload: {
          transaction_id: trxId,
          student_id: trx?.studentId,
          bill_code: trx?.billCode,
          amount: trx?.amount,
          status: 'SUCCESS',
          academic_status: 'LUNAS',
          settlement_time: ts
        },
        response: { status: 'OK', message: 'VM1 updated student billing to LUNAS.' }
      });

      addToast('Simulasi Sukses', `Callback dikirim ke VM1 → Status Tagihan Mahasiswa: LUNAS`, 'success');
    }, 600);
  }, [addLog, addToast]);

  // Admin: simulate failed
  const adminSimulateFailed = useCallback((trxId) => {
    const ts = nowTimestamp();
    let trx = null;
    setTransactions(prev => prev.map(t => {
      if (t.id === trxId) {
        trx = { ...t, status: 'FAILED', callbackStatus: 'DELIVERED_FAILED', updatedAt: ts };
        return trx;
      }
      return t;
    }));

    setTimeout(() => {
      addLog({
        direction: 'OUTBOUND',
        method: 'POST',
        endpoint: 'http://10.0.2.16:8080/api/payment-callback',
        clientIp: '10.0.2.18 (VM3) → 10.0.2.16 (VM1)',
        status: 200,
        latency: `${Math.floor(Math.random() * 15) + 25}ms`,
        payload: {
          transaction_id: trxId,
          student_id: trx?.studentId,
          status: 'FAILED',
          reason: 'SIMULATED_FAILURE',
          time: ts
        },
        response: { status: 'OK', message: 'VM1 notified of payment failure.' }
      });

      addToast('Simulasi Gagal', `Transaksi ${trxId} dinyatakan GAGAL. Mahasiswa perlu bayar ulang.`, 'error');
    }, 600);
  }, [addLog, addToast]);

  const resetAllData = useCallback(() => {
    setTransactions(INITIAL_TRANSACTIONS);
    setApiLogs(INITIAL_API_LOGS);
    localStorage.removeItem('vm3_trx_v2');
    localStorage.removeItem('vm3_logs_v2');
    addToast('Data Direset', 'Semua data dikembalikan ke kondisi awal demo.', 'info');
  }, [addToast]);

  const clearApiLogs = useCallback(() => {
    setApiLogs([]);
    addToast('Log Dibersihkan', 'API log berhasil dikosongkan.', 'info');
  }, [addToast]);

  return (
    <StoreContext.Provider value={{
      transactions,
      apiLogs,
      toasts,
      removeToast,
      studentInitiatePayment,
      studentSubmitPayment,
      adminSimulateSuccess,
      adminSimulateFailed,
      resetAllData,
      clearApiLogs,
      addToast
    }}>
      {children}
    </StoreContext.Provider>
  );
}

export const useStore = () => {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be inside StoreProvider');
  return ctx;
};
