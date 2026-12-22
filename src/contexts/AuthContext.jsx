import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import api, { setSignedOutHandler } from '../lib/api';
import { closeSocket } from '../lib/realtime';
import { clearSession, readSession, saveSession } from '../lib/session';

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components -- the hook belongs with its provider
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};

export const AuthProvider = ({ children }) => {
  const client = useQueryClient();
  const [user, setUser] = useState(readSession);

  // Nothing of one account may stay behind for the next one on this device.
  const logout = useCallback(() => {
    clearSession();
    closeSocket();
    client.clear();
    setUser(null);
  }, [client]);

  useEffect(() => {
    setSignedOutHandler(logout);
    // Ends a session the server no longer accepts. Being offline does not.
    if (readSession()) api.get('/auth/verify').catch(() => {});
    return () => setSignedOutHandler(() => {});
  }, [logout]);

  const value = useMemo(() => {
    const start = async (path, body) => {
      const { data } = await api.post(path, body);
      client.clear();
      saveSession(data);
      setUser(data.user);
      return data.user;
    };
    return {
      user,
      logout,
      login: (email, password) => start('/auth/login', { email, password }),
      loginAsDemo: (role) => start('/auth/demo', { role }),
      updateUser: (changes) => {
        const updated = { ...user, ...changes };
        saveSession({ user: updated });
        setUser(updated);
      },
    };
  }, [client, logout, user]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
