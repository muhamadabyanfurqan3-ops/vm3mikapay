import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight, CheckCircle2, Eye, EyeOff, GraduationCap, KeyRound, Mail, RefreshCw, ShieldCheck } from 'lucide-react';
import { loginStudent, requestPasswordReset } from '../../data/authClient';

export function StudentLoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [showForgot, setShowForgot] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetMessage, setResetMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await loginStudent(username.trim(), password, remember);
      if (result.role === 'admin' && result.admin?.name) {
        onLogin(result);
        return;
      }
      if (!result.student?.studentId || !result.student?.studentName) {
        throw new Error('Layanan akun belum mengirim data mahasiswa yang valid.');
      }
      onLogin(result.student);
    } catch (err) {
      setError(err.message || 'Login gagal. Periksa username dan password Anda.');
    } finally {
      setBusy(false);
    }
  };

  const submitReset = async (event) => {
    event.preventDefault();
    setError('');
    setResetMessage('');
    setBusy(true);
    try {
      const result = await requestPasswordReset(resetEmail.trim());
      setResetMessage(result.message || 'Jika akun ditemukan, petunjuk pemulihan akan dikirim ke email terdaftar.');
    } catch (err) {
      setError(err.message || 'Layanan pemulihan kata sandi belum tersedia.');
    } finally {
      setBusy(false);
    }
  };

  if (showForgot) {
    return (
      <main className="forgot-stage">
        <header className="forgot-brand"><span className="forgot-brand-icon"><GraduationCap size={23} /></span><strong>MIKAPAY</strong></header>
        <section className="forgot-card" aria-labelledby="forgot-title">
          <h1 id="forgot-title">Lupa Kata Sandi?</h1>
          <p>Masukkan alamat email institusi yang terdaftar. Kami akan mengirimkan tautan untuk mengatur ulang kata sandi Anda.</p>
          <form onSubmit={submitReset}>
            <label htmlFor="reset-email">EMAIL INSTITUSI</label>
            <div className="login-input-wrap forgot-input"><Mail size={17} /><input id="reset-email" type="email" autoComplete="email" placeholder="user@kampus.ac.id" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} required /></div>
            {error && <p className="login-error" role="alert">{error}</p>}
            {resetMessage && <p className="reset-success" role="status">{resetMessage}</p>}
            <button className="login-submit" type="submit" disabled={busy}>{busy ? <RefreshCw size={16} className="spin" /> : null}<span className="login-submit-label">{busy ? 'Mengirim…' : 'Kirim Tautan Reset'}</span></button>
          </form>
          <div className="forgot-divider" />
          <button className="forgot-back" type="button" onClick={() => { setShowForgot(false); setError(''); setResetMessage(''); }}><ArrowLeft size={15} />Sudah ingat kata sandi? <strong>Masuk sekarang</strong></button>
        </section>
      </main>
    );
  }

  return (
    <main className="login-stage">
      <div className="login-layout">
        <section className="login-visual-panel">
          <header className="login-brand"><span className="login-mark"><GraduationCap size={22} /></span><span>MIKAPAY<small>PEMBAYARAN AKADEMIK</small></span></header>
          <div className="login-story"><p className="login-period"><i /> LAYANAN MAHASISWA</p><h1>Urus tagihan<br />kuliah dari<br /><em>satu tempat.</em></h1><p>Masuk dengan akun Akademika untuk melihat tagihan UKT, memilih cara pembayaran, dan memantau statusnya.</p>
            <div className="login-feature-grid"><div><strong>Tagihan UKT</strong><span>Jumlah dan periode pembayaran</span></div><div><strong>Pilihan pembayaran</strong><span>BNI Virtual Account atau QRIS</span></div><div><strong>Status pembayaran</strong><span>Pantau konfirmasi transaksi</span></div><div><strong>Riwayat</strong><span>Lihat transaksi sebelumnya</span></div></div>
          </div>
          <footer className="login-visual-footer"><span>© 2026 MIKAPAY. Layanan pembayaran akademik.</span><span><ShieldCheck size={15} /> Akun Akademika</span></footer>
        </section>

        <section className="login-form-panel">
          <section className="login-card" aria-labelledby="login-title">
            <h2 id="login-title">Masuk ke Akun</h2><p className="login-card-copy">Gunakan email atau Nomor Induk Mahasiswa (NIM) Anda.</p>
            <form onSubmit={submit}>
              <label htmlFor="username">EMAIL ATAU NIM</label>
              <div className="login-input-wrap"><input id="username" name="username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required /></div>
              <label htmlFor="password">KATA SANDI</label>
              <div className="login-input-wrap"><input id="password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /><button type="button" aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              <div className="login-options"><label className="remember-option"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} /> <span>Ingat saya</span></label><button type="button" onClick={() => { setResetEmail(username.includes('@') ? username : ''); setShowForgot(true); setError(''); }}>Lupa kata sandi?</button></div>
              {error && <p className="login-error" role="alert">{error}</p>}
              <button className="login-submit" type="submit" disabled={busy}>{busy ? <RefreshCw size={16} className="spin" /> : null}<span className="login-submit-label">{busy ? 'Memeriksa akun…' : 'Masuk ke MikaPay'}</span></button>
            </form>
            <div className="login-card-security"><CheckCircle2 size={16} /><span>Gunakan kata sandi akun Akademika Anda.</span></div>
            <p className="login-note">MikaPay tidak menyimpan kata sandi. Login memerlukan sambungan ke layanan akun kampus.</p>
          </section>
          <footer className="login-footer"><span>Belum bisa masuk?</span><a href="https://akademika.cloudfree.my.id/">Kembali ke Akademika <ArrowUpRight size={13} /></a></footer>
        </section>
      </div>
    </main>
  );
}
