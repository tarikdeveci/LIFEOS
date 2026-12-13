import { LegalShell } from './_components'

const legalLinks = [
  { href: '/iletisim', label: 'İletişim' },
  { href: '/mesafeli-satis-sozlesmesi', label: 'Mesafeli Satış Sözleşmesi' },
  { href: '/iptal-iade-kosullari', label: 'İptal & İade Koşulları' },
  { href: '/teslimat-kosullari', label: 'Teslimat & Hizmet Koşulları' },
  { href: '/gizlilik-kvkk', label: 'Gizlilik & KVKK' },
  { href: '/hesap-silme', label: 'Hesap Silme' },
]

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return (
    <LegalShell
      links={legalLinks}
      homeLabel="Ana sayfa"
      linksTitle="Yasal sayfalar"
      rights="Detay İnovasyon Çevre Eğitim ve Danışmanlık Hizmetleri Ltd. Şti. — LifeOS. Tüm hakları saklıdır."
    >
      {children}
    </LegalShell>
  )
}
