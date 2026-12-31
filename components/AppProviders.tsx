'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { MotionConfig } from 'motion/react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { DEFAULT_SETTINGS } from '@/lib/defaults';
import { fetchPublicSettings } from '@/lib/firestore-client';
import type { PublicSettings } from '@/lib/types';

// ============================================================================
// Theme Context
// ============================================================================
type ThemeMode = 'light' | 'dark';

interface ThemeContextValue {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  toggleTheme: () => {},
  setTheme: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

// ============================================================================
// Public Business Settings Context
// ============================================================================
interface SettingsContextValue {
  settings: PublicSettings;
  loading: boolean;
  refreshSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue>({
  settings: DEFAULT_SETTINGS,
  loading: true,
  refreshSettings: async () => {},
});

export function useBusinessSettings() {
  return useContext(SettingsContext);
}

// ============================================================================
// Firebase Auth Context
// ============================================================================
interface AuthContextValue {
  user: User | null;
  authReady: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authReady: false,
});

export function useFirebaseAuth() {
  return useContext(AuthContext);
}

// ============================================================================
// Error Boundary
// ============================================================================
class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#FFFFFF] dark:bg-[#0B0D10] text-[#0F1115] dark:text-[#F4F5F7]">
          <div className="max-w-md w-full p-8 rounded-[16px] border border-[#E8EAEE] dark:border-[#232830] bg-[#F7F8FA] dark:bg-[#14171C]">
            <h2 className="text-[24px] font-semibold mb-3">
              Something went wrong
            </h2>
            <p className="text-[16px] text-[#5F6673] dark:text-[#9AA1AD] mb-6">
              Please reload the page. If the problem continues, reach Tinafix
              Electronics &amp; Electricals directly on WhatsApp.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="h-12 px-6 rounded-[12px] bg-[#0B2D48] dark:bg-[#1B5583] text-white font-medium hover:bg-[#143F63] dark:hover:bg-[#23689E] transition-colors"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeMode>('light');
  const [settings, setSettings] = useState<PublicSettings>(DEFAULT_SETTINGS);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Sync theme with initial device preference or saved choice
  useEffect(() => {
    let active = true;
    try {
      const stored = localStorage.getItem('tinafix-theme');
      const resolved: ThemeMode =
        stored === 'dark' || stored === 'light'
          ? stored
          : window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light';
      document.documentElement.classList.toggle('dark', resolved === 'dark');
      Promise.resolve().then(() => {
        if (active) setThemeState(resolved);
      });
    } catch {
      // Ignore storage errors
    }
    return () => {
      active = false;
    };
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    document.documentElement.classList.toggle('dark', mode === 'dark');
    try {
      localStorage.setItem('tinafix-theme', mode);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem('tinafix-theme', next);
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const refreshSettings = useCallback(async () => {
    setSettingsLoading(true);
    const data = await fetchPublicSettings();
    setSettings(data);
    setSettingsLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    fetchPublicSettings()
      .then((data) => {
        if (active) setSettings(data);
      })
      .finally(() => {
        if (active) setSettingsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  return (
    <AppErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
          <SettingsContext.Provider
            value={{ settings, loading: settingsLoading, refreshSettings }}
          >
            <AuthContext.Provider value={{ user, authReady }}>
              {children}
            </AuthContext.Provider>
          </SettingsContext.Provider>
        </ThemeContext.Provider>
      </MotionConfig>
    </AppErrorBoundary>
  );
}
