'use client'

import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import type { ThemePreference } from '@lifeos/shared'
import { saveSessionAppearance, watchSessionAppearance } from '@lifeos/shared/supabase'
import { supabase } from '@/lib/supabase/client'

export type Theme = 'light' | 'dark'

const THEME_KEY = 'lifeos_theme'

interface ThemeContextValue {
  theme: Theme
  setTheme: (t: Theme) => void
  isDark: boolean
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'light',
  setTheme: () => {},
  isDark: false,
})

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>('light')
  const userChose = useRef(false)

  // Yerel seçim önce gelir. Yoksa hesaptaki tema (mobilde seçilmiş olabilir) uygulanır;
  // varsayılan sunucuya yazılmaz, yalnız kullanıcının açık seçimi yazılır.
  useEffect(() => {
    const stored = localStorage.getItem(THEME_KEY)
    const t = stored === 'dark' ? 'dark' : 'light'
    apply(t)
    setThemeState(t)
    if (stored === 'dark' || stored === 'light') return

    return watchSessionAppearance(supabase, ({ theme: remote }) => {
      if (!remote || userChose.current) return
      const resolved = resolveTheme(remote)
      apply(resolved)
      setThemeState(resolved)
      localStorage.setItem(THEME_KEY, resolved)
    })
  }, [])

  function apply(t: Theme) {
    const root = document.documentElement
    if (t === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }

  function setTheme(t: Theme) {
    userChose.current = true
    setThemeState(t)
    localStorage.setItem(THEME_KEY, t)
    apply(t)
    saveSessionAppearance(supabase, { theme: t }).catch((err: unknown) => {
      console.warn('[theme] hesaba yazılamadı', err)
    })
  }

  return (
    <ThemeContext.Provider value={{ theme, setTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  )
}

/** Web yalnız açık/koyu bilir; mobilden gelen "sistem" tarayıcının tercihine çevrilir. */
function resolveTheme(pref: ThemePreference): Theme {
  if (pref !== 'system') return pref
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function useTheme() {
  return useContext(ThemeContext)
}
