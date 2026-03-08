import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import { authService } from '../services/AuthService';
import { User, AuthResponse } from '../types';

interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<AuthResponse>;
  register: (fullName: string, position: string, password: string) => Promise<AuthResponse>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const initAuth = async () => {
      if (authService.isAuthenticated()) {
        const currentUser = authService.getCurrentUser();
        setUser(currentUser);
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username: string, password: string): Promise<AuthResponse> => {
    const data = await authService.login(username, password);
    setUser({
      employeeId: data.employeeId.toString(),
      fullName: data.fullName,
      position: data.position,
    });
    return data;
  };

  const register = async (fullName: string, position: string, password: string): Promise<AuthResponse> => {
    const data = await authService.register(fullName, position, password);
    setUser({
      employeeId: data.employeeId.toString(),
      fullName: data.fullName,
      position: data.position,
    });
    return data;
  };

  const logout = (): void => {
    authService.logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};
