'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { ThemeAnimationType, useModeAnimation } from 'react-theme-switch-animation'
import { useTheme, type Theme } from './hooks'

export const TELEGRAM_THEME_ANIMATION = {
  animationType: ThemeAnimationType.CIRCLE,
  duration: 400,
  easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
} as const

const ThemeContext = createContext<{
  theme: Theme
  setTheme: (next: Theme) => void
  toggle: () => void
}>({
  theme: 'light',
  setTheme: () => {},
  toggle: () => {},
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { theme, setTheme, toggle } = useTheme()
  const value = useMemo(() => ({ theme, setTheme, toggle }), [theme, setTheme, toggle])
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useThemeCtx = () => useContext(ThemeContext)

/** Returns theme state plus a ref and click handler for Telegram-style circular reveal animation. */
export function useAnimatedTheme() {
  const { theme, setTheme } = useThemeCtx()
  const { ref, toggleSwitchTheme } = useModeAnimation({
    ...TELEGRAM_THEME_ANIMATION,
    isDarkMode: theme === 'dark',
    onDarkModeChange: (isDark) => {
      setTheme(isDark ? 'dark' : 'light')
    },
  })
  return { theme, setTheme, ref, toggleSwitchTheme }
}
