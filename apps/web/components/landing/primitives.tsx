'use client'

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react'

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
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-12% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}

type Range = [number, number]
// Kaydırmaya bağlı yalnız transform: opaklık yok, JS'siz ziyaretçi içeriği yine görür.
export interface RiseSpec {
  x?: Range
  y?: Range
  rotate?: Range
  rotateX?: Range
  scale?: Range
}
type ScrollOffset = NonNullable<Parameters<typeof useScroll>[0]>['offset']
// Öğenin üstü ekranın %35'ine gelince her şey yerinde: okurken kıpırdamaz.
const SETTLE: ScrollOffset = ['start end', 'start 0.35']

// Sayfadaki tek kaydırma kapısı: hareketi azalt açıkken undefined döner, öğe durağan kalır.
// Aralıklar sabitlenir (clamp): yerine oturduktan sonra ve çıkarken geri oynamaz.
export function useScrollRise(
  ref: RefObject<HTMLElement | null>,
  spec: RiseSpec,
  offset: ScrollOffset = SETTLE,
) {
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset })
  const x = useTransform(scrollYProgress, [0, 1], spec.x ?? [0, 0])
  const y = useTransform(scrollYProgress, [0, 1], spec.y ?? [0, 0])
  const rotate = useTransform(scrollYProgress, [0, 1], spec.rotate ?? [0, 0])
  const rotateX = useTransform(scrollYProgress, [0, 1], spec.rotateX ?? [0, 0])
  const scale = useTransform(scrollYProgress, [0, 1], spec.scale ?? [1, 1])
  if (reduce) return undefined
  return { x, y, rotate, rotateX, scale, transformPerspective: 1400 }
}

interface ScrollRiseProps {
  children: ReactNode
  spec: RiseSpec
  className?: string
  offset?: ScrollOffset
}

// Kaydırdıkça yatık duruştan kalkıp yerine oturan kap.
export function ScrollRise({ children, spec, className, offset }: ScrollRiseProps) {
  const ref = useRef<HTMLDivElement>(null)
  const style = useScrollRise(ref, spec, offset)
  return (
    <motion.div ref={ref} className={className} style={style}>
      {children}
    </motion.div>
  )
}

// İstemcide mi, geniş ekranda mı. Sunucu ve ilk kare false döner: SSR düzeni bozulmaz.
export function useWide(): { mounted: boolean; wide: boolean } {
  const [state, setState] = useState({ mounted: false, wide: false })
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const sync = () => setState({ mounted: true, wide: mq.matches })
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  return state
}

// 0 ile 1 arasına sıkıştırılmış ara değer: v, [a, b] aralığının neresinde.
export const span = (v: number, a: number, b: number) => Math.min(1, Math.max(0, (v - a) / (b - a)))

// Sahne kaydırma ilerlemesini dinler; ilerleme yoksa (zamanlı mod) hiçbir şey yapmaz.
export function useProgress(
  progress: MotionValue<number> | undefined,
  onChange: (v: number) => void,
) {
  const cb = useRef(onChange)
  cb.current = onChange
  useEffect(() => {
    if (!progress) return
    cb.current(progress.get())
    return progress.on('change', (v) => cb.current(v))
  }, [progress])
}

