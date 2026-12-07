'use client'

import type { ReactNode } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'motion/react'

// Tek hareket dili: yavaş başlayıp yumuşak oturan, zıplamayan eğri. Lüks saat kadranı gibi.
export const EASE = [0.16, 1, 0.3, 1] as const

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
}

export function Reveal({ children, delay = 0, className }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 1.1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

interface MaskLineProps {
  text: string
  delay?: number
  className?: string
}

// Başlık kelimeleri maskenin altından yükselir. Ekran okuyucu metni tek parça okur.
export function MaskLine({ text, delay = 0, className = '' }: MaskLineProps) {
  const words = text.split(' ')
  return (
    <span className={`block ${className}`} aria-label={text}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`} aria-hidden className="inline-block overflow-hidden pb-[0.12em] align-bottom">
          <motion.span
            className="inline-block"
            initial={{ y: '110%' }}
            whileInView={{ y: '0%' }}
            viewport={{ once: true, margin: '-8% 0px' }}
            transition={{ duration: 1.2, delay: delay + i * 0.07, ease: EASE }}
          >
            {w}
            {i < words.length - 1 ? ' ' : ''}
          </motion.span>
        </span>
      ))}
    </span>
  )
}

export function Eyebrow({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-muted flex items-center gap-3 text-[13px] font-medium uppercase tracking-[0.22em] ${className}`}>
      <span aria-hidden className="h-px w-8 bg-current opacity-60" />
      {children}
    </p>
  )
}

interface CtaLinkProps {
  label: string
  href?: string
  tone?: 'solid' | 'quiet'
  className?: string
}

