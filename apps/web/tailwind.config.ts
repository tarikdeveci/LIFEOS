import type { Config } from 'tailwindcss'
import plugin from 'tailwindcss/plugin'

const rgb = (name: string) => `rgb(var(--color-${name}) / <alpha-value>)`

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  darkMode: 'class',
  theme: {
    extend: {
      // Degerler app/globals.css icinde; kaynak apps/mobile/src/theme/tokens.ts.
      // Yazi olcegi Tailwind varsayilani (web masaustu oncelikli): en kucuk text-xs,
      // okunmasi gereken metin en az text-sm (DESIGN 2).
      colors: {
        primary:    rgb('primary'),
        secondary:  rgb('secondary'),
        muted:      rgb('muted'),
        subtle:     rgb('subtle'),
        ink:        rgb('ink'),
        'on-ink':   rgb('on-ink'),
        'on-fill':  rgb('on-fill'),
        'on-accent': rgb('on-accent'),
        accent:     rgb('accent'),
        plan:       rgb('plan'),
        success:    rgb('success'),
        workout:    rgb('workout'),
        warning:    rgb('warning'),
        danger:     rgb('danger'),
        background: rgb('background'),
        surface:    rgb('surface'),
        elevated:   rgb('elevated'),
        border:     rgb('border'),
        tint: {
          tasks:     rgb('tint-tasks'),
          plan:      rgb('tint-plan'),
          nutrition: rgb('tint-nutrition'),
          workout:   rgb('tint-workout'),
          danger:    rgb('tint-danger'),
          warning:   rgb('tint-warning'),
          neutral:   rgb('tint-neutral'),
        },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
        display: ['var(--font-display)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        soft: 'var(--shadow-soft)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: '0', transform: 'translateY(4px)' },
          to:   { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [
    // Dokunmatik ekranda dokunma alani 44px (DESIGN 3); fareyle kucuk kalabilir.
    plugin(({ addVariant }) => {
      addVariant('coarse', '@media (pointer: coarse)')
    }),
  ],
}

export default config
