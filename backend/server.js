// SSFA backend: REST API + admin CRM. Run: npm install && npm start
const express = require('express'), path = require('path'), fs = require('fs'), crypto = require('crypto');
const bcrypt = require('bcryptjs'), jwt = require('jsonwebtoken'), multer = require('multer'), cookieParser = require('cookie-parser');

const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, 'data'), UPLOADS = path.join(__dirname, 'uploads');
const FRONTEND = process.env.FRONTEND_DIR || path.join(__dirname, '..', 'frontend');
[DATA, UPLOADS].forEach(d => fs.mkdirSync(d, { recursive: true }));

// ---------- tiny JSON database (no native modules, easy to back up) ----------
const DB_FILE = path.join(DATA, 'db.json');
const db = fs.existsSync(DB_FILE) ? JSON.parse(fs.readFileSync(DB_FILE, 'utf8'))
  : { users: [], settings: {}, gallery: [], events: [], programs: [], messages: [] };
if (!db.cmsManaged || typeof db.cmsManaged !== 'object') db.cmsManaged = {};
const save = () => { fs.writeFileSync(DB_FILE + '.tmp', JSON.stringify(db, null, 2)); fs.renameSync(DB_FILE + '.tmp', DB_FILE); };

const SECRET_FILE = path.join(DATA, 'secret.txt');
if (!fs.existsSync(SECRET_FILE)) fs.writeFileSync(SECRET_FILE, crypto.randomBytes(48).toString('hex'));
const SECRET = process.env.JWT_SECRET || fs.readFileSync(SECRET_FILE, 'utf8');

if (!db.users.length) {
  const username = process.env.ADMIN_USER || 'admin', pw = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  db.users.push({ id: 1, username, hash: bcrypt.hashSync(pw, 10), mustChange: !process.env.ADMIN_PASSWORD });
  save(); console.log(`First run: login with "${username}" / "${pw}" then change the password.`);
}

// Content types editable from the dashboard (add a new one here + in admin/index.html)
const COLS = {
  gallery:  ['title', 'category'],
  events:   ['title', 'date', 'location', 'description', 'status'],
  programs: ['title', 'ageGroup', 'schedule', 'description'],
};

// ---------- helpers ----------
const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use('/api', (req, res, next) => { // allow the static site (e.g. VS Code Live Server) to read public data
  res.set({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Expose-Headers': 'X-CMS-Managed',
  });
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOADS,
    filename: (req, f, cb) => cb(null, crypto.randomBytes(12).toString('hex') + path.extname(f.originalname).toLowerCase()),
  }),
  limits: { fileSize: 8 * 1024 * 1024 },
  fileFilter: (req, f, cb) => cb(/^image\/(jpeg|png|webp|gif)$/.test(f.mimetype) ? null : new Error('Only JPG, PNG, WEBP or GIF images are allowed'), true),
});
const removeFile = url => { if (url && url.startsWith('/uploads/')) fs.rm(path.join(UPLOADS, path.basename(url)), () => {}); };
const clean = (body, fields) => Object.fromEntries(fields.map(f => [f, String(body[f] ?? '').trim().slice(0, 5000)]));
const nextId = list => list.reduce((m, x) => Math.max(m, x.id), 0) + 1;

const auth = (req, res, next) => {
  try {
    const t = req.cookies.token || (req.headers.authorization || '').replace('Bearer ', '');
    req.user = jwt.verify(t, SECRET); next();
  } catch { res.status(401).json({ error: 'Please log in' }); }
};

// ---------- auth ----------
const attempts = new Map();
app.post('/api/login', (req, res) => {
  const key = req.ip, a = attempts.get(key) || { n: 0, t: Date.now() };
  if (Date.now() - a.t > 15 * 60e3) { a.n = 0; a.t = Date.now(); }
  if (a.n >= 8) return res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
  const { username, password } = req.body || {};
  const u = db.users.find(x => x.username === username);
  if (!u || !bcrypt.compareSync(String(password || ''), u.hash)) { a.n++; attempts.set(key, a); return res.status(401).json({ error: 'Wrong username or password' }); }
  attempts.delete(key);
  const token = jwt.sign({ id: u.id, username: u.username }, SECRET, { expiresIn: '7d' });
  res.cookie('token', token, { httpOnly: true, sameSite: 'strict', maxAge: 7 * 864e5, secure: req.secure });
  res.json({ ok: true, mustChange: !!u.mustChange });
});
app.post('/api/logout', (req, res) => { res.clearCookie('token'); res.json({ ok: true }); });
app.get('/api/me', auth, (req, res) => res.json({ username: req.user.username, mustChange: !!db.users.find(u => u.id === req.user.id)?.mustChange }));
app.post('/api/account', auth, (req, res) => {
  const u = db.users.find(x => x.id === req.user.id), { current, password, username } = req.body || {};
  if (!bcrypt.compareSync(String(current || ''), u.hash)) return res.status(400).json({ error: 'Current password is wrong' });
  if (password) { if (password.length < 8) return res.status(400).json({ error: 'New password needs at least 8 characters' }); u.hash = bcrypt.hashSync(password, 10); u.mustChange = false; }
  if (username) u.username = String(username).trim();
  save(); res.json({ ok: true });
});