export function CtaLink({ label, href = '/register', tone = 'solid', className = '' }: CtaLinkProps) {
  const look =
    tone === 'solid'
      ? 'bg-ink text-on-ink hover:bg-white'
      : 'text-primary ring-1 ring-white/15 hover:ring-white/35'
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-7 text-[15px] font-medium tracking-wide transition-colors duration-500 ${look} ${className}`}
    >
      {label}
      <svg aria-hidden viewBox="0 0 16 16" className="h-3.5 w-3.5 transition-transform duration-500 group-hover:translate-x-1">
        <path d="M2 8h11M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  )
}

interface PhoneProps {
  src: string
  alt: string
  priority?: boolean
  className?: string
  sizes?: string
}

// Gerçek telefon: ince metal kenar, siyah çerçeve, ortada kamera deliği, yan tuşlar.
// Ekran görüntüsü olduğu gibi (1080x2400) gösterilir; üstüne arayüz çizilmez.
// Yuvarlaklıklar yüzde: telefon hangi genişlikte olursa olsun oranı korunur.
export function Phone({ src, alt, priority, className = '', sizes = '(min-width: 1024px) 320px, 70vw' }: PhoneProps) {
  return (
    <div className={`relative ${className}`}>
      <span aria-hidden className="absolute -left-[1.1%] top-[17%] h-[5%] w-[1.6%] rounded-l-sm bg-[#2b2b2e]" />
      <span aria-hidden className="absolute -left-[1.1%] top-[24%] h-[8%] w-[1.6%] rounded-l-sm bg-[#2b2b2e]" />
      <span aria-hidden className="absolute -right-[1.1%] top-[21%] h-[11%] w-[1.6%] rounded-r-sm bg-[#2b2b2e]" />
      <div className="relative rounded-[16%/7.4%] bg-[linear-gradient(150deg,#4a4a4f_0%,#1d1d20_30%,#121214_60%,#38383c_100%)] p-[1.4%] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.85),0_30px_60px_-40px_rgb(0_0_0/0.9)]">
        <div className="rounded-[15%/6.9%] bg-black p-[3.2%]">
          <div className="relative aspect-[1080/2400] overflow-hidden rounded-[12%/5.4%] bg-[#f3f3f5]">
            <Image src={src} alt={alt} fill priority={priority} sizes={sizes} className="object-cover" />
            <span aria-hidden className="absolute left-1/2 top-[1.1%] aspect-square w-[3.4%] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10" />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_255_255/0.10)_0%,transparent_32%)]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

// Uygulama simgesi, mağazadaki gibi yuvarlatılmış kare.
export function AppIcon({ className = '' }: { className?: string }) {
  return (
    <Image
      src="/icon-512.png"
      alt="LifeOS"
      width={512}
      height={512}
      priority
      className={`rounded-[22.5%] shadow-[0_0_0_1px_rgb(255_255_255/0.10),0_20px_40px_-16px_rgb(0_0_0/0.8)] ${className}`}
    />
  )
}

interface StoreBadgesProps {
  appStore: { top: string; name: string; href: string }
  googlePlay: { top: string; name: string; href: string }
  className?: string
}

const APPLE_PATH =
  'M16.37 12.62c-.02-2.4 1.96-3.55 2.05-3.61-1.12-1.63-2.86-1.86-3.48-1.88-1.48-.15-2.89.87-3.64.87-.75 0-1.91-.85-3.14-.83-1.61.02-3.1.94-3.93 2.38-1.68 2.91-.43 7.21 1.2 9.57.8 1.15 1.75 2.45 3 2.4 1.2-.05 1.66-.78 3.11-.78 1.45 0 1.86.78 3.13.75 1.29-.02 2.11-1.17 2.9-2.33.91-1.34 1.29-2.63 1.31-2.7-.03-.01-2.51-.96-2.53-3.84zM13.98 5.6c.66-.8 1.11-1.92.99-3.03-.95.04-2.11.64-2.79 1.43-.61.71-1.15 1.84-1 2.93 1.06.08 2.14-.54 2.8-1.33z'

// Mağaza bağlantıları: siyah, ince kenarlı, iki satır. Resmi rozet dosyası yok; aynı düzen, sade.
export function StoreBadges({ appStore, googlePlay, className = '' }: StoreBadgesProps) {
  const items = [
    { ...appStore, icon: <path d={APPLE_PATH} fill="currentColor" /> },
    { ...googlePlay, icon: <path d="M4.5 2.8v18.4c0 .6.66.97 1.17.66l15.4-9.2a.77.77 0 0 0 0-1.32L5.67 2.14c-.5-.3-1.17.06-1.17.66z" fill="currentColor" /> },
  ]
  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {items.map((b) => (
        <a
          key={b.name}
          href={b.href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary inline-flex min-h-12 items-center gap-2.5 rounded-xl bg-black px-4 ring-1 ring-white/20 transition-colors duration-500 hover:ring-white/45"
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-6 w-6">
            {b.icon}
          </svg>
          <span className="flex flex-col text-left leading-none">
            <span className="text-secondary text-[10px] tracking-wide">{b.top}</span>
            <span className="mt-1 text-[17px] font-semibold tracking-tight">{b.name}</span>
          </span>
        </a>
      ))}
    </div>
  )
}

// logo-mark.svg ile aynı geometri (120 birimlik kare).
export const LOGO_PARTS = [
  { id: 'plan', y: 14.5, w: 33, h: 22, top: '#1BBEF4', bottom: '#159DCA' },
  { id: 'workout', y: 39.5, w: 33, h: 15, top: '#FD8B4B', bottom: '#DF6711' },
  { id: 'nutrition', y: 57.5, w: 33, h: 21, top: '#1CCF6D', bottom: '#15AB59' },
  { id: 'tasks', y: 81.5, w: 66, h: 19, top: '#9BA5FD', bottom: '#787EFC' },
] as const

export function LogoMark({ title, className }: { title: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 120" role="img" aria-label={title} className={className}>
      <defs>
        {LOGO_PARTS.map((p) => (
          <linearGradient key={p.id} id={`logo-${p.id}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.top} />
            <stop offset="1" stopColor={p.bottom} />
          </linearGradient>
        ))}
      </defs>
      {LOGO_PARTS.map((p) => (
        <rect key={p.id} x="31" y={p.y} width={p.w} height={p.h} rx="5" fill={`url(#logo-${p.id})`} />
      ))}
    </svg>
  )
}
