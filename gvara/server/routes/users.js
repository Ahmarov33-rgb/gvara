const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../db/init');
const auth = require('../middleware/auth');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, _, cb) => {
    const d = path.join(process.env.UPLOADS_DIR || './uploads', 'avatars');
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
    cb(null, d);
  },
  filename: (req, file, cb) => cb(null, `av_${req.user.id}_${Date.now()}${path.extname(file.originalname).toLowerCase()}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ok = ['.jpg','.jpeg','.png','.webp','.gif'].includes(path.extname(file.originalname).toLowerCase());
    cb(ok ? null : new Error('Только изображения'), ok);
  },
});

router.get('/', auth, (req, res) => {
  const db = getDb();
  const { search } = req.query;
  let q = 'SELECT id,username,display_name,avatar,bio,is_online,last_seen FROM users WHERE id != ?';
  const p = [req.user.id];
  if (search) { q += ' AND (username LIKE ? OR display_name LIKE ?)'; p.push(`%${search}%`, `%${search}%`); }
  q += ' ORDER BY is_online DESC, display_name ASC';
  res.json({ users: db.prepare(q).all(...p) });
});

router.get('/:id', auth, (req, res) => {
  const user = getDb().prepare(
    'SELECT id,username,display_name,avatar,bio,is_online,last_seen,created_at FROM users WHERE id=?'
  ).get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Не найден' });
  res.json({ user });
});

router.put('/me/profile', auth, (req, res) => {
  const { display_name, bio } = req.body;
  if (!display_name?.trim()) return res.status(400).json({ error: 'Имя обязательно' });
  const db = getDb();
  db.prepare('UPDATE users SET display_name=?, bio=? WHERE id=?')
    .run(display_name.trim(), (bio || '').trim().slice(0, 200), req.user.id);
  res.json({ user: db.prepare(
    'SELECT id,username,email,display_name,avatar,bio,is_online,last_seen,created_at FROM users WHERE id=?'
  ).get(req.user.id) });
});

router.post('/me/avatar', auth, upload.single('avatar'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Файл не загружен' });
  const url = `/uploads/avatars/${req.file.filename}`;
  const db = getDb();
  const old = db.prepare('SELECT avatar FROM users WHERE id=?').get(req.user.id);
  if (old?.avatar) {
    const p = path.join(__dirname, '..', old.avatar);
    if (fs.existsSync(p)) try { fs.unlinkSync(p); } catch {}
  }
  db.prepare('UPDATE users SET avatar=? WHERE id=?').run(url, req.user.id);
  res.json({ avatar: url });
});

module.exports = router;
