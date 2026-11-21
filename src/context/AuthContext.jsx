/**
 * @file AuthContext.jsx
 * Context for managing current staff authentication and permissions.
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getCurrentUser, login as authLogin, logout as authLogout, canAccessRoute } from '../services/authService';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => getCurrentUser());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Listen for cross-component or cross-tab login/logout events
    const handleAuthChange = (e) => {
      setUser(e.detail || getCurrentUser());
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('srh_auth_change', handleAuthChange);
      window.addEventListener('storage', handleAuthChange);
    }

    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('srh_auth_change', handleAuthChange);
        window.removeEventListener('storage', handleAuthChange);
      }
    };
  }, []);

  const login = useCallback(async (username, password, rememberMe = true) => {
    setLoading(true);
    try {
      const res = await authLogin(username, password, rememberMe);
      if (res.success) {
        setUser(res.user);
      }
      return res;
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setLoading(true);
    try {
      await authLogout();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const checkPermission = useCallback(
    (requiredRoute) => {
      return canAccessRoute(user, requiredRoute);
    },
    [user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
        canAccessRoute: checkPermission
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
