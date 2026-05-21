import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ChatPage from './pages/ChatPage';
import ProfilePage from './pages/ProfilePage';

function Guard({ auth, children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loader-screen"><div className="g-spinner"/></div>;
  if (auth && !user) return <Navigate to="/login" replace/>;
  if (!auth && user) return <Navigate to="/" replace/>;
  return children;
}

function Routes_() {
  return (
    <Routes>
      <Route path="/login"    element={<Guard auth={false}><LoginPage/></Guard>}/>
      <Route path="/register" element={<Guard auth={false}><RegisterPage/></Guard>}/>
      <Route path="/"         element={<Guard auth><ChatPage/></Guard>}/>
      <Route path="/chat/:id" element={<Guard auth><ChatPage/></Guard>}/>
      <Route path="/profile"  element={<Guard auth><ProfilePage/></Guard>}/>
      <Route path="*"         element={<Navigate to="/" replace/>}/>
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <BrowserRouter>
          <Routes_/>
          <Toaster position="top-right" toastOptions={{
            style: { background:'#161B22', color:'#F5F5F5', border:'1px solid #30363D', fontSize:'13px' },
            duration: 3000,
          }}/>
        </BrowserRouter>
      </SocketProvider>
    </AuthProvider>
  );
}
