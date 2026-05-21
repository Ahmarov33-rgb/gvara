import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const Ctx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('gvara_token');
    if (!token) { setLoading(false); return; }
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    axios.get('/api/auth/me')
      .then(r => setUser(r.data.user))
      .catch(() => {
        localStorage.removeItem('gvara_token');
        delete axios.defaults.headers.common['Authorization'];
      })
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (login, password) => {
    const { data } = await axios.post('/api/auth/login', { login, password });
    localStorage.setItem('gvara_token', data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setUser(data.user);
  }, []);

  const register = useCallback(async (form) => {
    const { data } = await axios.post('/api/auth/register', form);
    localStorage.setItem('gvara_token', data.token);
    axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
    setUser(data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('gvara_token');
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  }, []);

  const updateUser = useCallback((u) => setUser(p => ({ ...p, ...u })), []);

  return <Ctx.Provider value={{ user, loading, login, register, logout, updateUser }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
