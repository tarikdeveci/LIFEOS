import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { APP_STORE_ID } from '@/components/landing/copy'
import { LandingPage } from '@/components/landing/LandingPage'

// canonical sadece burada: kök layout'a konsaydı her alt sayfa kendini anasayfa ilan ederdi.
// itunes: iPhone Safari'de üstte "App Store'da aç" bandı.
export const metadata: Metadata = {
  alternates: { canonical: '/' },
  itunes: { appId: APP_STORE_ID },
}

// Tanıtım başlıkları: uygulamayla aynı aile (Inter), başlık için optik boyut eksenli kesim.
// Ürün ekranı vitrinin yıldızı; yazı onunla yarışmaz. latin-ext: ğ, ş, ı, İ sistem yazısına düşmesin.
const display = Inter({
  subsets: ['latin', 'latin-ext'],
  axes: ['opsz'],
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
