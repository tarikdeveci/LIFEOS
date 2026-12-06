import type { HolidayArt } from './types'

/** Noel Baba, büst: kırmızı şapka ve ceket, beyaz sakal ve ponpon. */
export const SANTA: HolidayArt = {
  viewBox: '0 0 64 64',
  shapes: [
    { d: 'M14 63 C14 47 20 41 32 41 C44 41 50 47 50 63 Z', fill: 'suit' },
    { d: 'M29 42 H35 V63 H29 Z', fill: 'trim' },
    { d: 'M15 55 H49 V59 H15 Z', fill: 'ink' },
    { d: 'M28.5 54 H35.5 V60 H28.5 Z', fill: 'gold' },
    { d: 'M20 28 C20 20 25 16 32 16 C39 16 44 20 44 28 C44 36 39 40 32 40 C25 40 20 36 20 28 Z', fill: 'skin' },
    { d: 'M19 28 C19 40 24 51 32 51 C40 51 45 40 45 28 C42 31 38 32 32 32 C26 32 22 31 19 28 Z', fill: 'beard' },
    { d: 'M32 31.5 C30 28.5 25 29 24.5 32.5 C24.5 35 28.5 35 32 33 C35.5 35 39.5 35 39.5 32.5 C39 29 34 28.5 32 31.5 Z', fill: 'beard' },
    { d: 'M29.8 28 A2.2 2.2 0 1 0 34.2 28 A2.2 2.2 0 1 0 29.8 28 Z', fill: 'cheek' },
    { d: 'M26.1 25.5 A1.4 1.4 0 1 0 28.9 25.5 A1.4 1.4 0 1 0 26.1 25.5 Z', fill: 'ink' },
    { d: 'M35.1 25.5 A1.4 1.4 0 1 0 37.9 25.5 A1.4 1.4 0 1 0 35.1 25.5 Z', fill: 'ink' },
    { d: 'M19 22 C19 12 25 6 33 6 C40 6 44 10 48 16 C50 19 50 22 49 25 C46 21 43 19 40 18 C32 16 24 17 19 22 Z', fill: 'suit' },
    { d: 'M17.5 21 C24 17 40 17 46.5 21 L46.5 24 C40 21 24 21 17.5 24 Z', fill: 'trim' },
    { d: 'M45 26 A4.2 4.2 0 1 0 53.4 26 A4.2 4.2 0 1 0 45 26 Z', fill: 'trim' },
  ],
}
