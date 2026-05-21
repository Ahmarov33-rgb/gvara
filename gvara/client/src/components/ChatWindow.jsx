import { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Avatar from './Avatar';

export default function ChatWindow({ partner, onClose, onConvUpdate }) {
  const { user } = useAuth();
  const { on, emit, isOnline } = useSocket();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [typing, setTyping] = useState(false);
  const [hasMore, setHasMore] = useState(true);

  const bottomRef = useRef();
  const fileRef = useRef();
  const typingTimer = useRef();
  const isTyping = useRef(false);
  const containerRef = useRef();

  const loadMessages = useCallback(async (before = null) => {
    try {
      const params = { limit: 50 };
      if (before) params.before = before;
      const { data } = await axios.get(`/api/messages/${partner.id}`, { params });
      if (before) {
        setMessages(prev => [...data.messages, ...prev]);
        setHasMore(data.hasMore);
      } else {
        setMessages(data.messages);
        setHasMore(data.hasMore);
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'instant' }), 0);
      }
    } catch { toast.error('Не удалось загрузить сообщения'); }
    finally { setLoading(false); }
  }, [partner.id]);

  useEffect(() => {
    setLoading(true);
    setMessages([]);
    loadMessages();
  }, [partner.id, loadMessages]);

  useEffect(() => {
    const off = on('msg:new', (msg) => {
      const relevant = (msg.from_id === partner.id && msg.to_id === user.id) ||
                       (msg.from_id === user.id && msg.to_id === partner.id);
      if (!relevant) return;
      setMessages(prev => [...prev, msg]);
      if (msg.from_id === partner.id) {
        emit('msg:read', { from_id: partner.id });
        onConvUpdate?.();
      }
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
    });
    return off;
  }, [on, emit, partner.id, user.id, onConvUpdate]);

  useEffect(() => {
    const offRead = on('msg:read', ({ by }) => {
      if (by === partner.id) {
        setMessages(prev => prev.map(m => m.from_id === user.id ? { ...m, is_read: 1 } : m));
      }
    });
    const offOn = on('typing:on',  ({ from_id }) => { if (from_id === partner.id) setTyping(true); });
    const offOff = on('typing:off', ({ from_id }) => { if (from_id === partner.id) setTyping(false); });
    return () => { offRead(); offOn(); offOff(); };
  }, [on, partner.id, user.id]);

  useEffect(() => {
    emit('msg:read', { from_id: partner.id });
    onConvUpdate?.();
  }, [partner.id, emit, onConvUpdate]);

  const sendMessage = (e) => {
    e?.preventDefault();
    const t = text.trim();
    if (!t || sending) return;
    setText('');
    stopTyping();
    emit('msg:send', { to_id: partner.id, text: t });
  };

  const sendImage = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { toast.error('Файл больше 10 МБ'); return; }
    setSending(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const { data } = await axios.post('/api/messages/upload-image', fd);
      emit('msg:send', { to_id: partner.id, image: data.imageUrl });
    } catch { toast.error('Не удалось отправить фото'); }
    finally { setSending(false); }
  };

  const handleTextChange = (e) => {
    setText(e.target.value);
    if (!isTyping.current) {
      isTyping.current = true;
      emit('typing:on', { to_id: partner.id });
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(stopTyping, 1500);
  };

  const stopTyping = () => {
    if (isTyping.current) {
      isTyping.current = false;
      emit('typing:off', { to_id: partner.id });
    }
    clearTimeout(typingTimer.current);
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleScroll = (e) => {
    if (e.target.scrollTop < 60 && hasMore && messages.length > 0 && !loading) {
      const sh = containerRef.current?.scrollHeight;
      loadMessages(messages[0].id).then(() => {
        requestAnimationFrame(() => {
          if (containerRef.current) {
            containerRef.current.scrollTop = containerRef.current.scrollHeight - sh;
          }
        });
      });
    }
  };

  const online = isOnline(partner.id);
  const lastSeen = partner.last_seen ? format(new Date(partner.last_seen), 'd MMM HH:mm', { locale: ru }) : '';

  return (
    <div className="g-chat">
      <div className="g-chat-head">
        <button className="g-icon-btn g-mobile-back" onClick={onClose}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M19 12H5M12 5l-7 7 7 7"/>
          </svg>
        </button>
        <div className="g-chat-head-user">
          <div className="g-chat-head-avatar">
            <Avatar user={partner} size={40}/>
            {online && <span className="g-online-dot"/>}
          </div>
          <div className="g-chat-head-info">
            <span className="g-chat-head-name">{partner.display_name}</span>
            <span className={`g-chat-head-status ${online?'online':''}`}>
              {typing ? <><span className="g-typing"><span/><span/><span/></span> печатает...</>
                : online ? 'онлайн'
                : lastSeen ? `был(а) ${lastSeen}` : 'не в сети'}
            </span>
          </div>
        </div>
      </div>

      <div className="g-messages" ref={containerRef} onScroll={handleScroll}>
        {loading ? (
          <div className="g-msg-loading"><div className="g-spinner"/></div>
        ) : messages.length === 0 ? (
          <div className="g-msg-empty">
            <span>👋</span>
            <p>Начните общение с {partner.display_name}</p>
          </div>
        ) : (
          <MessageList messages={messages} myId={user.id}/>
        )}
        <div ref={bottomRef}/>
      </div>

      <div className="g-input-area">
        <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={sendImage}/>
        <button className="g-icon-btn g-input-btn" onClick={() => fileRef.current.click()} disabled={sending}>
          {sending ? <span className="g-spinner-sm"/> :
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>
            </svg>
          }
        </button>
        <textarea
          className="g-input"
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKey}
          placeholder="Сообщение..."
          rows={1}
          onInput={e => {
            e.target.style.height = 'auto';
            e.target.style.height = Math.min(e.target.scrollHeight, 120) + 'px';
          }}
        />
        <button className="g-send-btn" onClick={sendMessage} disabled={!text.trim() || sending}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    </div>
  );
}

