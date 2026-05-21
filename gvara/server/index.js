require('dotenv').config();
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');
const jwt = require('jsonwebtoken');
const { getDb } = require('./db/init');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true },
  maxHttpBufferSize: 1e7,
});

const onlineUsers = new Map();

io.use((socket, next) => {
  try { socket.user = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET); next(); }
  catch { next(new Error('Unauthorized')); }
});

io.on('connection', (socket) => {
  const uid = socket.user.id;
  if (!onlineUsers.has(uid)) onlineUsers.set(uid, new Set());
  onlineUsers.get(uid).add(socket.id);
  const db = getDb();
  db.prepare('UPDATE users SET is_online=1 WHERE id=?').run(uid);
  io.emit('user:status', { userId: uid, is_online: true });

  socket.on('msg:send', ({ to_id, text, image }) => {
    if (!to_id) return;
    const t = (text || '').trim();
    if (!t && !image) return;
    if (!db.prepare('SELECT id FROM users WHERE id=?').get(to_id)) return;
    const r = db.prepare('INSERT INTO messages (from_id,to_id,text,image) VALUES (?,?,?,?)')
      .run(uid, to_id, t || null, image || null);
    const msg = db.prepare('SELECT * FROM messages WHERE id=?').get(r.lastInsertRowid);
    socket.emit('msg:new', msg);
    onlineUsers.get(to_id)?.forEach(sid => io.to(sid).emit('msg:new', msg));
  });

  socket.on('msg:read', ({ from_id }) => {
    db.prepare('UPDATE messages SET is_read=1 WHERE from_id=? AND to_id=? AND is_read=0').run(from_id, uid);
    onlineUsers.get(from_id)?.forEach(s => io.to(s).emit('msg:read', { by: uid }));
  });

  socket.on('typing:on',  ({ to_id }) => onlineUsers.get(to_id)?.forEach(s => io.to(s).emit('typing:on',  { from_id: uid })));
  socket.on('typing:off', ({ to_id }) => onlineUsers.get(to_id)?.forEach(s => io.to(s).emit('typing:off', { from_id: uid })));

  socket.on('disconnect', () => {
    const set = onlineUsers.get(uid);
    if (set) {
      set.delete(socket.id);
      if (set.size === 0) {
        onlineUsers.delete(uid);
        const now = new Date().toISOString();
        db.prepare('UPDATE users SET is_online=0, last_seen=? WHERE id=?').run(now, uid);
        io.emit('user:status', { userId: uid, is_online: false, last_seen: now });
      }
    }
  });
});

app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '11mb' }));
app.use('/uploads', express.static(path.resolve(process.env.UPLOADS_DIR || './uploads')));
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/messages', require('./routes/messages'));
app.get('/api/health', (_, res) => res.json({ ok: true }));
app.use((err, _, res, __) => res.status(err.status || 500).json({ error: err.message }));

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`\n🟢 GVARA → http://localhost:${PORT}\n`));