// ---------- site settings (phone, address, hero text, social links...) ----------
app.get('/api/settings', (req, res) => res.json(db.settings));
app.put('/api/settings', auth, (req, res) => {
  for (const [k, v] of Object.entries(req.body || {})) if (/^\w{1,40}$/.test(k)) db.settings[k] = String(v).slice(0, 5000);
  save(); res.json(db.settings);
});

// ---------- contact form + inbox ----------
const sent = new Map();
app.post('/api/contact', (req, res) => {
  const last = sent.get(req.ip) || 0;
  if (Date.now() - last < 15e3) return res.status(429).json({ error: 'Please wait a moment before sending again' });
  const m = clean(req.body || {}, ['name', 'email', 'phone', 'playerAge', 'message']);
  if (m.name.length < 2 || !m.email || !m.phone || !m.playerAge || m.message.length < 10) {
    return res.status(400).json({ error: 'Please complete all contact fields' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(m.email)) {
    return res.status(400).json({ error: 'Please enter a valid email address' });
  }
  if (m.phone.replace(/[^0-9]/g, '').length < 7) {
    return res.status(400).json({ error: 'Please enter a valid phone number' });
  }
  const age = Number(m.playerAge);
  if (!Number.isInteger(age) || age < 3 || age > 19) {
    return res.status(400).json({ error: 'Player age must be between 3 and 19' });
  }
  sent.set(req.ip, Date.now());
  db.messages.unshift({ id: nextId(db.messages), ...m, read: false, createdAt: new Date().toISOString() });
  save(); res.status(201).json({ ok: true });
});
app.get('/api/messages', auth, (req, res) => res.json(db.messages));
app.patch('/api/messages/:id', auth, (req, res) => {
  const m = db.messages.find(x => x.id == req.params.id); if (!m) return res.sendStatus(404);
  m.read = req.body.read !== false; save(); res.json(m);
});
app.delete('/api/messages/:id', auth, (req, res) => { db.messages = db.messages.filter(x => x.id != req.params.id); save(); res.json({ ok: true }); });

app.get('/api/stats', auth, (req, res) => res.json({
  gallery: db.gallery.length, events: db.events.length, programs: db.programs.length,
  messages: db.messages.length, unread: db.messages.filter(m => !m.read).length,
}));

// ---------- generic content CRUD: gallery, events, programs ----------
const col = (req, res, next) => COLS[req.params.col] ? next() : next('route');
app.get('/api/:col', col, (req, res) => {
  res.set('X-CMS-Managed', String(!!db.cmsManaged[req.params.col]));
  res.json(db[req.params.col]);
});
app.post('/api/:col', auth, col, upload.single('image'), (req, res) => {
  const c = req.params.col, item = { id: nextId(db[c]), ...clean(req.body, COLS[c]), image: req.file ? '/uploads/' + req.file.filename : '', createdAt: new Date().toISOString() };
  if (c === 'gallery' && !item.image) return res.status(400).json({ error: 'Choose an image to upload' });
  db[c].unshift(item); db.cmsManaged[c] = true; save(); res.status(201).json(item);
});
app.put('/api/:col/:id', auth, col, upload.single('image'), (req, res) => {
  const c = req.params.col, item = db[c].find(x => x.id == req.params.id); if (!item) return res.sendStatus(404);
  Object.assign(item, clean(req.body, COLS[c]));
  if (req.file) { removeFile(item.image); item.image = '/uploads/' + req.file.filename; }
  db.cmsManaged[c] = true; save(); res.json(item);
});
app.delete('/api/:col/:id', auth, col, (req, res) => {
  const c = req.params.col, item = db[c].find(x => x.id == req.params.id); if (!item) return res.sendStatus(404);
  removeFile(item.image); db[c] = db[c].filter(x => x !== item); db.cmsManaged[c] = true; save(); res.json({ ok: true });
});

// ---------- static files ----------
app.use('/uploads', express.static(UPLOADS, { maxAge: '7d' }));
app.use('/admin', express.static(path.join(__dirname, 'admin')));
app.get('/cms.js', (req, res) => res.sendFile(path.join(FRONTEND, 'js', 'cms.js')));
app.use(express.static(FRONTEND));

app.use((err, req, res, next) => res.status(400).json({ error: err.message || 'Something went wrong' }));
app.listen(PORT, () => console.log(`SSFA site: http://localhost:${PORT}   Admin: http://localhost:${PORT}/admin`));
