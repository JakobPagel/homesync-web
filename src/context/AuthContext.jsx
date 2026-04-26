import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On first load, if we have a saved token, fetch the user
  useEffect(() => {
    const token = localStorage.getItem('homesync_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me/')
      .then((res) => setUser(res.data))
      .catch(() => localStorage.removeItem('homesync_token'))
      .finally(() => setLoading(false));
  }, []);

  const login = async (username, password) => {
    const res = await api.post('/auth/login/', { username, password });
    localStorage.setItem('homesync_token', res.data.token);
    setUser(res.data.user);
  };

  const register = async (username, email, password) => {
    const res = await api.post('/auth/register/', { username, email, password });
    localStorage.setItem('homesync_token', res.data.token);
    setUser(res.data.user);
  };

  const logout = () => {
    localStorage.removeItem('homesync_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}