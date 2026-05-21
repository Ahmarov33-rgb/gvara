import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const Ctx = createContext(null);

export function SocketProvider({ children }) {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const listenersRef = useRef(new Map());
  const [online, setOnline] = useState(new Set());

  useEffect(() => {
    if (!user) {
      socketRef.current?.disconnect();
      socketRef.current = null;
      setOnline(new Set());
      return;
    }
    const token = localStorage.getItem('gvara_token');
    const socket = io('/', { auth: { token } });
    socketRef.current = socket;

    socket.on('user:status', ({ userId, is_online }) =>
      setOnline(prev => {
        const s = new Set(prev);
        is_online ? s.add(userId) : s.delete(userId);
        return s;
      })
    );

    ['msg:new', 'msg:read', 'typing:on', 'typing:off'].forEach(ev => {
      socket.on(ev, data => listenersRef.current.get(ev)?.forEach(cb => cb(data)));
    });

    return () => { socket.disconnect(); socketRef.current = null; };
  }, [user]);

  const on = useCallback((ev, cb) => {
    if (!listenersRef.current.has(ev)) listenersRef.current.set(ev, new Set());
    listenersRef.current.get(ev).add(cb);
    return () => listenersRef.current.get(ev)?.delete(cb);
  }, []);

  const emit = useCallback((ev, data) => socketRef.current?.emit(ev, data), []);
  const isOnline = useCallback(id => online.has(id), [online]);

  return <Ctx.Provider value={{ on, emit, isOnline }}>{children}</Ctx.Provider>;
}

export const useSocket = () => useContext(Ctx);
