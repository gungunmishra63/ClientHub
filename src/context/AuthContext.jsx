import { createContext, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';

const AuthContext = createContext(null);

const DEMO_USER_KEY = 'clienthub_demo_user';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isDemoMode, setIsDemoMode] = useState(!isFirebaseConfigured);

  useEffect(() => {
    if (isFirebaseConfigured && auth) {
      const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
        if (firebaseUser) {
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Account Manager',
            isDemo: false,
          });
          setIsDemoMode(false);
        } else {
          const savedDemo = localStorage.getItem(DEMO_USER_KEY);
          if (savedDemo) {
            setUser(JSON.parse(savedDemo));
            setIsDemoMode(true);
          } else {
            setUser(null);
          }
        }
        setLoading(false);
      });
      return () => unsubscribe();
    }

    const savedDemo = localStorage.getItem(DEMO_USER_KEY);
    if (savedDemo) {
      setUser(JSON.parse(savedDemo));
    }
    setIsDemoMode(true);
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Use Demo Mode or add .env keys.');
    }
    const cred = await signInWithEmailAndPassword(auth, email, password);
    localStorage.removeItem(DEMO_USER_KEY);
    setIsDemoMode(false);
    return cred.user;
  };

  const register = async (name, email, password) => {
    if (!isFirebaseConfigured || !auth) {
      throw new Error('Firebase is not configured. Use Demo Mode or add .env keys.');
    }
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    if (name?.trim()) {
      await updateProfile(cred.user, { displayName: name.trim() });
    }
    localStorage.removeItem(DEMO_USER_KEY);
    setIsDemoMode(false);
    return cred.user;
  };

  const loginDemo = (name = 'Alex Morgan', email = 'alex.morgan@clienthub.io') => {
    const demoUser = {
      uid: 'demo-user',
      email,
      displayName: name,
      isDemo: true,
    };
    localStorage.setItem(DEMO_USER_KEY, JSON.stringify(demoUser));
    setUser(demoUser);
    setIsDemoMode(true);
  };

  const logout = async () => {
    localStorage.removeItem(DEMO_USER_KEY);
    if (isFirebaseConfigured && auth && user && !user.isDemo) {
      await signOut(auth);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoMode,
        isFirebaseConfigured,
        login,
        register,
        loginDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
