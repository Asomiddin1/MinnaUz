import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
  applyThemePreference,
  loadThemePreference,
  saveThemePreference,
  type ThemePreference,
} from '../lib/theme';

type ThemeContextValue = {
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

type ThemeProviderProps = {
  children: ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    let isMounted = true;

    void loadThemePreference().then((storedPreference) => {
      if (!isMounted) {
        return;
      }

      applyThemePreference(storedPreference);
      setPreferenceState(storedPreference);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      preference,
      setPreference: (nextPreference) => {
        applyThemePreference(nextPreference);
        setPreferenceState(nextPreference);
        void saveThemePreference(nextPreference);
      },
    }),
    [preference]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemePreference() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useThemePreference must be used inside ThemeProvider');
  }

  return context;
}
