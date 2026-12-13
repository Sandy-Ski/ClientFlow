
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  loginUser,
  getCurrentUser,
  updateProfile,
  logoutUser,
} from '../services/authService';

import {
  clearAccessToken,
} from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check whether the user already has an active session.
  useEffect(() => {
    let isMounted = true;

    const checkAuthentication = async () => {
      try {
        const currentUser = await getCurrentUser();

        if (isMounted) {
          setUser(currentUser);
        }
      } catch {
        clearAccessToken();

        if (isMounted) {
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    checkAuthentication();

    return () => {
      isMounted = false;
    };
  }, []);

  // Login: authenticate using the user's credentials.
  const login = useCallback(async (credentials) => {
    const loggedInUser = await loginUser(credentials);

    setUser(loggedInUser);

    return loggedInUser;
  }, []);

  // Update the authenticated user's profile.
  const updateUser = useCallback(async (profileData) => {
    const updatedUser = await updateProfile(profileData);

    setUser(updatedUser);

    return updatedUser;
  }, []);

  // Logout: revoke the current refresh-token session.
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      isAuthenticated: Boolean(user),
      login,
      updateUser,
      logout,
    }),
    [user, isLoading, login, updateUser, logout]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}
