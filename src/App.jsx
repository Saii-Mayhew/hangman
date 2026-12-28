import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Game from './pages/Game';

function AppRoutes() {
  const { isLoggedIn } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={isLoggedIn ? <Navigate to="/game" /> : <Login />} />
      <Route path="/game" element={isLoggedIn ? <Game /> : <Navigate to="/login" />} />
      <Route path="*" element={<Navigate to={isLoggedIn ? '/game' : '/login'} />} />
    </Routes>
  );
}

export default function App() {
  return <AuthProvider><HashRouter><AppRoutes /></HashRouter></AuthProvider>;
}