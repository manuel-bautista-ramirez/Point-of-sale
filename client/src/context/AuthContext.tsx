import {
  createContext, useContext, useState, useEffect, useMemo, useCallback, ReactNode,
} from 'react';
import api from '../api/axios';

interface User {
  id:    number;
  name:  string;
  email: string;
  role:  'admin' | 'cajero';
}

interface AuthContextType {
  user:    User | null;
  loading: boolean;
  login:   (email: string, password: string) => Promise<void>;
  logout:  () => void;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkAuth = useCallback(async (signal?: AbortSignal) => {
    try {
      const { data } = await api.get('/auth/me', { signal });
      if (!signal?.aborted) {
        setUser(data);
        localStorage.setItem('pos_user', JSON.stringify(data));
      }
    } catch (err: any) {
      if (err.name === 'AbortError' || signal?.aborted) return;
      console.error('Error checking auth:', err);
      setUser(null);
      localStorage.removeItem('pos_user');
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const abortController = new AbortController();
    checkAuth(abortController.signal);
    return () => abortController.abort();
  }, [checkAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('pos_user', JSON.stringify(data.user));
    setUser(data.user);
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    } finally {
      localStorage.removeItem('pos_user');
      setUser(null);
    }
  }, []);

  const value = useMemo(() => ({
    user,
    loading,
    login,
    logout,
    isAdmin: user?.role === 'admin',
  }), [user, loading]);

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
