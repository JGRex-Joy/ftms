import { createContext, useContext, useState } from 'react';
import { login as apiLogin } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
  });

  const loginFn = async (username, password) => {
    const data = await apiLogin({ username, password });
    localStorage.setItem('token', data.token);
    const userData = {
      username: data.username,
      role: data.role,
      teamId: data.teamId,
      teamName: data.teamName
    };
    localStorage.setItem('user', JSON.stringify(userData));
    setUser(userData);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  const isAdmin = user?.role === 'ADMIN';
  const isManager = user?.role === 'MANAGER';
  const isPlayer = user?.role === 'PLAYER';
  const isAdminOrManager = isAdmin || isManager;

  return (
    <AuthContext.Provider value={{ user, login: loginFn, logout, isAdmin, isManager, isPlayer, isAdminOrManager }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
