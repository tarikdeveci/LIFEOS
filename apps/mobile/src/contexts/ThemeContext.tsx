import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import { useColorScheme } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { parseThemePreference } from '@lifeos/shared'
import { saveSessionAppearance, watchSessionAppearance } from '@lifeos/shared/supabase'
import { supabase } from '../lib/supabase'
import { light, dark, type ColorScheme } from '../theme/tokens'

export type ThemeMode = 'light' | 'dark' | 'system'

interface ThemeContextValue {
  mode: ThemeMode
  colors: ColorScheme
  isDark: boolean
  setMode: (mode: ThemeMode) => void
}

const ThemeContext = createContext<ThemeContextValue | null>(null)

const STORAGE_KEY = '@lifeos/theme'

export function ThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme()
  const [mode, setModeState] = useState<ThemeMode>('system')
  const userChose = useRef(false)

  // Yerel seçim önce gelir. Yoksa (yeni cihaz, yeniden kurulum) hesaptaki tema uygulanır;
  // cihaz varsayılanı sunucuya yazılmaz, yalnız kullanıcının açık seçimi yazılır.
  useEffect(() => {
    let cancelled = false
    let stopWatching: (() => void) | undefined
    const init = async () => {
      const local = parseThemePreference(await AsyncStorage.getItem(STORAGE_KEY).catch(() => null))
      if (cancelled) return
      if (local) {
        if (!userChose.current) setModeState(local)
        return
      }
      stopWatching = watchSessionAppearance(supabase, ({ theme }) => {
        if (!theme || userChose.current) return
        setModeState(theme)
        void AsyncStorage.setItem(STORAGE_KEY, theme)
      })
    }
    void init()
    return () => {
      cancelled = true
      stopWatching?.()
    }
  }, [])

  const isDark = mode === 'system' ? systemScheme === 'dark' : mode === 'dark'
  const colors = isDark ? dark : light

  function setMode(next: ThemeMode) {
    userChose.current = true
    setModeState(next)
    void AsyncStorage.setItem(STORAGE_KEY, next)
    saveSessionAppearance(supabase, { theme: next }).catch((err: unknown) => {
      console.warn('[theme] hesaba yazılamadı', err)
    })
  }

  return (
    <ThemeContext.Provider value={{ mode, colors, isDark, setMode }}>
      {children}
    </ThemeContext.Provider>
  )
}

/** Alt ağacı verilen renk şemasına zorlar (yıl hikâyesinin gece teması); kullanıcının tema seçimi değişmez. */
export function ThemeOverride({ colors, children }: { colors: ColorScheme; children: ReactNode }) {
  const parent = useTheme()
  return <ThemeContext.Provider value={{ ...parent, colors, isDark: true }}>{children}</ThemeContext.Provider>
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider')
  return ctx
}
