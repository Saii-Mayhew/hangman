import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [username, setUsername] = useState(() => localStorage.getItem('username') || '');
  const login = (name) => {
    localStorage.setItem('username', name.trim());
    setUsername(name.trim());
  };
  const logout = () => {
    localStorage.removeItem('username');
    setUsername('');
  };
  const value = { username, isLoggedIn: Boolean(username), login, logout };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);