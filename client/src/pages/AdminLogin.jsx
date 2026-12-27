import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useApp } from '../ctx';

export default function AdminLogin() {
  const { user, ready, login, settings } = useApp(); const nav = useNavigate();
  const [f, setF] = useState({ email: '', password: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false);
  document.title = 'Admin login';
  if (!document.querySelector('meta[name=robots]')) { const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex,nofollow'; document.head.appendChild(m); }
  if (ready && user && user.role === 'admin') return <Navigate to="/admin" replace />;
  const submit = async (e) => {
    e.preventDefault(); setErr('');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Enter a valid email');
    if (!f.password) return setErr('Enter your password');
    setBusy(true);
    try { const r = await api.post('/admin/login', f); if (r.data.user.role !== 'admin') throw new Error('This account does not have admin access'); login(r.data); if (r.data.weakPassword) sessionStorage.setItem('weakPw', '1'); else sessionStorage.removeItem('weakPw'); nav('/admin', { replace: true }); }
    catch (x) { setErr(x.response ? errMsg(x) : x.message); }
    setBusy(false);
  };
  return (
    <div className="flex min-h-screen items-center justify-center bg-maroon-soft px-4">
      <form onSubmit={submit} noValidate className="card w-full max-w-sm space-y-4 p-7 shadow-lg">
        <div><p className="text-xs font-semibold uppercase tracking-widest text-masala">Admin</p><h1 className="text-3xl text-maroon">{settings.storeName || 'Store'} dashboard</h1></div>
        <label className="block text-sm"><span className="mb-1 block font-medium">Email</span><input className="input" type="email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} autoFocus /></label>
        <label className="block text-sm"><span className="mb-1 block font-medium">Password</span><input className="input" type="password" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} /></label>
        {err && <p role="alert" className="rounded-lg bg-red-50 p-2 text-sm text-red-700">{err}</p>}
        <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Signing in…' : 'Sign in'}</button>
        <Link to="/" className="block text-center text-sm text-stone-500 hover:text-maroon">← Back to store</Link>
      </form>
    </div>
  );
}
