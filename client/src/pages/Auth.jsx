import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useApp } from '../ctx';
import { useMeta } from '../components';

const Shell = ({ title, children }) => <div className="mx-auto max-w-md px-4 py-12"><div className="card p-7"><h1 className="mb-5 text-3xl text-maroon">{title}</h1>{children}</div></div>;
const F = ({ label, error, ...r }) => <label className="block text-sm"><span className="mb-1 block font-medium">{label}</span><input className={`input ${error ? '!border-red-500' : ''}`} {...r} />{error && <span className="text-xs text-red-600">{error}</span>}</label>;

export function Login({ register }) {
  useMeta(register ? 'Create account' : 'Log in');
  const { login, notify } = useApp(); const nav = useNavigate(); const loc = useLocation(); const [f, setF] = useState({ name: '', email: '', phone: '', password: '' }); const [e, setE] = useState({}); const [busy, setBusy] = useState(false);
  const set = (k) => (ev) => setF({ ...f, [k]: ev.target.value });
  const submit = async (ev) => {
    ev.preventDefault(); const er = {};
    if (register && f.name.trim().length < 2) er.name = 'Enter your name'; if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Enter a valid email';
    if (register ? f.password.length < 8 : !f.password) er.password = register ? 'Use at least 8 characters' : 'Enter your password'; setE(er); if (Object.keys(er).length) return;
    setBusy(true); try { const r = await api.post(register ? '/auth/register' : '/auth/login', f); login(r.data); notify(register ? 'Account created' : 'Welcome back'); nav(loc.state?.from || (r.data.user.role === 'admin' ? '/admin' : '/account'), { replace: true }); } catch (x) { notify(errMsg(x), 'err'); } setBusy(false);
  };
  return <Shell title={register ? 'Create your account' : 'Log in'}><form onSubmit={submit} className="space-y-4" noValidate>
    {register && <F label="Full name" value={f.name} onChange={set('name')} error={e.name} autoComplete="name" />}
    <F label="Email" type="email" value={f.email} onChange={set('email')} error={e.email} autoComplete="email" />
    {register && <F label="Mobile (optional)" value={f.phone} onChange={set('phone')} inputMode="numeric" />}
    <F label="Password" type="password" value={f.password} onChange={set('password')} error={e.password} autoComplete={register ? 'new-password' : 'current-password'} />
    <button disabled={busy} className="btn btn-primary w-full">{busy ? 'Please wait…' : register ? 'Create account' : 'Log in'}</button>
    {!register && <Link to="/forgot" className="block text-center text-sm text-maroon">Forgot password?</Link>}
    <p className="text-center text-sm text-stone-500">{register ? 'Already registered?' : 'New here?'} <Link to={register ? '/login' : '/register'} className="font-semibold text-maroon">{register ? 'Log in' : 'Create an account'}</Link></p></form></Shell>;
}

export function Forgot() {
  const { notify } = useApp(); const [email, setEmail] = useState(''); const [done, setDone] = useState('');
  const go = async (ev) => { ev.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return notify('Enter a valid email', 'err'); try { const r = await api.post('/auth/forgot', { email }); setDone(r.data.message); } catch (x) { notify(errMsg(x), 'err'); } };
  return <Shell title="Reset password">{done ? <p className="text-stone-600">{done}</p> : <form onSubmit={go} className="space-y-4"><F label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} /><button className="btn btn-primary w-full">Send reset link</button></form>}</Shell>;
}

export function Reset() {
  const { token } = useParams(); const nav = useNavigate(); const { notify } = useApp(); const [p, setP] = useState('');
  const go = async (ev) => { ev.preventDefault(); if (p.length < 8) return notify('Use at least 8 characters', 'err'); try { await api.post('/auth/reset/' + token, { password: p }); notify('Password updated'); nav('/login'); } catch (x) { notify(errMsg(x), 'err'); } };
  return <Shell title="Choose a new password"><form onSubmit={go} className="space-y-4"><F label="New password" type="password" value={p} onChange={(e) => setP(e.target.value)} /><button className="btn btn-primary w-full">Update password</button></form></Shell>;
}
