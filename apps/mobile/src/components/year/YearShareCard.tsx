// Yıl özeti paylaşım kartı: ekran dışında çizilir, captureRef ile 1080x1920 PNG'ye çevrilir.
import type { RefObject } from 'react'
import { View, Text } from 'react-native'
import { isNewYearSeason, STAR, TREE, todayDate, type YearShareCard as YearShareCardContent } from '@lifeos/shared'
import { useTheme } from '@/src/contexts/ThemeContext'
import { fontSize, fontWeight, logoBlocks, radius, spacing } from '@/src/theme/tokens'
import { HolidayArtView } from './holiday/HolidayArtView'

/** Düzen 360x640 dp çizilir; yakalamada 3 katına (1080x1920 px) büyür. */
export const SHARE_CARD_WIDTH = 360
export const SHARE_CARD_HEIGHT = 640
export const SHARE_CARD_PX = { width: 1080, height: 1920 }

const OFFSCREEN_LEFT = -SHARE_CARD_WIDTH * 2
const LOGO_BLOCK = spacing[4]
const DECOR_TREE = 72
const DECOR_STAR = 28

interface Props {
  content: YearShareCardContent
  cardRef: RefObject<View | null>
}

export function YearShareCard({ content, cardRef }: Props) {
  const { colors } = useTheme()
  const festive = isNewYearSeason(todayDate())
  const blocks = [logoBlocks.tasks, logoBlocks.plan, logoBlocks.workout, logoBlocks.nutrition]

  return (
    <View
      ref={cardRef}
      collapsable={false}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: 'absolute',
        left: OFFSCREEN_LEFT,
        top: 0,
        width: SHARE_CARD_WIDTH,
        height: SHARE_CARD_HEIGHT,
        backgroundColor: colors.bg,
        padding: spacing[8],
        justifyContent: 'space-between',
      }}
    >
      <View style={{ gap: spacing[6] }}>
        {festive ? (
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing[2] }}>
            <HolidayArtView art={STAR} size={DECOR_STAR} />
            <HolidayArtView art={TREE} size={DECOR_TREE} />
          </View>
        ) : null}
        <Text style={{ fontSize: fontSize['4xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>{content.title}</Text>
        <View style={{ gap: spacing[4] }}>
          {content.rows.map((row) => (
            <View
              key={row}
              style={{ backgroundColor: colors.bgSurface, borderRadius: radius.lg, padding: spacing[5], borderWidth: 1, borderColor: colors.border }}
            >
              <Text style={{ fontSize: fontSize['2xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>{row}</Text>
            </View>
          ))}
        </View>
        {content.goalsLine ? (
          <Text style={{ fontSize: fontSize.lg, color: colors.textSecondary }}>{content.goalsLine}</Text>
        ) : null}
      </View>

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
          <View style={{ width: LOGO_BLOCK * 2 + spacing[1], flexDirection: 'row', flexWrap: 'wrap', gap: spacing[1] }}>
            {blocks.map((c) => (
              <View key={c} style={{ width: LOGO_BLOCK, height: LOGO_BLOCK, borderRadius: spacing[1], backgroundColor: c }} />
            ))}
          </View>
          <Text style={{ fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: colors.textPrimary }}>LifeOS</Text>
        </View>
        <Text style={{ fontSize: fontSize.base, color: colors.textSecondary }}>lifeos.tr</Text>
      </View>
    </View>
  )
}
