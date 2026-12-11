import type { Metadata } from 'next'

import { LegalShell } from '../(legal)/_components'

// Mağaza en-US kaydının verdiği sabit İngilizce adresler. Landing dili tarayıcıda seçer
// (localStorage), sunucu hep Türkçe HTML döner; bu yüzden yasal sayfaların kendi rotası var.
// Kök metadata Türkçe: paylaşım kartı ve anahtar kelimeler burada ezilir, başlık sayfadan gelir.
export const metadata: Metadata = {
  keywords: null,
  openGraph: { type: 'website', siteName: 'LifeOS', locale: 'en_US' },
  twitter: { card: 'summary' },
}

const legalLinks = [
  { href: '/en/contact', label: 'Contact' },
  { href: '/en/privacy', label: 'Privacy & KVKK' },
  { href: '/en/account-deletion', label: 'Account Deletion' },
]

export default function EnglishLegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <LegalShell
      lang="en"
      links={legalLinks}
      homeLabel="Home"
      linksTitle="Legal pages"
      rights="Detay İnovasyon Çevre Eğitim ve Danışmanlık Hizmetleri Ltd. Şti., LifeOS. All rights reserved."
    >
      {children}
    </LegalShell>
  )
}
