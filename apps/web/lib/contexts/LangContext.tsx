'use client'

import { createContext, useContext, useState, useEffect, useRef, type ReactNode } from 'react'
import { saveSessionAppearance, watchSessionAppearance } from '@lifeos/shared/supabase'
import { getTranslations, type Language, type Translations, LANG_STORAGE_KEY } from '@/lib/i18n'
import { supabase } from '@/lib/supabase/client'

interface LangContextValue {
  lang: Language
  setLang: (l: Language) => void
  t: Translations
}

const LangContext = createContext<LangContextValue>({
  lang: 'en',
  setLang: () => {},
  t: getTranslations('en'),
})

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>('en')
  const userChose = useRef(false)

  // Yerel seçim önce gelir. Yoksa hesapta kayıtlı dil (mobilde seçilmiş olabilir) uygulanır.
  useEffect(() => {
    const stored = localStorage.getItem(LANG_STORAGE_KEY)
    if (stored === 'en' || stored === 'tr') {
      setLangState(stored)
      return
    }
    return watchSessionAppearance(supabase, ({ language }) => {
      if (!language || userChose.current) return
      setLangState(language)
      localStorage.setItem(LANG_STORAGE_KEY, language)
    })
  }, [])

  function setLang(l: Language) {
    userChose.current = true
    setLangState(l)
    localStorage.setItem(LANG_STORAGE_KEY, l)
    saveSessionAppearance(supabase, { language: l }).catch((err: unknown) => {
      console.warn('[lang] hesaba yazılamadı', err)
    })
  }

  return (
    <LangContext.Provider value={{ lang, setLang, t: getTranslations(lang) }}>
      {children}
    </LangContext.Provider>
  )
}

export function useLang() {
  return useContext(LangContext)
}
