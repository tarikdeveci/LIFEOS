/**
 * Tema ve dil tercihleri preferences JSONB'sinde (`theme`, `language`) saklanır; cihazlar
 * arası taşınır. Cihazdaki yerel seçim önce gelir, sunucu değeri yalnız yerel seçim yokken
 * okunur. Saf fonksiyonlar: geçersiz değer null olur, varsayılan uydurulmaz.
 */

export type ThemePreference = 'light' | 'dark' | 'system'
export type LanguagePreference = 'en' | 'tr'

export interface AppearancePreferences {
  theme: ThemePreference | null
  language: LanguagePreference | null
}

export function parseThemePreference(value: unknown): ThemePreference | null {
  return value === 'light' || value === 'dark' || value === 'system' ? value : null
}

export function parseLanguagePreference(value: unknown): LanguagePreference | null {
  return value === 'en' || value === 'tr' ? value : null
}

export function appearanceFromPreferences(prefs: Record<string, unknown> | null): AppearancePreferences {
  return {
    theme: parseThemePreference(prefs?.['theme']),
    language: parseLanguagePreference(prefs?.['language']),
  }
}
