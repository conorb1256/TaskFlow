import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  authApi,
  getToken,
  setToken,
  clearToken,
  type AuthResponse,
  type User,
} from '../lib/api';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<{ message: string }>;
  verifyEmail: (token: string) => Promise<void>;
  resendVerification: (email: string) => Promise<{ message: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // On startup, if a token exists, validate it by fetching the user.
    if (!getToken()) {
      setLoading(false);
      return;
    }
    authApi
      .me()
      .then((res) => setUser(res.user))
      .catch(() => clearToken()) // token invalid/expired — drop it
      .finally(() => setLoading(false));
  }, []);

  // Persist a successful auth response (login or verification) as the session.
  function establishSession(res: AuthResponse) {
    setToken(res.token);
    setUser(res.user);
  }

  async function login(email: string, password: string) {
    establishSession(await authApi.login(email, password));
  }

  async function register(email: string, password: string) {
    // Returns a "check your email" message; does NOT start a session.
    return authApi.register(email, password);
  }

  async function verifyEmail(token: string) {
    establishSession(await authApi.verify(token));
  }

  async function resendVerification(email: string) {
    return authApi.resend(email);
  }

  function logout() {
    clearToken();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, verifyEmail, resendVerification, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
