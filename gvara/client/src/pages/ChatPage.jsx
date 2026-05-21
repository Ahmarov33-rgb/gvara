import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import Sidebar from '../components/Sidebar';
import ChatWindow from '../components/ChatWindow';
import Logo from '../components/Logo';

export default function ChatPage() {
  const { id: chatPartnerId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { on, isOnline } = useSocket();

  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [allUsers, setAllUsers] = useState([]);
  const [view, setView] = useState('chats');
  const [search, setSearch] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await axios.get('/api/messages');
      setConversations(data.conversations);
    } catch {}
  }, []);

  const loadUsers = useCallback(async (q = '') => {
    try {
      const { data } = await axios.get('/api/users', { params: q ? { search: q } : {} });
      setAllUsers(data.users);
    } catch {}
  }, []);

  useEffect(() => { loadConversations(); }, [loadConversations]);
  useEffect(() => { if (view === 'users') loadUsers(search); }, [view, search, loadUsers]);

  useEffect(() => {
    if (!chatPartnerId) { setActiveUser(null); setMobileOpen(false); return; }
    axios.get(`/api/users/${chatPartnerId}`)
      .then(r => { setActiveUser(r.data.user); setMobileOpen(true); })
      .catch(() => navigate('/'));
  }, [chatPartnerId, navigate]);

  useEffect(() => {
    const off = on('msg:new', () => loadConversations());
    return off;
  }, [on, loadConversations]);

  useEffect(() => {
    const off = on('user:status', ({ userId, is_online, last_seen }) => {
      setConversations(prev => prev.map(c => c.id === userId ? { ...c, is_online: is_online ? 1 : 0, last_seen: last_seen || c.last_seen } : c));
      setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, is_online: is_online ? 1 : 0 } : u));
      if (activeUser?.id === userId) {
        setActiveUser(p => ({ ...p, is_online: is_online ? 1 : 0, last_seen: last_seen || p.last_seen }));
      }
    });
    return off;
  }, [on, activeUser]);

  const openChat = (u) => {
    setActiveUser(u);
    setMobileOpen(true);
    navigate(`/chat/${u.id}`);
    setConversations(prev => prev.map(c => c.id === u.id ? { ...c, unread: 0 } : c));
  };

  const closeChat = () => { setMobileOpen(false); navigate('/'); };
  const totalUnread = conversations.reduce((s, c) => s + (c.unread || 0), 0);

  return (
    <div className="g-shell">
      <div className={`g-sb-wrap ${mobileOpen ? 'mobile-hidden' : ''}`}>
        <Sidebar
          user={user}
          conversations={conversations}
          allUsers={allUsers}
          activeUserId={activeUser?.id}
          view={view}
          search={search}
          totalUnread={totalUnread}
          onSelectUser={openChat}
          onViewChange={(v) => { setView(v); if (v === 'users') loadUsers(); }}
          onSearch={setSearch}
          isOnline={isOnline}
        />
      </div>
      <div className={`g-chat-wrap ${mobileOpen ? 'mobile-open' : ''}`}>
        {activeUser
          ? <ChatWindow key={activeUser.id} partner={activeUser} onClose={closeChat} onConvUpdate={loadConversations}/>
          : (
            <div className="g-empty">
              <Logo size={88}/>
              <h2>GVARA Messenger</h2>
              <p>Выберите диалог или найдите кого-нибудь во вкладке «Люди»</p>
            </div>
          )
        }
      </div>
    </div>
  );
}
