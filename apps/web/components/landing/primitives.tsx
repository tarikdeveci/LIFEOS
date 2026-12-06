'use client'

import { Fragment, type ReactNode } from 'react'
import Link from 'next/link'
import { motion, useReducedMotion } from 'motion/react'
import { prevClock } from './dayTime'

interface RevealProps {
  children: ReactNode
  delay?: number
  className?: string
  y?: number
}

export function Reveal({ children, delay = 0, className, y = 16 }: RevealProps) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: reduce ? 0 : 0.4, delay: reduce ? 0 : delay }}
    >
      {children}
    </motion.div>
  )
}

const RISE_EASE = [0.16, 1, 0.3, 1] as const

interface WordsProps {
  text: string
  className?: string
  start?: number
  // true: görünür alana girince bir kez yükselir. false: yüklenince (hero).
  inView?: boolean
}

// Kelimeler maskenin altından tek tek yükselir; hero başlığı ve tüm bölüm başlıkları aynı imzayı taşır.
export function Words({ text, className = '', start = 0, inView = false }: WordsProps) {
  const trigger = inView
    ? { whileInView: 'show', viewport: { once: true, amount: 0.6 } }
    : { animate: 'show' }
  return (
    <motion.span className={`block ${className}`} initial="hidden" {...trigger}>
      {text.split(' ').map((word, i) => (
        <Fragment key={`${word}-${i}`}>
          <span className="inline-block overflow-hidden pb-[0.08em] align-bottom">
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: '105%' },
                show: { y: 0, transition: { delay: start + i * 0.07, duration: 0.7, ease: RISE_EASE } },
              }}
            >
              {word}
            </motion.span>
          </span>{' '}
        </Fragment>
      ))}
    </motion.span>
  )
}

interface SectionHeadingProps {
  eyebrow: string
  title: string
  desc?: string
  align?: 'left' | 'center'
}

// Üst satır "07:30 · Sabah planı" biçiminde. Saat bölümün en büyük öğesidir (DESIGN.md, Tanıtım
// sayfası: kaydırdıkça geçen gün); data-clock menüdeki saatin ve zemindeki göğün okuduğu işarettir.
export function SectionHeading({ eyebrow, title, desc, align = 'left' }: SectionHeadingProps) {
  const [time, label] = splitEyebrow(eyebrow)
  const center = align === 'center'
  const hh = time?.slice(0, 2) ?? ''
  const mm = time?.slice(3, 5) ?? ''
  const from = time ? prevClock(time) : null
  return (
    <div className={center ? 'mx-auto max-w-4xl text-center' : 'max-w-4xl'}>
      {time && (
        // Görünürlük kapta ölçülür: maskenin altındaki rakam kendi başına hiç "görünür" olmaz.
        <motion.p
          data-clock={time}
          data-clock-label={label}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.5 }}
          className="text-primary font-display text-[clamp(6rem,16vw,15rem)] leading-none tracking-[-0.03em]"
        >
          <span className="sr-only">{time}</span>
          <span aria-hidden>
            <Odometer from={from?.slice(0, 2) ?? hh} to={hh} delay={0} />
            <span className="landing-colon">:</span>
            <Odometer from={from?.slice(3, 5) ?? mm} to={mm} delay={0.12} />
          </span>
        </motion.p>
      )}
      <motion.p
        initial={{ opacity: 0, x: center ? 0 : -12 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true, amount: 0.8 }}
        transition={{ delay: 0.25, duration: 0.5 }}
        className={`text-secondary mt-4 mb-8 flex items-center gap-3 font-mono text-sm tracking-widest uppercase ${center ? 'justify-center' : ''}`}
      >
        <motion.span
          aria-hidden
          className="h-px w-10 origin-left bg-white/40"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.3, duration: 0.6, ease: RISE_EASE }}
        />
        {label}
      </motion.p>
      <h2 className={`text-primary text-3xl leading-[1.02] font-semibold tracking-[-0.03em] text-balance md:text-5xl ${center ? '' : 'max-w-3xl'}`}>
        <Words text={title} inView start={0.1} />
      </h2>
      {desc && (
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className={`text-secondary mt-6 max-w-xl text-base leading-relaxed text-pretty md:text-lg ${center ? 'mx-auto' : ''}`}
        >
          {desc}
        </motion.p>
      )}
    </div>
  )
}

// Saat sayacı gibi: her hane bir önceki bölümün saatinden ileri doğru döner (17 -> 18 -> 19...).
// Haneler farklı mesafe katettiği için aynı anda başlayıp ayrı yerlerde durur. Hareketi azalt
// ayarında şerit atlamadan son haneye geçer; şerit sunucuda da aynı çizilir (hidrasyon).
function Odometer({ from, to, delay }: { from: string; to: string; delay: number }) {
  const reduce = useReducedMotion()
  return (
    <>
      {Array.from(to, (digit, i) => {
        const start = Number(from[i] ?? digit)
        const end = Number(digit)
        const steps = (end - start + 10) % 10
        const strip = Array.from({ length: steps + 1 }, (_, k) => (start + k) % 10)
        return (
          // Genişliği son hane belirler (yazı orantılı rakamlı); geçen haneler ortalanıp kırpılır.
          <span key={i} className="relative inline-block overflow-hidden align-top">
            <span className="invisible">{digit}</span>
            <motion.span
              className="absolute inset-x-0 top-0 flex flex-col items-center"
              variants={{
                hidden: { y: 0 },
                show: {
                  y: `${-steps}em`,
                  transition: reduce ? { duration: 0 } : { delay: delay + i * 0.06, duration: 1 + steps * 0.08, ease: RISE_EASE },
                },
              }}
            >
              {strip.map((d, k) => (
                <span key={k} className="block h-[1em]">
                  {d}
                </span>
              ))}
            </motion.span>
          </span>
        )
      })}
    </>
  )
}

interface CtaLinkProps {
  label: string
  href?: string
  tone?: 'solid' | 'ghost'
  className?: string
}

// Sayfanın tek düğme biçimi: hap, ok işareti üzerine gelince ilerler.
export function CtaLink({ label, href = '/register', tone = 'solid', className = '' }: CtaLinkProps) {
  const look =
    tone === 'solid'
      ? 'bg-ink text-on-ink shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_10px_40px_-10px_rgb(255_255_255/0.35)] hover:bg-white'
      : 'text-primary bg-white/[0.04] ring-1 ring-white/10 hover:bg-white/[0.08]'
  return (
    <Link
      href={href}
      className={`group inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-semibold transition-colors ${look} ${className}`}
    >
      {label}
      <svg aria-hidden viewBox="0 0 16 16" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1">
        <path d="M3 8h10M9 4l4 4-4 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </Link>
  )
}

const TIME_RE = /^(\d{2}:\d{2})\s*·\s*(.+)$/

function splitEyebrow(eyebrow: string): [string | null, string] {
  const m = TIME_RE.exec(eyebrow)
  return m ? [m[1] ?? null, m[2] ?? eyebrow] : [null, eyebrow]
}

// logo-mark.svg ile aynı geometri (120 birimlik kare). Hero durağan modu ve kapanış bunu kullanır.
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
