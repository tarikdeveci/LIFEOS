import type { HolidayArt } from './types'

/** Hediye taşıyan elf: yeşil sivri şapka, kırmızı bant, uçta çan. */
export const ELF_GIFT: HolidayArt = {
  viewBox: '0 0 64 64',
  shapes: [
    { d: 'M16 63 C16 49 22 43 32 43 C42 43 48 49 48 63 Z', fill: 'elf' },
    { d: 'M23 43 L26 47 L29 43 L32 47 L35 43 L38 47 L41 43 Z', fill: 'gold' },
    { d: 'M17 55 H47 V58.5 H17 Z', fill: 'ink' },
    { d: 'M20 29 L9 22 L21.5 35 Z', fill: 'skin' },
    { d: 'M44 29 L55 22 L42.5 35 Z', fill: 'skin' },
    { d: 'M21 29 C21 22 26 18 32 18 C38 18 43 22 43 29 C43 36 38 41 32 41 C26 41 21 36 21 29 Z', fill: 'skin' },
    { d: 'M20 25 C21 15 27 8 40 3 C39 8 44 14 44 25 C38 21 26 21 20 25 Z', fill: 'elf' },
    { d: 'M19.5 24 C26 20 38 20 44.5 24 L44.5 27 C38 23 26 23 19.5 27 Z', fill: 'suit' },
    { d: 'M37.5 3.5 A2.5 2.5 0 1 0 42.5 3.5 A2.5 2.5 0 1 0 37.5 3.5 Z', fill: 'gold' },
    { d: 'M26.7 31 A1.3 1.3 0 1 0 29.3 31 A1.3 1.3 0 1 0 26.7 31 Z', fill: 'ink' },
    { d: 'M34.7 31 A1.3 1.3 0 1 0 37.3 31 A1.3 1.3 0 1 0 34.7 31 Z', fill: 'ink' },
    { d: 'M28.5 34.5 C30 37 34 37 35.5 34.5 C34 35.5 30 35.5 28.5 34.5 Z', fill: 'ink' },
    { d: 'M23 34 A2 2 0 1 0 27 34 A2 2 0 1 0 23 34 Z', fill: 'cheek' },
    { d: 'M37 34 A2 2 0 1 0 41 34 A2 2 0 1 0 37 34 Z', fill: 'cheek' },
    { d: 'M38 51 H57 V63 H38 Z', fill: 'gift' },
    { d: 'M46 51 H49 V63 H46 Z', fill: 'ribbon' },
    { d: 'M38 55 H57 V58 H38 Z', fill: 'ribbon' },
    { d: 'M47.5 51 C43 45 40 49 47.5 51 Z', fill: 'ribbon' },
    { d: 'M47.5 51 C52 45 55 49 47.5 51 Z', fill: 'ribbon' },
    { d: 'M35 56 A2.6 2.6 0 1 0 40.2 56 A2.6 2.6 0 1 0 35 56 Z', fill: 'skin' },
  ],
}

/** El sallayan elf: deniz yeşili şapka ve önlük, altın düğmeler, şapka ucu sola. */
export const ELF_WAVE: HolidayArt = {
  viewBox: '0 0 64 64',
  shapes: [
    { d: 'M16 63 C16 49 22 43 32 43 C42 43 48 49 48 63 Z', fill: 'elfAlt' },
    { d: 'M45 52 C51 50 53 44 52 37 L56.5 37 C57.5 46 53 55 45 58 Z', fill: 'elfAlt' },
    { d: 'M52.5 33 A3.4 3.4 0 1 0 59.3 33 A3.4 3.4 0 1 0 52.5 33 Z', fill: 'skin' },
    { d: 'M30.4 48 A1.6 1.6 0 1 0 33.6 48 A1.6 1.6 0 1 0 30.4 48 Z', fill: 'gold' },
    { d: 'M30.4 53 A1.6 1.6 0 1 0 33.6 53 A1.6 1.6 0 1 0 30.4 53 Z', fill: 'gold' },
    { d: 'M30.4 58 A1.6 1.6 0 1 0 33.6 58 A1.6 1.6 0 1 0 30.4 58 Z', fill: 'gold' },
    { d: 'M20 29 L9 22 L21.5 35 Z', fill: 'skin' },
    { d: 'M44 29 L55 22 L42.5 35 Z', fill: 'skin' },
    { d: 'M21 29 C21 22 26 18 32 18 C38 18 43 22 43 29 C43 36 38 41 32 41 C26 41 21 36 21 29 Z', fill: 'skin' },
    { d: 'M44 25 C43 15 37 8 24 3 C25 8 20 14 20 25 C26 21 38 21 44 25 Z', fill: 'elfAlt' },
    { d: 'M19.5 24 C26 20 38 20 44.5 24 L44.5 27 C38 23 26 23 19.5 27 Z', fill: 'trim' },
    { d: 'M21.5 3.5 A2.5 2.5 0 1 0 26.5 3.5 A2.5 2.5 0 1 0 21.5 3.5 Z', fill: 'suit' },
    { d: 'M26.7 31 A1.3 1.3 0 1 0 29.3 31 A1.3 1.3 0 1 0 26.7 31 Z', fill: 'ink' },
    { d: 'M34.7 31 A1.3 1.3 0 1 0 37.3 31 A1.3 1.3 0 1 0 34.7 31 Z', fill: 'ink' },
    { d: 'M28 34 C28 38.5 36 38.5 36 34 Z', fill: 'ink' },
    { d: 'M23 34 A2 2 0 1 0 27 34 A2 2 0 1 0 23 34 Z', fill: 'cheek' },
    { d: 'M37 34 A2 2 0 1 0 41 34 A2 2 0 1 0 37 34 Z', fill: 'cheek' },
  ],
}
