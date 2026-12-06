import type { CSSProperties } from 'react'
import { ELF_GIFT, GIFT, HOLIDAY_FILL, SANTA, TREE, holidayArtWidth, isEdgedFill, type HolidayArt } from '@lifeos/shared'
import styles from './HolidayDecor.module.css'

const FLAKE_COUNT = 14
const ART_HEIGHT = 48
/** İndeksten sabit, düzgün dağılan 0..1 değeri (Math.random yok: sunucu ve istemci aynı kareyi görür). */
const spread = (i: number, ratio: number) => (i * ratio) % 1

const FLAKES = Array.from({ length: FLAKE_COUNT }, (_, i) => {
  const duration = 9 + spread(i + 1, 0.381966) * 7
  return {
    '--x': `${(spread(i + 1, 0.618034) * 100).toFixed(1)}%`,
    '--s': `${3 + (i % 4)}px`,
    '--o': (0.5 + (i % 4) * 0.1).toFixed(1),
    '--t': `${duration.toFixed(1)}s`,
    '--delay': `-${(spread(i + 1, 0.2718) * duration).toFixed(1)}s`,
    '--sway': `${8 + (i % 3) * 4}px`,
  } as CSSProperties
})

function ArtSvg({ art }: { art: HolidayArt }) {
  return (
    <svg viewBox={art.viewBox} width={holidayArtWidth(art, ART_HEIGHT)} height={ART_HEIGHT} aria-hidden="true">
      {art.shapes.map((shape, i) => (
        <path
          key={i}
          d={shape.d}
          fill={HOLIDAY_FILL[shape.fill]}
          style={isEdgedFill(shape.fill) ? { stroke: 'rgb(var(--color-border))', strokeWidth: 1 } : undefined}
        />
      ))}
    </svg>
  )
}

/**
 * Yılını planla sekmesine yılbaşı süsü: kar katmanı ve köşede küçük karakter satırı.
 * Sezon kontrolü çağıranda (GoalsPanel); Yıl sekmesi sunucuda açık gelmediği için hidrasyon farkı olmaz.
 */
export function HolidayDecor() {
  return (
    <>
      <div className={styles.layer} aria-hidden="true">
        {FLAKES.map((style, i) => <span key={i} className={styles.snow} style={style} />)}
      </div>
      <div className={styles.row} aria-hidden="true">
        <ArtSvg art={ELF_GIFT} />
        <ArtSvg art={SANTA} />
        <ArtSvg art={TREE} />
        <ArtSvg art={GIFT} />
      </div>
    </>
  )
}
