import { createContext, useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService.js';
import { tokenStorage, userStorage } from '../utils/storage.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => userStorage.get());
  const [loading, setLoading] = useState(() => Boolean(tokenStorage.get()));

  const refreshProfile = useCallback(async () => {
    const token = tokenStorage.get();
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await authService.getMe();
      setUser(res.data.user);
      userStorage.set(res.data.user);
    } catch {
      tokenStorage.remove();
      userStorage.remove();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  const login = async (role, credentials) => {
    const res =
      role === 'librarian'
        ? await authService.loginLibrarian(credentials)
        : await authService.loginStudent(credentials);

    tokenStorage.set(res.data.token);
    userStorage.set(res.data.user);
    setUser(res.data.user);
    return res.data.user;
  };

  const registerStudent = async (payload) => {
    const res = await authService.registerStudent(payload);
    tokenStorage.set(res.data.token);
    userStorage.set(res.data.user);
    setUser(res.data.user);
    return res.data.user;
  };

  const registerLibrarian = async (payload) => {
    const res = await authService.registerLibrarian(payload);
    // Pending verification — do not store token or log in
    return res.data.user;
  };

  const updateCurrentUser = async (updates) => {
    const res = await authService.updateMe(updates);
    setUser(res.data.user);
    userStorage.set(res.data.user);
    return res.data.user;
  };

  const logout = async () => {
    try {
      if (tokenStorage.get()) {
        await authService.logout();
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      tokenStorage.remove();
      userStorage.remove();
      setUser(null);
    }
  };

  const roleUpper = user?.role?.toUpperCase();

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin: roleUpper === 'ADMIN',
        isLibrarian: roleUpper === 'LIBRARIAN' || roleUpper === 'ADMIN',
        isStudent: roleUpper === 'STUDENT',
        login,
        registerStudent,
        registerLibrarian,
        updateCurrentUser,
        refreshProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
