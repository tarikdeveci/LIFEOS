import type { Metadata } from 'next'
import { Instrument_Serif } from 'next/font/google'
import { APP_STORE_ID } from '@/components/landing/copy'
import { LandingPage } from '@/components/landing/LandingPage'

// canonical sadece burada: kök layout'a konsaydı her alt sayfa kendini anasayfa ilan ederdi.
// itunes: iPhone Safari'de üstte "App Store'da aç" bandı.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  itunes: { appId: APP_STORE_ID },
}

// Sadece tanıtım sayfasının başlıkları için (DESIGN.md, Tanıtım sayfası); uygulama ekranları yüklemez.
// latin-ext: ğ, ş, ı, İ başlıkta sistem yazısına düşmesin.
const display = Instrument_Serif({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  style: ['normal', 'italic'],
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
