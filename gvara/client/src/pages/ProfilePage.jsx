import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';

export default function ProfilePage() {
  const { user, updateUser, logout } = useAuth();
  const nav = useNavigate();
  const fileRef = useRef();
  const [form, setForm] = useState({ display_name: user?.display_name || '', bio: user?.bio || '' });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    if (!form.display_name.trim()) { toast.error('Имя обязательно'); return; }
    setSaving(true);
    try {
      const { data } = await axios.put('/api/users/me/profile', form);
      updateUser(data.user);
      toast.success('Профиль сохранён');
    } catch (err) { toast.error(err.response?.data?.error || 'Ошибка'); }
    finally { setSaving(false); }
  };

  const upload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    setUploading(true);
    try {
      const { data } = await axios.post('/api/users/me/avatar', fd);
      updateUser({ avatar: data.avatar });
      toast.success('Аватар обновлён');
    } catch (err) { toast.error(err.response?.data?.error || 'Ошибка загрузки'); }
    finally { setUploading(false); }
  };

  return (
    <div className="g-profile-page">
      <div className="g-profile-card">
        <div className="g-profile-head">
          <button className="g-icon-btn" onClick={() => nav(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h2>Профиль</h2>
        </div>

        <div className="g-profile-avatar-wrap">
          <div className="g-profile-avatar" onClick={() => fileRef.current.click()}>
            <Avatar user={user} size={120}/>
            <div className="g-avatar-overlay">
              {uploading ? <span className="g-spinner-sm"/> :
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/>
                  <circle cx="12" cy="13" r="4"/>
                </svg>
              }
            </div>
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{display:'none'}} onChange={upload}/>
          <p className="g-profile-username">@{user?.username}</p>
        </div>

        <form onSubmit={save} className="g-profile-form">
          <div className="g-field">
            <label>Отображаемое имя</label>
            <input value={form.display_name} onChange={e => setForm(f => ({...f, display_name: e.target.value}))} maxLength={50}/>
          </div>
          <div className="g-field">
            <label>О себе</label>
            <textarea value={form.bio} onChange={e => setForm(f => ({...f, bio: e.target.value}))} rows={3} maxLength={200} placeholder="Расскажите о себе..."/>
            <span className="g-field-hint">{form.bio.length}/200</span>
          </div>
          <div className="g-field">
            <label>Email</label>
            <input value={user?.email || ''} disabled className="g-input-disabled"/>
          </div>
          <div className="g-profile-actions">
            <button type="submit" className="g-btn g-btn-primary" disabled={saving}>
              {saving ? <><span className="g-spinner-sm"/> Сохранение...</> : 'Сохранить'}
            </button>
            <button type="button" className="g-btn g-btn-danger" onClick={() => { logout(); nav('/login'); }}>
              Выйти из аккаунта
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
