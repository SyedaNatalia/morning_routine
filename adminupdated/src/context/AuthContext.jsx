import { createContext, useContext, useState } from 'react';
import { api } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('adminToken'));
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const login = async (username, password) => {
    setLoading(true);
    setError('');
    try {
      const result = await api.login(username, password);
      if (result.success) {
        localStorage.setItem('adminToken', result.token);
        setToken(result.token);
        return true;
      } else {
        setError(result.message || 'Login failed');
        return false;
      }
    } catch (e) {
      setError('Could not reach the server. Is the backend running?');
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('adminToken');
    setToken(null);
  };

  return (
    <AuthContext.Provider value={{ token, isAuthenticated: !!token, login, logout, error, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
