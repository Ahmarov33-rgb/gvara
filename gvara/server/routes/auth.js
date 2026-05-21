const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { getDb } = require('../db/init');
const auth = require('../middleware/auth');
const router = express.Router();

router.post('/register', (req, res) => {
  const { username, email, password, display_name } = req.body;
  if (!username || !email || !password || !display_name)
    return res.status(400).json({ error: 'Все поля обязательны' });
  if (username.length < 3 || username.length > 20)
    return res.status(400).json({ error: 'Логин: 3–20 символов' });
  if (!/^[a-zA-Z0-9_]+$/.test(username))
    return res.status(400).json({ error: 'Только латиница, цифры и _' });
  if (password.length < 6)
    return res.status(400).json({ error: 'Пароль: минимум 6 символов' });

  const db = getDb();
  if (db.prepare('SELECT id FROM users WHERE username=? OR email=?').get(username, email))
    return res.status(409).json({ error: 'Пользователь уже существует' });

  const hash = bcrypt.hashSync(password, 10);
  const r = db.prepare('INSERT INTO users (username,email,password,display_name) VALUES (?,?,?,?)')
    .run(username, email, hash, display_name);
  const user = db.prepare('SELECT id,username,email,display_name,avatar,bio,created_at FROM users WHERE id=?').get(r.lastInsertRowid);
  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ user, token });
});

router.post('/login', (req, res) => {
  const { login, password } = req.body;
  if (!login || !password) return res.status(400).json({ error: 'Введите логин и пароль' });
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE username=? OR email=?').get(login, login);
  if (!user || !bcrypt.compareSync(password, user.password))
    return res.status(401).json({ error: 'Неверный логин или пароль' });
  const { password: _, ...safe } = user;
  const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ user: safe, token });
});

router.get('/me', auth, (req, res) => {
  const user = getDb().prepare(
    'SELECT id,username,email,display_name,avatar,bio,is_online,last_seen,created_at FROM users WHERE id=?'
  ).get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Не найден' });
  res.json({ user });
});

module.exports = router;