function MessageList({ messages, myId }) {
  const groups = [];
  let lastDate = null;
  messages.forEach(msg => {
    const d = msg.created_at?.slice(0,10);
    if (d !== lastDate) {
      groups.push({ type:'date', label: dateLabel(msg.created_at) });
      lastDate = d;
    }
    groups.push({ type:'msg', msg });
  });
  return (
    <>
      {groups.map((g, i) =>
        g.type === 'date'
          ? <div key={`d-${i}`} className="g-date-divider"><span>{g.label}</span></div>
          : <Bubble key={g.msg.id} msg={g.msg} mine={g.msg.from_id === myId}/>
      )}
    </>
  );
}

function Bubble({ msg, mine }) {
  const time = msg.created_at ? format(new Date(msg.created_at), 'HH:mm') : '';
  return (
    <div className={`g-msg-row ${mine ? 'mine' : 'theirs'}`}>
      <div className={`g-bubble ${mine ? 'bubble-mine' : 'bubble-theirs'}`}>
        {msg.image && (
          <a href={msg.image} target="_blank" rel="noopener noreferrer">
            <img src={msg.image} alt="фото" className="g-msg-img" loading="lazy"/>
          </a>
        )}
        {msg.text && <p className="g-bubble-text">{msg.text}</p>}
        <div className="g-bubble-meta">
          <span className="g-bubble-time">{time}</span>
          {mine && (
            <span className="g-bubble-status">
              {msg.is_read
                ? <svg width="16" height="14" viewBox="0 0 28 24" fill="none" stroke="#00E676" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/><polyline points="27 6 16 17 13 14"/></svg>
                : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              }
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function dateLabel(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const today = new Date();
  const yes = new Date(today); yes.setDate(yes.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Сегодня';
  if (d.toDateString() === yes.toDateString()) return 'Вчера';
  return format(d, 'd MMMM yyyy', { locale: ru });
}
