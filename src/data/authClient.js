async function request(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.message || 'Tidak dapat menghubungi layanan akun.');
  return body;
}

export function getStudentSession() {
  return request('/api/auth/session', { method: 'GET' });
}

export function loginStudent(username, password, remember = false) {
  return request('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ username, password, remember }),
  });
}

export function requestPasswordReset(email) {
  return request('/api/auth/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export function logoutStudent() {
  return request('/api/auth/logout', { method: 'POST' });
}
