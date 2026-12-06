import Svg, { Path } from 'react-native-svg'
import { HOLIDAY_FILL, holidayArtWidth, isEdgedFill, type HolidayArt } from '@lifeos/shared'
import { useTheme } from '@/src/contexts/ThemeContext'

interface Props {
  art: HolidayArt
  /** Çizimin yüksekliği (dp); genişlik viewBox oranından gelir. */
  size: number
}

/** Beyaz sakal ve ponpon açık zeminde kaybolmasın diye ince kenar alır. */
const STROKE_WIDTH = 1

export function HolidayArtView({ art, size }: Props) {
  const { colors } = useTheme()
  return (
    <Svg viewBox={art.viewBox} width={holidayArtWidth(art, size)} height={size}>
      {art.shapes.map((shape, i) => {
        const edged = isEdgedFill(shape.fill)
        return (
          <Path
            key={i}
            d={shape.d}
            fill={HOLIDAY_FILL[shape.fill]}
            stroke={edged ? colors.border : undefined}
            strokeWidth={edged ? STROKE_WIDTH : undefined}
          />
        )
      })}
    </Svg>
  )
}
