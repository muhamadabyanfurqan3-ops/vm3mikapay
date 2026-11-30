import { createServer } from 'node:http';
import { randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

if (process.env.NODE_ENV === 'production') {
  throw new Error('Demo accounts are disabled in production.');
}

const scrypt = promisify(scryptCb);
const PORT = 3001;
const COOKIE_NAME = 'mikapay_demo_session';
const SESSION_TTL = 8 * 60 * 60 * 1000;
const REMEMBERED_SESSION_TTL = 30 * 24 * 60 * 60 * 1000;
const sessions = new Map();

// Development-only accounts. Passwords are stored as salted scrypt hashes,
// never sent to the browser and never included in the production bundle.
const accounts = [
  {
    username: 'demo.student@academic.test',
    salt: '08799512db8bdc432c1bc4f5b12707d4',
    hash: '36fd3b8d5e92a9c742c800e58e3f66ad8e9a8eb2f4f052407cdcc434bfd878b610d1364ebf85e215594870e482fd3f4db8b09ffdceac580874b3ec311eb21acc',
    role: 'student',
    profile: {
      studentId: 'DEMO-2026001',
      studentName: 'Mahasiswa Demo',
      studyProgram: 'Informatika (S1)',
      billCode: 'UKT-20261-DEMO',
      amount: 5000000,
      description: 'UKT Semester Ganjil 2026/2027 (Demo)',
    },
  },
  {
    username: 'admin1@gmail.com',
    salt: '31f4e4b765008871e9ba64299bd33cc6',
    hash: '05cda20f7c986e90da01f6eef25bdef1d5e5fb99c8268bd86c1f04eb8d50a6cc0c2912ad4a091387895152eda4df0e85a19d61a91229b6fb5593c86c428dcb3a',
    role: 'admin',
    profile: { name: 'Admin Demo' },
  },
];

function sendJson(res, status, data, extraHeaders = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extraHeaders });
  res.end(JSON.stringify(data));
}

function readCookie(req) {
  const cookies = req.headers.cookie || '';
  const entry = cookies.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${COOKIE_NAME}=`));
  return entry ? decodeURIComponent(entry.slice(COOKIE_NAME.length + 1)) : null;
}

function getSession(req) {
  const token = readCookie(req);
  if (!token) return null;
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }
  return session;
}

async function readJson(req) {
  let data = '';
  for await (const chunk of req) {
    data += chunk;
    if (data.length > 8192) throw new Error('Request terlalu besar.');
  }
  return JSON.parse(data || '{}');
}

async function verifyPassword(account, password) {
  const expected = Buffer.from(account.hash, 'hex');
  const actual = await scrypt(password, Buffer.from(account.salt, 'hex'), expected.length);
  return timingSafeEqual(expected, actual);
}

const server = createServer(async (req, res) => {
  const origin = req.headers.origin;
  if (req.method !== 'GET' && origin && !['http://localhost:3000', 'http://127.0.0.1:3000'].includes(origin)) {
    return sendJson(res, 403, { message: 'Origin tidak diizinkan.' });
  }

  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && url.pathname === '/api/auth/session') {
    const session = getSession(req);
    if (!session) return sendJson(res, 401, { message: 'Sesi tidak ditemukan.' });
    return sendJson(res, 200, session.role === 'student'
      ? { role: session.role, student: session.profile }
      : { role: session.role, admin: session.profile });
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/login') {
    try {
      const { username, password, remember } = await readJson(req);
      if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
        return sendJson(res, 400, { message: 'Email/NIM dan kata sandi wajib diisi.' });
      }

      const account = accounts.find((item) => item.username === username.trim().toLowerCase());
      const valid = account ? await verifyPassword(account, password) : false;
      if (!valid) return sendJson(res, 401, { message: 'Email/NIM atau kata sandi salah.' });

      const token = randomBytes(32).toString('base64url');
      const sessionTtl = remember === true ? REMEMBERED_SESSION_TTL : SESSION_TTL;
      const session = { role: account.role, profile: account.profile, expiresAt: Date.now() + sessionTtl };
      sessions.set(token, session);
      const maxAge = remember === true ? `; Max-Age=${sessionTtl / 1000}` : '';
      const cookie = `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Strict; Path=/${maxAge}`;
      return sendJson(res, 200, account.role === 'student'
        ? { role: account.role, student: account.profile }
        : { role: account.role, admin: account.profile }, { 'Set-Cookie': cookie });
    } catch {
      return sendJson(res, 400, { message: 'Permintaan login tidak valid.' });
    }
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/forgot-password') {
    return sendJson(res, 501, { message: 'Reset kata sandi belum tersedia di server demo. Hubungi administrator MikaPay.' });
  }

  if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
    const token = readCookie(req);
    if (token) sessions.delete(token);
    return sendJson(res, 200, { ok: true }, { 'Set-Cookie': `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0` });
  }

  return sendJson(res, 404, { message: 'Endpoint tidak ditemukan.' });
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`MikaPay local demo auth listening on http://127.0.0.1:${PORT}`);
  console.log('This server is development-only and is not connected to MikaStorage.');
});
