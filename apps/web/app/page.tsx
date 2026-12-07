import type { Metadata } from 'next'
import { Funnel_Display } from 'next/font/google'
import { APP_STORE_ID } from '@/components/landing/copy'
import { LandingPage } from '@/components/landing/LandingPage'

// canonical sadece burada: kök layout'a konsaydı her alt sayfa kendini anasayfa ilan ederdi.
// itunes: iPhone Safari'de üstte "App Store'da aç" bandı.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  itunes: { appId: APP_STORE_ID },
}

// Tanıtım başlıkları: Funnel Display (kullanıcı seçimi 2026-12-07). Uçları daralan çizgiler yakında
// fark edilir, uzaktan sade durur; ürün ekranıyla yarışmaz. latin-ext: ğ, ş, ı, İ sistem yazısına düşmesin.
const display = Funnel_Display({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-display',
  display: 'swap',
})

export default function HomePage() {
  return (
    <div className={display.variable}>
      <LandingPage />
    </div>
  )
}
