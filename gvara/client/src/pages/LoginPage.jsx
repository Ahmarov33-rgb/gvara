import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Logo from '../components/Logo';

export default function LoginPage() {
  const { login } = useAuth();
  const [form, setForm] = useState({ login: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.login || !form.password) { toast.error('Заполните все поля'); return; }
    setBusy(true);
    try { await login(form.login, form.password); }
    catch (err) { toast.error(err.response?.data?.error || 'Ошибка входа'); }
    finally { setBusy(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg"/>
      <div className="auth-card">
        <div className="auth-brand">
          <Logo size={56}/>
          <h1>GVARA</h1>
          <p>Защищённое общение нового поколения</p>
        </div>
        <form onSubmit={submit} className="auth-form">
          <div className="g-field">
            <label>Логин или Email</label>
            <input value={form.login} onChange={e => setForm(f => ({...f, login: e.target.value}))}
              placeholder="username или email" autoFocus autoComplete="username"/>
          </div>
          <div className="g-field">
            <label>Пароль</label>
            <input type="password" value={form.password} onChange={e => setForm(f => ({...f, password: e.target.value}))}
              placeholder="••••••••" autoComplete="current-password"/>
          </div>
          <button type="submit" className="g-btn g-btn-primary g-btn-full" disabled={busy}>
            {busy ? <span className="g-spinner-sm"/> : 'Войти →'}
          </button>
        </form>
        <p className="auth-footer">
          Нет аккаунта? <Link to="/register">Создать</Link>
        </p>
      </div>
    </div>
  );
}
