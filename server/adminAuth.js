// Separate router for everything under /api/admin: sign-in, lockout, password change, and a gate in front of all admin routes.
const express = require('express'), bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken'), rateLimit = require('express-rate-limit');

module.exports = ({ M, SECRET, w, err, userOut }) => {
  const r = express.Router();
  r.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });
  const DUMMY = bcrypt.hashSync('not-a-real-password', 10); // so a wrong email takes as long as a wrong password
  const MAX_FAILS = 5, LOCK_MS = 15 * 60 * 1000;

  r.post('/login', rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts from this device. Try again later.' } }), w(async (req, res) => {
    const email = String(req.body.email || '').toLowerCase().trim(), password = String(req.body.password || ''), now = Date.now();
    const u = await M.User.findOne({ email, role: 'admin' });
    if (u && u.lockUntil && u.lockUntil.getTime() > now) throw err(429, `Too many wrong passwords. Try again in ${Math.ceil((u.lockUntil.getTime() - now) / 60000)} minutes.`);
    const ok = await bcrypt.compare(password, u ? u.password : DUMMY);
    if (!u || !ok || u.blocked) {
      if (u) { u.failedLogins = (u.failedLogins || 0) + 1; if (u.failedLogins >= MAX_FAILS) { u.lockUntil = new Date(now + LOCK_MS); u.failedLogins = 0; } await u.save(); }
      console.warn('[admin-login] failed attempt for', email || '(empty)', 'from', req.ip);
      throw err(401, 'Incorrect email or password');
    }
    u.failedLogins = 0; u.lockUntil = undefined; await u.save();
    const token = jwt.sign({ id: u._id, role: 'admin', aud: 'admin' }, SECRET, { expiresIn: '8h' });
    res.json({ token, user: userOut(u), weakPassword: password.length < 10 || password === 'ChangeMe@123' });
  }));

  // everything below (and every other /api/admin/* route defined later in index.js) needs a valid admin token
  r.use((req, res, next) => {
    if (!req.user) return res.status(401).json({ message: 'Please sign in again' });
    if (req.user.role !== 'admin' || req.user.aud !== 'admin') return res.status(403).json({ message: 'Admin access only' });
    next();
  });

  r.post('/password', w(async (req, res) => {
    const cur = String(req.body.current || ''), nw = String(req.body.next || '');
    if (nw.length < 10 || !/[a-z]/i.test(nw) || !/\d/.test(nw)) throw err(400, 'New password must be at least 10 characters and include letters and numbers');
    if (nw === cur) throw err(400, 'Choose a different password');
    const u = await M.User.findById(req.user.id);
    if (!u || !(await bcrypt.compare(cur, u.password))) throw err(400, 'Your current password is incorrect');
    u.password = await bcrypt.hash(nw, 12); await u.save();
    res.json({ message: 'Password changed' });
  }));
  return r;
};
