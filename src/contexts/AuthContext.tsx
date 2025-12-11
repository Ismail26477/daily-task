import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '@/types/attendance';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Mock users for demo
const mockUsers: { email: string; password: string; user: User }[] = [
  {
    email: 'admin@company.com',
    password: 'admin123',
    user: {
      id: '1',
      email: 'admin@company.com',
      name: 'Admin User',
      role: 'admin',
      department: 'Management',
      createdAt: new Date(),
    },
  },
  {
    email: 'john@company.com',
    password: 'john123',
    user: {
      id: '2',
      email: 'john@company.com',
      name: 'John Smith',
      role: 'employee',
      department: 'Engineering',
      createdAt: new Date(),
    },
  },
  {
    email: 'sarah@company.com',
    password: 'sarah123',
    user: {
      id: '3',
      email: 'sarah@company.com',
      name: 'Sarah Johnson',
      role: 'employee',
      department: 'Design',
      createdAt: new Date(),
    },
  },
];

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for stored session
    const storedUser = localStorage.getItem('attendanceUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const foundUser = mockUsers.find(
      u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );

    if (foundUser) {
      setUser(foundUser.user);
      localStorage.setItem('attendanceUser', JSON.stringify(foundUser.user));
      setIsLoading(false);
      return { success: true };
    }

    setIsLoading(false);
    return { success: false, error: 'Invalid email or password' };
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('attendanceUser');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        login,
        logout,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
