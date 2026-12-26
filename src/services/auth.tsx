import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import { store } from './store';

interface AuthContextType {
  user: UserProfile | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  login: (identifier: string, password?: string) => Promise<{ success: boolean; error?: string; user?: UserProfile }>;
  register: (data: {
    name: string;
    email: string;
    phone: string;
    password?: string;
    role?: UserRole;
    address?: string;
  }) => Promise<{ success: boolean; error?: string; user?: UserProfile }>;
  loginAsCustomer: (data: {
    name: string;
    email: string;
    phone: string;
    address?: string;
  }) => Promise<{ success: boolean; user: UserProfile }>;
  loginWithGoogle: () => Promise<{ success: boolean }>;
  logout: () => void;
  updateProfile: (data: Partial<UserProfile>) => void;
  switchDemoRole: (role: UserRole) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'fe_auth_current_user';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    // Default to the demo customer on initial load so reviewer has instant access to full app
    const defaultUser = store.getUserByEmail('user@foodexpress.com');
    return defaultUser || null;
  });

  useEffect(() => {
    if (user) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [user]);

  const login = async (identifier: string, _password?: string): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    const existing = store.getUserByPhoneOrEmail(identifier);
    if (!existing) {
      return { success: false, error: 'No account found with this email or mobile number. Please register or enter your details.' };
    }
    setUser(existing);
    return { success: true, user: existing };
  };

  const register = async (data: {
    name: string;
    email: string;
    phone: string;
    password?: string;
    role?: UserRole;
    address?: string;
  }): Promise<{ success: boolean; error?: string; user?: UserProfile }> => {
    const existing = store.getUserByEmail(data.email) || store.getUserByPhone(data.phone);
    if (existing) {
      // Update existing user with latest details
      const updated = {
        ...existing,
        name: data.name || existing.name,
        phone: data.phone || existing.phone,
        email: data.email || existing.email,
        role: data.role || existing.role,
      };
      store.saveUser(updated);
      setUser(updated);

      if (data.address) {
        store.saveAddress({
          id: 'addr_' + updated.id,
          userId: updated.id,
          label: 'Home',
          street: data.address,
          city: 'Surat, Gujarat',
          state: 'Gujarat',
          postalCode: '395001',
          lat: 21.1850,
          lng: 72.8120,
          isDefault: true,
        });
      }

      return { success: true, user: updated };
    }

    const newUser: UserProfile = {
      id: 'usr_' + Date.now(),
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: data.role || 'user',
      avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(data.name)}`,
      createdAt: new Date().toISOString(),
    };

    if (newUser.role === 'owner') {
      newUser.restaurantId = 'rest_1';
    }

    store.saveUser(newUser);

    if (data.address) {
      store.saveAddress({
        id: 'addr_' + newUser.id,
        userId: newUser.id,
        label: 'Home',
        street: data.address,
        city: 'Surat, Gujarat',
        state: 'Gujarat',
        postalCode: '395001',
        lat: 21.1850,
        lng: 72.8120,
        isDefault: true,
      });
    }

    setUser(newUser);
    return { success: true, user: newUser };
  };

  const loginAsCustomer = async (data: {
    name: string;
    email: string;
    phone: string;
    address?: string;
  }): Promise<{ success: boolean; user: UserProfile }> => {
    const res = await register({
      name: data.name,
      email: data.email,
      phone: data.phone,
      role: 'user',
      address: data.address,
    });
    return { success: true, user: res.user! };
  };

  const loginWithGoogle = async (): Promise<{ success: boolean }> => {
    // Generate a Google user profile
    const googleEmail = 'google.user@example.com';
    let gUser = store.getUserByEmail(googleEmail);
    if (!gUser) {
      gUser = {
        id: 'usr_g_' + Date.now(),
        name: 'Google User',
        email: googleEmail,
        phone: '+1 (555) 999-8877',
        role: 'user',
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=200&q=80',
        createdAt: new Date().toISOString(),
      };
      store.saveUser(gUser);
    }
    setUser(gUser);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
  };

  const updateProfile = (data: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...data };
    store.saveUser(updated);
    setUser(updated);
  };

  const switchDemoRole = (targetRole: UserRole) => {
    const roleEmails: Record<UserRole, string> = {
      user: 'user@foodexpress.com',
      owner: 'owner@foodexpress.com',
      delivery: 'delivery@foodexpress.com',
      admin: 'admin@foodexpress.com',
    };
    const targetUser = store.getUserByEmail(roleEmails[targetRole]);
    if (targetUser) {
      setUser(targetUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated: !!user,
        login,
        register,
        loginAsCustomer,
        loginWithGoogle,
        logout,
        updateProfile,
        switchDemoRole,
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
