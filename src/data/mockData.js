// ─── Initial Transactions (pre-seeded demo data) ─────────────────────────────
export const INITIAL_TRANSACTIONS = [
  {
    id: 'PAY-20260920-001',
    studentId: '2024099001',
    studentName: 'Mahasiswa Development',
    studyProgram: 'Informatika (S1)',
    billCode: 'UKT-20252-001',
    description: 'UKT Semester Genap 2025/2026',
    amount: 2500000,
    status: 'PENDING_VERIFICATION',
    paymentMethod: 'Virtual Account BNI',
    channel: 'Virtual Account (H2H VM1)',
    createdAt: '2026-09-20 22:45:12',
    updatedAt: '2026-09-20 22:47:30',
    sourceIp: '10.0.2.16',
    callbackUrl: 'http://10.0.2.16:8080/api/payment-callback',
    callbackStatus: 'WAITING_ACTION',
    initiatedBy: 'STUDENT'
  },
  {
    id: 'PAY-20260920-002',
    studentId: '20260001',
    studentName: 'Budi Santoso',
    studyProgram: 'Sistem Informasi (S1)',
    billCode: 'UKT-20252-002',
    description: 'UKT Semester Genap 2025/2026',
    amount: 2500000,
    status: 'SUCCESS',
    paymentMethod: 'QRIS',
    channel: 'Virtual Account (H2H VM1)',
    createdAt: '2026-09-20 21:18:30',
    updatedAt: '2026-09-20 21:20:04',
    sourceIp: '10.0.2.16',
    callbackUrl: 'http://10.0.2.16:8080/api/payment-callback',
    callbackStatus: 'DELIVERED_200',
    initiatedBy: 'STUDENT'
  },
  {
    id: 'PAY-20260920-003',
    studentId: '2024099042',
    studentName: 'Siti Rahmawati',
    studyProgram: 'Teknik Komputer (S1)',
    billCode: 'UKT-20252-003',
    description: 'UKT Semester Genap 2025/2026',
    amount: 3000000,
    status: 'SUCCESS',
    paymentMethod: 'Transfer Bank (BCA)',
    channel: 'Virtual Account (H2H VM1)',
    createdAt: '2026-09-20 20:05:40',
    updatedAt: '2026-09-20 20:07:15',
    sourceIp: '10.0.2.16',
    callbackUrl: 'http://10.0.2.16:8080/api/payment-callback',
    callbackStatus: 'DELIVERED_200',
    initiatedBy: 'STUDENT'
  },
  {
    id: 'PAY-20260920-004',
    studentId: '2024099088',
    studentName: 'Ahmad Fauzi',
    studyProgram: 'Informatika (S1)',
    billCode: 'PRAK-20252-01',
    description: 'Biaya Praktikum Jaringan Komputer',
    amount: 450000,
    status: 'FAILED',
    paymentMethod: 'Virtual Account Mandiri',
    channel: 'Virtual Account (H2H VM1)',
    createdAt: '2026-09-20 18:30:10',
    updatedAt: '2026-09-20 18:45:00',
    sourceIp: '10.0.2.16',
    callbackUrl: 'http://10.0.2.16:8080/api/payment-callback',
    callbackStatus: 'DELIVERED_FAILED',
    initiatedBy: 'STUDENT'
  }
];

