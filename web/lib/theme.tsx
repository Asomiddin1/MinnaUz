'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import { useTheme, type Theme } from './hooks'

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
