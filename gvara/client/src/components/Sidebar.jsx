import { useNavigate } from 'react-router-dom';
import { formatDistanceToNowStrict } from 'date-fns';
import { ru } from 'date-fns/locale';
import Avatar from './Avatar';
import Logo from './Logo';

export default function Sidebar({
  user, conversations, allUsers, activeUserId,
  view, search, totalUnread,
  onSelectUser, onViewChange, onSearch, isOnline,
}) {
  const nav = useNavigate();

  return (
    <aside className="g-sidebar">
      <div className="g-sb-head">
        <div className="g-sb-brand">
          <Logo size={28}/>
          <span className="g-sb-brand-text">GVARA</span>
        </div>
        <button className="g-icon-btn" onClick={() => nav('/profile')} title="Профиль">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <circle cx="12" cy="8" r="4"/><path d="M4 21v-1a8 8 0 0 1 16 0v1"/>
          </svg>
        </button>
      </div>

      <div className="g-sb-me" onClick={() => nav('/profile')}>
        <Avatar user={user} size={42}/>
        <div className="g-sb-me-info">
          <span className="g-sb-me-name">{user?.display_name}</span>
          <span className="g-sb-me-username">@{user?.username}</span>
        </div>
        <div className="g-status-dot online"/>
      </div>

      <div className="g-sb-search">
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
        </svg>
        <input value={search} onChange={e => onSearch(e.target.value)} placeholder="Поиск..."/>
        {search && <button className="g-search-x" onClick={() => onSearch('')}>✕</button>}
      </div>

      <div className="g-sb-tabs">
        <button className={`g-tab ${view==='chats'?'active':''}`} onClick={() => onViewChange('chats')}>
          Чаты {totalUnread > 0 && <span className="g-tab-badge">{totalUnread > 99 ? '99+' : totalUnread}</span>}
        </button>
        <button className={`g-tab ${view==='users'?'active':''}`} onClick={() => onViewChange('users')}>
          Люди
        </button>
      </div>

      <div className="g-sb-list">
        {view === 'chats' ? (
          conversations.length === 0
            ? <div className="g-sb-empty"><p>Нет диалогов</p><span>Откройте вкладку «Люди»</span></div>
            : conversations
                .filter(c => !search || c.display_name.toLowerCase().includes(search.toLowerCase()))
                .map(c => <ConvItem key={c.id} c={c} active={activeUserId===c.id} online={isOnline(c.id)} onClick={() => onSelectUser(c)}/>)
        ) : (
          allUsers.length === 0
            ? <div className="g-sb-empty"><p>Никого не найдено</p></div>
            : allUsers.map(u => <UserItem key={u.id} u={u} active={activeUserId===u.id} online={isOnline(u.id)} onClick={() => onSelectUser(u)}/>)
        )}
      </div>
    </aside>
  );
}

function ConvItem({ c, active, online, onClick }) {
  const time = c.last_time ? formatDistanceToNowStrict(new Date(c.last_time), { locale: ru }) : '';
  const preview = c.last_image ? '📷 Фото' : (c.last_text || '');
  return (
    <div className={`g-conv ${active?'active':''}`} onClick={onClick}>
      <div className="g-conv-avatar">
        <Avatar user={c} size={46}/>
        {online && <span className="g-online-dot"/>}
      </div>
      <div className="g-conv-body">
        <div className="g-conv-row">
          <span className="g-conv-name">{c.display_name}</span>
          <span className="g-conv-time">{time}</span>
        </div>
        <div className="g-conv-row">
          <span className="g-conv-preview">{preview}</span>
          {c.unread > 0 && <span className="g-unread">{c.unread > 99 ? '99+' : c.unread}</span>}
        </div>
      </div>
    </div>
  );
}

function UserItem({ u, active, online, onClick }) {
  return (
    <div className={`g-conv ${active?'active':''}`} onClick={onClick}>
      <div className="g-conv-avatar">
        <Avatar user={u} size={46}/>
        {online && <span className="g-online-dot"/>}
      </div>
      <div className="g-conv-body">
        <div className="g-conv-row">
          <span className="g-conv-name">{u.display_name}</span>
          {online && <span className="g-conv-time" style={{color:'#00E676'}}>онлайн</span>}
        </div>
        <div className="g-conv-row">
          <span className="g-conv-preview">@{u.username}</span>
        </div>
      </div>
    </div>
  );
}
