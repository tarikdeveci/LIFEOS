import { View } from 'react-native'
import { ELF_GIFT, ELF_WAVE, GIFT, LIGHTS, SANTA, STAR, TREE } from '@lifeos/shared'
import { spacing } from '@/src/theme/tokens'
import { HolidayArtView } from './HolidayArtView'

const HEADER_TREE = 40
const HEADER_LIGHTS = 14
const HEADER_STAR = 14
const FOOTER_SANTA = 92
const FOOTER_ELF = 60
const FOOTER_GIFT = 36

const HIDDEN = {
  pointerEvents: 'none' as const,
  accessibilityElementsHidden: true,
  importantForAccessibility: 'no-hide-descendants' as const,
}

/** Başlığın sağ yuvası (ScreenHeader right): ışık dizisi, yıldız ve mini çam. Başlık ona yer ayırır. */
export function HolidayHeaderDecor() {
  return (
    <View
      {...HIDDEN}
      style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing[2] }}
    >
      <View style={{ alignItems: 'center', gap: spacing[1] }}>
        <HolidayArtView art={STAR} size={HEADER_STAR} />
        <HolidayArtView art={LIGHTS} size={HEADER_LIGHTS} />
      </View>
      <HolidayArtView art={TREE} size={HEADER_TREE} />
    </View>
  )
}

/** İçeriğin en altı: ortada Noel Baba, yanlarında elfler ve bir hediye. */
export function HolidayFooterDecor() {
  return (
    <View
      {...HIDDEN}
      style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: spacing[2] }}
    >
      <HolidayArtView art={ELF_GIFT} size={FOOTER_ELF} />
      <HolidayArtView art={SANTA} size={FOOTER_SANTA} />
      <HolidayArtView art={GIFT} size={FOOTER_GIFT} />
      <HolidayArtView art={ELF_WAVE} size={FOOTER_ELF} />
    </View>
  )
}