// ─── Initial API Logs ─────────────────────────────────────────────────────────
export const INITIAL_API_LOGS = [
  {
    id: 'LOG-80001',
    timestamp: '2026-09-20 22:47:30',
    direction: 'INBOUND',
    method: 'PUT',
    endpoint: '/api/v1/payment/PAY-20260920-001/submit',
    clientIp: '10.0.2.16 (VM1 Student Browser)',
    status: 200,
    latency: '22ms',
    payload: { transaction_id: 'PAY-20260920-001', payment_method: 'Virtual Account BNI', action: 'STUDENT_SUBMITTED' },
    response: { status: 'PENDING_VERIFICATION', message: 'Awaiting admin verification.' }
  },
  {
    id: 'LOG-80000',
    timestamp: '2026-09-20 22:45:12',
    direction: 'INBOUND',
    method: 'POST',
    endpoint: '/api/v1/payment',
    clientIp: '10.0.2.16 (VM1 Akademik)',
    status: 201,
    latency: '38ms',
    payload: { student_id: '2024099001', student_name: 'Mahasiswa Development', bill_code: 'UKT-20252-001', amount: 2500000 },
    response: { transaction_id: 'PAY-20260920-001', status: 'PENDING' }
  },
  {
    id: 'LOG-79999',
    timestamp: '2026-09-20 21:20:04',
    direction: 'OUTBOUND',
    method: 'POST',
    endpoint: 'http://10.0.2.16:8080/api/payment-callback',
    clientIp: '10.0.2.18 (VM3) → 10.0.2.16 (VM1)',
    status: 200,
    latency: '28ms',
    payload: { transaction_id: 'PAY-20260920-002', student_id: '20260001', status: 'SUCCESS', academic_status: 'LUNAS' },
    response: { status: 'OK', message: 'VM1 updated student billing to LUNAS.' }
  },
  {
    id: 'LOG-79998',
    timestamp: '2026-09-20 21:18:30',
    direction: 'INBOUND',
    method: 'POST',
    endpoint: '/api/v1/payment',
    clientIp: '10.0.2.16 (VM1 Akademik)',
    status: 201,
    latency: '35ms',
    payload: { student_id: '20260001', student_name: 'Budi Santoso', amount: 2500000, bill_code: 'UKT-20252-002' },
    response: { transaction_id: 'PAY-20260920-002', status: 'PENDING' }
  }
];

// ─── Student presets for demo ─────────────────────────────────────────────────
export const STUDENT_PRESETS = [
  {
    studentId: '2024099001',
    studentName: 'Mahasiswa Development',
    studyProgram: 'Informatika (S1)',
    billCode: 'UKT-20252-001',
    amount: 2500000,
    description: 'UKT Semester Genap 2025/2026'
  },
  {
    studentId: '20260001',
    studentName: 'Budi Santoso',
    studyProgram: 'Sistem Informasi (S1)',
    billCode: 'UKT-20252-002',
    amount: 2500000,
    description: 'UKT Semester Genap 2025/2026'
  },
  {
    studentId: '2024099015',
    studentName: 'Alifia Nurul Hidayah',
    studyProgram: 'Sains Data (S1)',
    billCode: 'UKT-20252-005',
    amount: 2750000,
    description: 'UKT Semester Genap 2025/2026'
  },
  {
    studentId: '2024099077',
    studentName: 'Dion Pratama',
    studyProgram: 'Informatika (S1)',
    billCode: 'PRAK-20252-02',
    amount: 500000,
    description: 'Biaya Praktikum Cloud Computing (IaaS)'
  }
];

// ─── Payment methods available to students ────────────────────────────────────
export const PAYMENT_METHODS = [
  { id: 'va_bni', label: 'Virtual Account BNI', icon: '🏦', number: '8277-0000-1234-5678' },
  { id: 'va_mandiri', label: 'Virtual Account Mandiri', icon: '🏦', number: '8800-0000-9876-5432' },
  { id: 'va_bca', label: 'Transfer Bank (BCA)', icon: '🏦', number: '1234567890 (a.n. Kas Universitas)' },
  { id: 'qris', label: 'QRIS', icon: '📱', number: 'Scan QR di bawah' }
];

// ─── IaaS Topology Reference ──────────────────────────────────────────────────
export const IAAS_TOPOLOGY = {
  hypervisor: 'Proxmox VE 8.2',
  node: 'pve-campus-srv01',
  virtualNetwork: '10.0.2.0/24 (vmbr0)',
  vms: [
    { id: '101', name: 'VM1 — Sistem Akademik', ip: '10.0.2.16', specs: '2 vCPU • 2 GB RAM • 10 GB' },
    { id: '102', name: 'VM2 — File Server', ip: '10.0.2.17', specs: '1 vCPU • 2 GB RAM • 15 GB' },
    { id: '103', name: 'VM3 — Payment Gateway', ip: '10.0.2.18', specs: '1 vCPU • 1 GB RAM • 8 GB' }
  ]
};
