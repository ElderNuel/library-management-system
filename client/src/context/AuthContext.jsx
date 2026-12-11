import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import axios from 'axios';

const TOKEN_KEY = 'token';
const LEGACY_TOKEN_KEY = 'library_jwt_token';
const USER_KEY = 'library_auth_user';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const AuthContext = createContext(null);

function extractToken(payload) {
  if (!payload || typeof payload !== 'object') return '';
  return (
    payload.access_token ||
    payload.accessToken ||
    payload.token ||
    payload.data?.access_token ||
    payload.data?.accessToken ||
    payload.data?.token ||
    ''
  );
}

function extractUser(payload, fallbackEmail = '') {
  if (!payload || typeof payload !== 'object') {
    return fallbackEmail ? { email: fallbackEmail } : null;
  }
  const candidate = payload.user || payload.data?.user || null;
  if (candidate && typeof candidate === 'object') return candidate;
  if (payload.email || fallbackEmail) {
    return { email: payload.email || fallbackEmail, name: payload.name || '' };
  }
  return null;
}

function readInitialUser() {
  try {
    const raw = window.localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readInitialToken() {
  try {
    return (
      window.localStorage.getItem(TOKEN_KEY) ||
      window.localStorage.getItem(LEGACY_TOKEN_KEY) ||
      ''
    );
  } catch {
    return '';
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readInitialToken);
  const [user, setUser] = useState(readInitialUser);

  const persistSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    try {
      if (nextToken) {
        window.localStorage.setItem(TOKEN_KEY, nextToken);
        window.localStorage.setItem(LEGACY_TOKEN_KEY, nextToken);
      } else {
        window.localStorage.removeItem(TOKEN_KEY);
        window.localStorage.removeItem(LEGACY_TOKEN_KEY);
      }
      if (nextUser) {
        window.localStorage.setItem(USER_KEY, JSON.stringify(nextUser));
      } else {
        window.localStorage.removeItem(USER_KEY);
      }
    } catch {
      // Ignore storage write errors
    }
  }, []);

  const login = useCallback(
    async ({ email, password }) => {
      const response = await axios.post(`${API_URL}/auth/login`, {
        email,
        password,
      });
      const jwt = extractToken(response.data);
      if (!jwt) {
        throw new Error('Login succeeded but no JWT token was returned by the server.');
      }
      const sessionUser = extractUser(response.data, email);
      persistSession(jwt, sessionUser);
      return { token: jwt, user: sessionUser, raw: response.data };
    },
    [persistSession]
  );

  const register = useCallback(
    async ({ name, email, password }) => {
      const body = name ? { name, email, password } : { email, password };
      const response = await axios.post(`${API_URL}/auth/register`, body);
      const jwt = extractToken(response.data);
      const sessionUser = extractUser(response.data, email);
      if (jwt) {
        persistSession(jwt, sessionUser);
      }
      return { token: jwt, user: sessionUser, raw: response.data };
    },
    [persistSession]
  );

  const logout = useCallback(() => {
    persistSession('', null);
  }, [persistSession]);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
    }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}