import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { getTranslations, type Language, type Translations, LANG_STORAGE_KEY } from '../i18n'
import { parseLanguagePreference } from '@lifeos/shared'
import { saveSessionAppearance, watchSessionAppearance } from '@lifeos/shared/supabase'
import { supabase } from '../lib/supabase'
import { deviceLocale, resolveLanguage } from '../utils/language'

interface LangContextValue {
  lang: Language
  setLang: (l: Language) => void
  t: Translations
}

// Kayıtlı seçim okunana kadar cihaz dili geçerli (#1). Bileşen dışı kod (bildirim,
// AI istekleri, uyarılar) dili `getCurrentLang` / `getCurrentT` ile okur.
let currentLang: Language = resolveLanguage(null, deviceLocale())

export function getCurrentLang(): Language {
  return currentLang
}

export function getCurrentT(): Translations {
  return getTranslations(currentLang)
}

/** Provider dışında (widget, arka plan görevi) kayıtlı seçimi de hesaba katar. */
export async function loadStoredLang(): Promise<Language> {
  const stored = await AsyncStorage.getItem(LANG_STORAGE_KEY).catch(() => null)
  currentLang = resolveLanguage(stored, deviceLocale())
  return currentLang
}

const LangContext = createContext<LangContextValue>({
  lang: currentLang,
  setLang: () => {},
  t: getTranslations(currentLang),
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(currentLang)
  const userChose = useRef(false)

  // Yerel seçim önce gelir. Yoksa cihaz dili geçerli olur ve hesapta kayıtlı dil gelince o
  // uygulanır; cihaz dili sunucuya yazılmaz, yalnız kullanıcının açık seçimi yazılır.
  useEffect(() => {
    let cancelled = false
    let stopWatching: (() => void) | undefined
    const init = async () => {
      const stored = await AsyncStorage.getItem(LANG_STORAGE_KEY).catch(() => null)
      if (cancelled || userChose.current) return
      currentLang = resolveLanguage(stored, deviceLocale())
      setLangState(currentLang)
      if (parseLanguagePreference(stored)) return
      stopWatching = watchSessionAppearance(supabase, ({ language }) => {
        if (!language || userChose.current) return
        currentLang = language
        setLangState(language)
        void AsyncStorage.setItem(LANG_STORAGE_KEY, language)
      })
    }
    void init()
    return () => {
      cancelled = true
      stopWatching?.()
    }
  }, [])

  function setLang(l: Language) {
    userChose.current = true
    currentLang = l
    setLangState(l)
    void AsyncStorage.setItem(LANG_STORAGE_KEY, l)
    saveSessionAppearance(supabase, { language: l }).catch((err: unknown) => {
      console.warn('[lang] hesaba yazılamadı', err)
    })
  }

  // t is recomputed on every lang change, any component calling useLang() re-renders
  const t = getTranslations(lang)

  return (
    <LangContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
