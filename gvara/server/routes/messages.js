const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { getDb } = require('../db/init');
const auth = require('../middleware/auth');
const router = express.Router();

const storage = multer.diskStorage({
  destination: (_, __, cb) => {
    const d = path.join(process.env.UPLOADS_DIR || './uploads', 'images');
    if (!fs.existsSync(d)) fs.mkdirSync(d, { recursive: true });
    cb(null, d);
  },
  filename: (_, file, cb) => cb(null, `img_${Date.now()}_${Math.random().toString(36).slice(2)}${path.extname(file.originalname).toLowerCase()}`),
});
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const ok = ['.jpg','.jpeg','.png','.webp','.gif'].includes(path.extname(file.originalname).toLowerCase());
    cb(ok ? null : new Error('Только изображения'), ok);
  },
});

router.get('/', auth, (req, res) => {
  const db = getDb();
  const me = req.user.id;
  const convs = db.prepare(`
    SELECT u.id, u.display_name, u.username, u.avatar, u.is_online, u.last_seen,
           m.text AS last_text, m.image AS last_image,
           m.created_at AS last_time, m.from_id AS last_from_id,
           (SELECT COUNT(*) FROM messages WHERE from_id=u.id AND to_id=? AND is_read=0) AS unread
    FROM users u
    JOIN messages m ON m.id = (
      SELECT id FROM messages
      WHERE (from_id=u.id AND to_id=?) OR (from_id=? AND to_id=u.id)
      ORDER BY id DESC LIMIT 1)
    WHERE u.id != ?
    ORDER BY m.id DESC
  `).all(me, me, me, me);
  res.json({ conversations: convs });
});

router.get('/:userId', auth, (req, res) => {
  const db = getDb();
  const me = req.user.id;
  const other = parseInt(req.params.userId);
  const limit = parseInt(req.query.limit) || 50;
  const before = req.query.before;
  if (!db.prepare('SELECT id FROM users WHERE id=?').get(other))
    return res.status(404).json({ error: 'Не найден' });

  let q = `SELECT m.* FROM messages m
           WHERE (m.from_id=? AND m.to_id=?) OR (m.from_id=? AND m.to_id=?)`;
  const p = [me, other, other, me];
  if (before) { q += ' AND m.id < ?'; p.push(parseInt(before)); }
  q += ' ORDER BY m.id DESC LIMIT ?';
  p.push(limit);
  const msgs = db.prepare(q).all(...p).reverse();
  db.prepare('UPDATE messages SET is_read=1 WHERE from_id=? AND to_id=? AND is_read=0').run(other, me);
  res.json({ messages: msgs, hasMore: msgs.length === limit });
});

router.post('/upload-image', auth, upload.single('image'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Нет файла' });
  res.json({ imageUrl: `/uploads/images/${req.file.filename}` });
});

module.exports = router;
