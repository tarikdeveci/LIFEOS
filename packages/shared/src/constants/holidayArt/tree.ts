import type { HolidayArt } from './types'

/** Mini çam: üç katlı, gövdeli, tepede yıldız, renkli ışık noktaları. */
export const TREE: HolidayArt = {
  viewBox: '0 0 64 64',
  shapes: [
    { d: 'M27 56 H37 V63 H27 Z', fill: 'trunk' },
    { d: 'M32 32 L56 57 H8 Z', fill: 'tree' },
    { d: 'M32 20 L50 44 H14 Z', fill: 'tree' },
    { d: 'M32 11 L44 28 H20 Z', fill: 'tree' },
    { d: 'M32 2.4 L33.62 6.77 L38.28 6.96 L34.62 9.85 L35.88 14.34 L32 11.76 L28.12 14.34 L29.38 9.85 L25.72 6.96 L30.38 6.77 Z', fill: 'gold' },
    { d: 'M24 50 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z', fill: 'lightRed' },
    { d: 'M38 52 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z', fill: 'light' },
    { d: 'M30 44 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z', fill: 'lightBlue' },
    { d: 'M22 38 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z', fill: 'light' },
    { d: 'M36 36 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z', fill: 'lightRed' },
    { d: 'M28 26 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0 Z', fill: 'lightBlue' },
    { d: 'M34 22.5 a1.8 1.8 0 1 0 3.6 0 a1.8 1.8 0 1 0 -3.6 0 Z', fill: 'light' },
  ],
}
