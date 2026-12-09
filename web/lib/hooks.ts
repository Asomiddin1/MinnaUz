'use client'

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'minna-theme'
const THEME_EVENT = 'minna-theme-change'

let cachedTheme: Theme | null = null

function subscribeTheme(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      cachedTheme = e.newValue === 'light' ? 'light' : 'dark'
      callback()
    }
  }
  window.addEventListener('storage', onStorage)
  window.addEventListener(THEME_EVENT, callback)
  return () => {
    window.removeEventListener('storage', onStorage)
    window.removeEventListener(THEME_EVENT, callback)
  }
}

function getThemeSnapshot(): Theme {
  if (cachedTheme !== null) return cachedTheme
  try {
    cachedTheme = window.localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    cachedTheme = 'dark'
  }
  return cachedTheme
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribeTheme, getThemeSnapshot, () => 'dark' as Theme)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', theme === 'dark')
    root.style.colorScheme = theme
  }, [theme])

  const setTheme = useCallback((next: Theme) => {
    const root = document.documentElement
    cachedTheme = next
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore storage errors
    }
    root.classList.toggle('dark', next === 'dark')
    root.style.colorScheme = next
    window.dispatchEvent(new Event(THEME_EVENT))
  }, [])

  const toggle = useCallback(() => {
    const next: Theme = getThemeSnapshot() === 'dark' ? 'light' : 'dark'
    setTheme(next)
  }, [setTheme])

  return { theme, setTheme, toggle }
}

/** Adds `.scrolling` to <html> only while the page is moving, so scrollbars stay hidden at rest. */
export function useScrollbarAutohide() {
  useEffect(() => {
    let timer: number | undefined
    const onScroll = () => {
      document.documentElement.classList.add('scrolling')
      window.clearTimeout(timer)
      timer = window.setTimeout(() => document.documentElement.classList.remove('scrolling'), 900)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.clearTimeout(timer)
    }
  }, [])
}

export function useReveal<T extends HTMLElement>(delay = 0) {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          window.setTimeout(() => node.classList.add('is-visible'), delay)
          observer.disconnect()
        }
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [delay])

  return ref
}

export function useScrollProgress() {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return progress
}
