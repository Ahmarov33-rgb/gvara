import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';

export default function RegisterPage() {
  const { register } = useAuth();
  const [form, setForm] = useState({ username:'', email:'', display_name:'', password:'' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.username || !form.email || !form.display_name || !form.password) {
      toast.error('Заполните все поля'); return;
    }
    setBusy(true);
    try { await register(form); toast.success('Добро пожаловать в GVARA 🎉'); }
    catch (err) { toast.error(err.response?.data?.error || 'Ошибка регистрации'); }
    finally { setBusy(false); }
  };

  const set = (k) => (e) => setForm(f => ({...f, [k]: e.target.value}));

  return (
    <div className="auth-page">
      <div className="auth-bg"/>
      <div className="auth-card">
        <div className="auth-brand">
          <Logo size={56}/>
          <h1>GVARA</h1>
          <p>Создайте свой аккаунт</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <div className="g-field">
            <label>Имя пользователя</label>
            <input value={form.username} onChange={set('username')} placeholder="латиница, цифры, _" autoFocus/>
          </div>
          <div className="g-field">
            <label>Отображаемое имя</label>
            <input value={form.display_name} onChange={set('display_name')} placeholder="Как вас зовут?"/>
          </div>
          <div className="g-field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com"/>
          </div>
          <div className="g-field">
            <label>Пароль</label>
            <input type="password" value={form.password} onChange={set('password')} placeholder="минимум 6 символов"/>
          </div>
          <button type="submit" className="g-btn g-btn-primary g-btn-full" disabled={busy}>
            {busy ? <span className="g-spinner-sm"/> : 'Зарегистрироваться →'}
          </button>
        </form>
        <p className="auth-footer">
          Уже есть аккаунт? <Link to="/login">Войти</Link>
        </p>
      </div>
    </div>
  );
}
