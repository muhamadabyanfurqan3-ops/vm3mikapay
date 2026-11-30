const API_BASE = (import.meta.env.VITE_AKADEMIKA_API_URL || 'https://akademika.cloudfree.my.id').replace(/\/$/, '');

// Confirm these codes against VM1's PaymentController before production use.
export const PAYMENT_METHODS = Object.freeze({
  bni: 'bni_va',
  mandiri: 'mandiri_va',
  bca: 'bca_va',
  qris: 'qris',
});

function readCookie(name) {
  const part = document.cookie.split('; ').find((item) => item.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : '';
}

async function decode(response) {
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.message || payload.errors && Object.values(payload.errors).flat().join(' ') || `Permintaan gagal (${response.status}).`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return payload;
}

async function api(path, { method = 'GET', body, csrf = false } = {}) {
  const headers = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const xsrf = readCookie('XSRF-TOKEN');
  if (xsrf && method !== 'GET') headers['X-XSRF-TOKEN'] = xsrf;
  if (csrf) {
    const csrfResponse = await fetch(`${API_BASE}/sanctum/csrf-cookie`, { credentials: 'include', headers: { Accept: 'application/json' } });
    if (!csrfResponse.ok) throw new Error('Tidak dapat menyiapkan sesi aman Akademika.');
  }
  return decode(await fetch(`${API_BASE}${path}`, {
    method,
    credentials: 'include',
    headers: { ...headers, ...(csrf ? { 'X-XSRF-TOKEN': readCookie('XSRF-TOKEN') } : {}) },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  }));
}

export const akademikaApi = {
  login: (email, password, remember = false) => api('/api/v1/auth/login', { method: 'POST', body: { email, password, remember }, csrf: true }),
  me: () => api('/api/v1/auth/me'),
  logout: () => api('/api/v1/auth/logout', { method: 'POST', csrf: true }),
  forgotPassword: (email) => api('/api/v1/auth/forgot-password', { method: 'POST', body: { email }, csrf: true }),
  resetPassword: (payload) => api('/api/v1/auth/reset-password', { method: 'POST', body: payload, csrf: true }),
  profile: () => api('/api/v1/student/profile'),
  invoices: () => api('/api/v1/invoices'),
  invoice: (id) => api(`/api/v1/invoices/${encodeURIComponent(id)}`),
  invoiceItems: (id) => api(`/api/v1/invoices/${encodeURIComponent(id)}/items`),
  payInvoice: (id, paymentMethod) => api(`/api/v1/invoices/${encodeURIComponent(id)}/pay`, { method: 'POST', body: { payment_method: paymentMethod }, csrf: true }),
  paymentStatus: (transactionId) => api(`/api/v1/payments/${encodeURIComponent(transactionId)}/status`),
};

export function unwrapResource(payload) {
  let value = payload?.data ?? payload;
  if (value?.data && !Array.isArray(value)) value = value.data;
  return value;
}

export function unwrapCollection(payload) {
  const value = unwrapResource(payload);
  if (Array.isArray(value)) return value;
  if (Array.isArray(value?.data)) return value.data;
  return [];
}
