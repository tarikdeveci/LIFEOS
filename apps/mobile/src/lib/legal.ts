import * as WebBrowser from 'expo-web-browser'

import type { Language } from '../i18n'

// Yasal sayfalar lifeos.tr'de (apps/web/app/(legal) ve app/en). Kayıt, paywall, profil ve ayarlar aynı adresi kullanır.
export const PRIVACY_URL: Record<Language, string> = {
  tr: 'https://lifeos.tr/gizlilik-kvkk',
  en: 'https://lifeos.tr/en/privacy',
}
// Sözleşmenin İngilizcesi yok.
export const SALES_TERMS_URL = 'https://lifeos.tr/mesafeli-satis-sozlesmesi'

/** Uygulama içi tarayıcıda açar; kullanıcı kayıt veya satın alma akışından kopmaz. */
export function openLegalPage(url: string): void {
  void WebBrowser.openBrowserAsync(url)
}
