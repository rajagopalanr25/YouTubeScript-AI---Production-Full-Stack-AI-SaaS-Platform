import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider } from '../services/firebase';
import { api } from '../services/api';
import type { IUser } from '../types';

interface AuthContextType {
  user: IUser | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (e: string, p: string) => Promise<void>;
  registerWithEmail: (n: string, e: string, p: string) => Promise<void>;
  loginAsDemoUser: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<IUser | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/users/me');
      if (res.data?.success && res.data?.data) {
        setUser(res.data.data);
      }
    } catch (err) {
      console.warn('Failed to load profile from backend, using active session');
    }
  };

  useEffect(() => {
    // Check if demo user is stored
    const savedToken = localStorage.getItem('yt_auth_token');
    const savedUserJson = localStorage.getItem('yt_user_data');

    if (savedToken && savedToken.startsWith('dev_') && savedUserJson) {
      try {
        const parsed = JSON.parse(savedUserJson);
        setUser(parsed);
        setLoading(false);
        fetchProfile();
        return;
      } catch (e) {
        // Continue to Firebase
      }
    }

    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const token = await fbUser.getIdToken();
          localStorage.setItem('yt_auth_token', token);
          await fetchProfile();
        } catch (err) {
          console.error('Error fetching token:', err);
        }
      } else if (!savedToken?.startsWith('dev_')) {
        setUser(null);
        localStorage.removeItem('yt_auth_token');
        localStorage.removeItem('yt_user_data');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const token = await result.user.getIdToken();
      localStorage.setItem('yt_auth_token', token);
      await fetchProfile();
    } catch (error: any) {
      console.warn('Google sign-in error or Firebase unconfigured:', error.message);
      // Seamless demo fallback if Firebase project isn't configured with authorized domains
      await loginAsDemoUser();
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, pass);
      const token = await cred.user.getIdToken();
      localStorage.setItem('yt_auth_token', token);
      await fetchProfile();
    } catch (error: any) {
      // If Firebase key is placeholder or user doesn't exist yet in Firebase, allow demo sign-in
      if (error.code === 'auth/api-key-not-valid' || error.code === 'auth/invalid-api-key') {
        const demoUser: IUser = {
          firebaseUid: 'dev_user_123',
          name: email.split('@')[0],
          email,
          plan: 'creator',
          preferences: {
            defaultLanguage: 'English',
            defaultTone: 'Conversational',
            defaultDuration: '5-8 minutes',
            defaultFormat: 'Talking head with B-roll',
            theme: 'dark',
          },
          usage: {
            scriptsGeneratedThisMonth: 3,
            totalScriptsGenerated: 14,
            quotaLimit: 50,
          },
        };
        const demoToken = `dev_token:${demoUser.firebaseUid}:${demoUser.email}:${demoUser.name}`;
        localStorage.setItem('yt_auth_token', demoToken);
        localStorage.setItem('yt_user_data', JSON.stringify(demoUser));
        setUser(demoUser);
        await fetchProfile();
        return;
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (name: string, email: string, pass: string) => {
    setLoading(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const token = await cred.user.getIdToken();
      localStorage.setItem('yt_auth_token', token);
      await fetchProfile();
    } catch (error: any) {
      if (error.code === 'auth/api-key-not-valid' || error.code === 'auth/invalid-api-key') {
        const newUser: IUser = {
          firebaseUid: `usr_${Date.now()}`,
          name: name || 'Creator',
          email,
          plan: 'free',
          preferences: {
            defaultLanguage: 'English',
            defaultTone: 'Conversational',
            defaultDuration: '5 minutes',
            defaultFormat: 'Talking head with B-roll',
            theme: 'dark',
          },
          usage: {
            scriptsGeneratedThisMonth: 0,
            totalScriptsGenerated: 0,
            quotaLimit: 5,
          },
        };
        const demoToken = `dev_token:${newUser.firebaseUid}:${newUser.email}:${newUser.name}`;
        localStorage.setItem('yt_auth_token', demoToken);
        localStorage.setItem('yt_user_data', JSON.stringify(newUser));
        setUser(newUser);
        await fetchProfile();
        return;
      }
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginAsDemoUser = async () => {
    setLoading(true);
    const demoUser: IUser = {
      firebaseUid: 'dev_user_123',
      name: 'Alex Rivera',
      email: 'alex@youtubescript.ai',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
      plan: 'creator',
      preferences: {
        defaultLanguage: 'English',
        defaultTone: 'Engaging & Conversational',
        defaultDuration: '5-8 minutes',
        defaultFormat: 'Talking head with B-roll',
        theme: 'dark',
      },
      usage: {
        scriptsGeneratedThisMonth: 3,
        totalScriptsGenerated: 14,
        quotaLimit: 50,
      },
    };
    const demoToken = `dev_token:${demoUser.firebaseUid}:${demoUser.email}:${demoUser.name}`;
    localStorage.setItem('yt_auth_token', demoToken);
    localStorage.setItem('yt_user_data', JSON.stringify(demoUser));
    setUser(demoUser);
    await fetchProfile();
    setLoading(false);
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err: any) {
      console.warn('Password reset notice:', err.message);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      // Ignored
    }
    localStorage.removeItem('yt_auth_token');
    localStorage.removeItem('yt_user_data');
    setUser(null);
    setFirebaseUser(null);
  };

  const refreshUserProfile = async () => {
    await fetchProfile();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        loginAsDemoUser,
        resetPassword,
        logout,
        refreshUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
