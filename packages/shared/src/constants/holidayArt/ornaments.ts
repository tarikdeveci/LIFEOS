import type { HolidayArt } from './types'

export const STAR: HolidayArt = {
  viewBox: '0 0 24 24',
  shapes: [
    { d: 'M12 1 L14.7 8.28 L22.46 8.6 L16.37 13.42 L18.47 20.9 L12 16.6 L5.53 20.9 L7.63 13.42 L1.54 8.6 L9.3 8.28 Z', fill: 'gold' },
  ],
}

/** Kurdeleli hediye kutusu. */
export const GIFT: HolidayArt = {
  viewBox: '0 0 64 64',
  shapes: [
    { d: 'M10 28 H54 V60 H10 Z', fill: 'gift' },
    { d: 'M7 20 H57 V30 H7 Z', fill: 'giftDark' },
    { d: 'M28 20 H36 V60 H28 Z', fill: 'ribbon' },
    { d: 'M32 20 C22 4 10 10 18 18 C21 20 27 20 32 20 Z', fill: 'ribbon' },
    { d: 'M32 20 C42 4 54 10 46 18 C43 20 37 20 32 20 Z', fill: 'ribbon' },
    { d: 'M28.5 19 A3.5 3.5 0 1 0 35.5 19 A3.5 3.5 0 1 0 28.5 19 Z', fill: 'ribbon' },
  ],
}

/** Işık dizisi: sarkan tel ve renkli ampuller. */
export const LIGHTS: HolidayArt = {
  viewBox: '0 0 96 24',
  shapes: [
    { d: 'M0 6 C16 14 32 14 48 6 C64 14 80 14 96 6 L96 7.5 C80 15.5 64 15.5 48 7.5 C32 15.5 16 15.5 0 7.5 Z', fill: 'trunk' },
    { d: 'M9 14 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z', fill: 'light' },
    { d: 'M21 15.5 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z', fill: 'lightRed' },
    { d: 'M33 14 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z', fill: 'lightBlue' },
    { d: 'M45 9.5 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z', fill: 'light' },
    { d: 'M57 14 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z', fill: 'lightRed' },
    { d: 'M69 15.5 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z', fill: 'lightBlue' },
    { d: 'M81 14 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z', fill: 'light' },
  ],
}
