// Yılbaşı çizimlerinin ortak biçimi: web ve mobil aynı path verisini kendi çizicisiyle boyar.

export type HolidayFill =
  | 'suit' | 'trim' | 'skin' | 'beard' | 'cheek' | 'ink'
  | 'tree' | 'trunk' | 'gold'
  | 'elf' | 'elfAlt'
  | 'gift' | 'giftDark' | 'ribbon'
  | 'light' | 'lightRed' | 'lightBlue'

export interface HolidayShape {
  /** SVG path verisi, viewBox içinde. */
  d: string
  fill: HolidayFill
}

export interface HolidayArt {
  viewBox: string
  shapes: HolidayShape[]
}

/**
 * Dolgu renkleri. Süs: metin taşımaz, kontrast kuralı dışında (logoBlocks gibi).
 * İki temada da aynı; sıcak, biraz yumuşatılmış tonlar. `trim` ve `beard` açık
 * temada kaybolmasın diye çizici bunlara ince kenar çizgisi ekler.
 */
/** Açık dolgular (sakal, ponpon): açık zeminde kaybolmasın diye çizici ince kenar ekler. */
export function isEdgedFill(fill: HolidayFill): boolean {
  return fill === 'beard' || fill === 'trim'
}

/** Verilen yükseklikte viewBox oranını koruyan genişlik. */
export function holidayArtWidth(art: HolidayArt, height: number): number {
  const [, , w = 1, h = 1] = art.viewBox.split(' ').map(Number)
  return (height * w) / h
}

export const HOLIDAY_FILL: Record<HolidayFill, string> = {
  suit: '#D0525A',
  trim: '#FBF7EE',
  skin: '#F3C9A5',
  beard: '#F7F2E8',
  cheek: '#EE9C8E',
  ink: '#3B2C2C',
  tree: '#3A9565',
  trunk: '#8F6042',
  gold: '#F3BC4F',
  elf: '#47A171',
  elfAlt: '#2F8790',
  gift: '#5A86D6',
  giftDark: '#4670BC',
  ribbon: '#E45E66',
  light: '#F6C85A',
  lightRed: '#EC6F76',
  lightBlue: '#62BDE9',
}
