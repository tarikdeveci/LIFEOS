import Link from 'next/link'
import Image from 'next/image'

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
    <div className="min-h-screen bg-background font-sans text-primary">
      {/* Nav */}
      <nav className="sticky top-0 z-50 border-b border-border bg-background backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.png" alt="LifeOS" width={32} height={32} className="rounded-xl" />
            <span className="text-lg font-extrabold tracking-tight">
              Life<span className="bg-tint-plan text-accent">OS</span>
            </span>
          </Link>
          <Link href="/" className="text-sm text-secondary transition hover:text-primary">
            ← Ana sayfa
          </Link>
        </div>
      </nav>

      {/* Content */}
      <main className="mx-auto max-w-3xl px-6 py-16">
        {children}

        {/* Cross links */}
        <div className="mt-16 border-t border-border pt-8">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-muted">
            Yasal sayfalar
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            {legalLinks.map((l) => (
              <Link key={l.href} href={l.href} className="text-sm text-muted transition hover:text-accent">
                {l.label}
              </Link>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <p className="text-xs text-muted">
            © {new Date().getFullYear()} Detay İnovasyon Çevre Eğitim ve Danışmanlık Hizmetleri Ltd. Şti. — LifeOS. Tüm hakları saklıdır.
          </p>
        </div>
      </footer>
    </div>
  )
}