// İmleç öğenin üstünde gezerken birkaç derecelik eğim. Yalnız ince işaretçi ve hover varken,
// hareketi azalt kapalıyken; dokunmatikte değerler 0 kalır. x ve y: -0.5 ile 0.5 arası.
export function usePointerTilt(ref: RefObject<HTMLElement | null>, max = 5) {
  const px = useMotionValue(0)
  const py = useMotionValue(0)
  const spring = { stiffness: 110, damping: 18, mass: 0.6 }
  const x = useSpring(px, spring)
  const y = useSpring(py, spring)
  const rotateY = useTransform(x, [-0.5, 0.5], [-max, max])
  const rotateX = useTransform(y, [-0.5, 0.5], [max, -max])
  useEffect(() => {
    const el = ref.current
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (!el || !fine || calm) return
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      px.set((e.clientX - r.left) / r.width - 0.5)
      py.set((e.clientY - r.top) / r.height - 0.5)
    }
    const leave = () => {
      px.set(0)
      py.set(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [ref, px, py])
  return { x, y, rotateX, rotateY }
}

interface CtaLinkProps {
  label: string
  href?: string
  tone?: 'solid' | 'quiet'
  className?: string
}

export function CtaLink({
  label,
  href = '/register',
  tone = 'solid',
  className = '',
}: CtaLinkProps) {
  const look =
    tone === 'solid'
      ? 'bg-accent text-on-accent hover:bg-accent/85'
      : 'text-primary ring-1 ring-white/15 hover:text-accent hover:ring-accent/60'
  return (
    <Link
      href={href}
      className={`inline-flex min-h-12 items-center justify-center rounded-full px-7 text-[15px] font-semibold transition-colors duration-300 ${look} ${className}`}
    >
      {label}
    </Link>
  )
}

interface PhoneProps {
  // Yoksa ekranı tamamen children çizer.
  src?: string
  alt?: string
  priority?: boolean
  className?: string
  sizes?: string
  children?: ReactNode
  // Açık ekran: kırpma yok, 3B zincir korunur; ekranın bir parçası telefondan dışarı kalkabilir.
  open?: boolean
}

// Gerçek telefon: ince metal kenar, siyah çerçeve, ortada kamera deliği, yan tuşlar.
// Ekran görüntüsü olduğu gibi gösterilir; üstüne arayüz çizilmez. children: ekran görüntüsünün üstüne çizilen canlı arayüz (hero).
// Yuvarlaklıklar yüzde: telefon hangi genişlikte olursa olsun oranı korunur.
export function Phone({
  src,
  alt = '',
  priority,
  className = '',
  sizes = '(min-width: 1024px) 320px, 70vw',
  children,
  open = false,
}: PhoneProps) {
  const depth = open ? '[transform-style:preserve-3d]' : ''
  return (
    <div className={`relative ${depth} ${className}`}>
      <span
        aria-hidden
        className="absolute top-[17%] -left-[1.1%] h-[5%] w-[1.6%] rounded-l-sm bg-[#2b2b2e]"
      />
      <span
        aria-hidden
        className="absolute top-[24%] -left-[1.1%] h-[8%] w-[1.6%] rounded-l-sm bg-[#2b2b2e]"
      />
      <span
        aria-hidden
        className="absolute top-[21%] -right-[1.1%] h-[11%] w-[1.6%] rounded-r-sm bg-[#2b2b2e]"
      />
      <div
        className={`relative ${depth} rounded-[16%/7.4%] bg-[linear-gradient(150deg,#4a4a4f_0%,#1d1d20_30%,#121214_60%,#38383c_100%)] p-[1.4%] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.85),0_30px_60px_-40px_rgb(0_0_0/0.9)]`}
      >
        <div className={`${depth} rounded-[15%/6.9%] bg-black p-[3.2%]`}>
          <div
            className={`relative ${open ? depth : 'overflow-hidden'} aspect-[1080/2400] rounded-[12%/5.4%] bg-[#f3f3f5]`}
          >
            {src && (
              <Image
                src={src}
                alt={alt}
                fill
                priority={priority}
                sizes={sizes}
                className="rounded-[12%/5.4%] object-cover"
              />
            )}
            {children}
            <span
              aria-hidden
              className="absolute top-[1.1%] left-1/2 aspect-square w-[3.4%] -translate-x-1/2 rounded-full bg-black ring-1 ring-white/10"
            />
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[12%/5.4%] bg-[linear-gradient(115deg,rgb(255_255_255/0.10)_0%,transparent_32%)]"
            />
          </div>
        </div>
      </div>
    </div>
  )
}

interface BrowserFrameProps {
  src: string
  alt: string
  address: string
  className?: string
}

// Masaüstü tarayıcı: ince üst çubuk, üç nokta, adres alanı. Görüntü 16:10, olduğu gibi gösterilir.
export function BrowserFrame({ src, alt, address, className = '' }: BrowserFrameProps) {
  return (
    <div
      className={`overflow-hidden rounded-xl border border-white/10 bg-[#1d1d20] shadow-[0_50px_100px_-30px_rgb(0_0_0/0.85)] ${className}`}
    >
      <div className="flex items-center gap-3 px-4 py-2.5">
        <div aria-hidden className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
          <span className="size-2.5 rounded-full bg-white/20" />
        </div>
        <div className="mx-auto w-full max-w-xs truncate rounded-md bg-white/[0.06] px-3 py-1 text-center text-xs text-white/50">
          {address}
        </div>
        <div aria-hidden className="w-[42px]" />
      </div>
      <div className="relative aspect-[16/10] bg-[#f3f3f5]">
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 1024px, 100vw"
          className="object-cover object-top"
        />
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
    {
      ...googlePlay,
      icon: (
        <path
          d="M4.5 2.8v18.4c0 .6.66.97 1.17.66l15.4-9.2a.77.77 0 0 0 0-1.32L5.67 2.14c-.5-.3-1.17.06-1.17.66z"
          fill="currentColor"
        />
      ),
    },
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
        <rect
          key={p.id}
          x="31"
          y={p.y}
          width={p.w}
          height={p.h}
          rx="5"
          fill={`url(#logo-${p.id})`}
        />
      ))}
    </svg>
  )
}
