// Yıl özeti paylaşım kartı (Wrapped özeti): gece gökyüzü, ay, karlı tepe ve çam. Ekran dışında çizilir,
// captureRef ile 1080x1920 PNG'ye çevrilir; aynı kart önizlemede küçültülmüş gösterilir.
import type { RefObject } from 'react'
import { View, Text } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { isNewYearSeason, TREE, todayDate, type YearShareCard as YearShareCardContent } from '@lifeos/shared'
import { fontSize, fontWeight, logoBlocks, radius, spacing, yearNight } from '@/src/theme/tokens'
import { HolidayArtView } from './holiday/HolidayArtView'

/** Düzen 360x640 dp çizilir; yakalamada 3 katına (1080x1920 px) büyür. */
export const SHARE_CARD_WIDTH = 360
export const SHARE_CARD_HEIGHT = 640
export const SHARE_CARD_PX = { width: 1080, height: 1920 }

const OFFSCREEN_LEFT = -SHARE_CARD_WIDTH * 2
const LOGO_BLOCK = spacing[4]
const DECOR_TREE = spacing[12] + spacing[6]
const MOON = spacing[10] + spacing[2]
const BANK_HEIGHT = spacing[12] * 3
const BANK_PATH = `M0 ${BANK_HEIGHT} L0 ${spacing[8]} C60 ${spacing[1]} 120 ${spacing[10]} 190 ${spacing[6]} C260 ${spacing[2]} 310 ${spacing[8]} ${SHARE_CARD_WIDTH} ${spacing[3]} L${SHARE_CARD_WIDTH} ${BANK_HEIGHT} Z`

interface Props {
  content: YearShareCardContent
  /** Verilirse kart yakalama içindir: ekran dışında durur. Verilmezse akışta çizilir (önizleme). */
  cardRef?: RefObject<View | null>
}

export function YearShareCard({ content, cardRef }: Props) {
  const festive = isNewYearSeason(todayDate())
  const blocks = [logoBlocks.tasks, logoBlocks.plan, logoBlocks.workout, logoBlocks.nutrition]
  const capture = cardRef !== undefined

  return (
    <View
      ref={cardRef}
      collapsable={false}
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{
        position: capture ? 'absolute' : 'relative',
        left: capture ? OFFSCREEN_LEFT : 0,
        top: 0,
        width: SHARE_CARD_WIDTH,
        height: SHARE_CARD_HEIGHT,
        backgroundColor: yearNight.sky,
        overflow: 'hidden',
      }}
    >
      <View
        style={{ position: 'absolute', top: spacing[8], right: spacing[8], width: MOON, height: MOON, borderRadius: MOON / 2, backgroundColor: yearNight.moon }}
      />
      <Svg width={SHARE_CARD_WIDTH} height={BANK_HEIGHT} style={{ position: 'absolute', left: 0, bottom: 0 }}>
        <Path d={BANK_PATH} fill={yearNight.snowBank} />
      </Svg>
      {festive ? (
        <View style={{ position: 'absolute', right: spacing[6], bottom: BANK_HEIGHT - spacing[10] }}>
          <HolidayArtView art={TREE} size={DECOR_TREE} />
        </View>
      ) : null}

      <View style={{ flex: 1, padding: spacing[8], justifyContent: 'space-between' }}>
        <View style={{ gap: spacing[6], paddingTop: spacing[10] }}>
          <Text style={{ fontSize: fontSize['4xl'], fontWeight: fontWeight.extrabold, color: yearNight.text, maxWidth: '80%' }}>{content.title}</Text>
          <View style={{ gap: spacing[3] }}>
            {content.rows.map((row) => (
              <View
                key={row}
                style={{ backgroundColor: yearNight.surface, borderRadius: radius.lg, padding: spacing[4], borderWidth: 1, borderColor: yearNight.border }}
              >
                <Text style={{ fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: yearNight.text }}>{row}</Text>
              </View>
            ))}
          </View>
          {content.goalsLine ? <Text style={{ fontSize: fontSize.lg, color: yearNight.textMuted }}>{content.goalsLine}</Text> : null}
        </View>

        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <View style={{ width: LOGO_BLOCK * 2 + spacing[1], flexDirection: 'row', flexWrap: 'wrap', gap: spacing[1] }}>
              {blocks.map((c) => (
                <View key={c} style={{ width: LOGO_BLOCK, height: LOGO_BLOCK, borderRadius: spacing[1], backgroundColor: c }} />
              ))}
            </View>
            <Text style={{ fontSize: fontSize.xl, fontWeight: fontWeight.bold, color: yearNight.onLight }}>LifeOS</Text>
          </View>
          <Text style={{ fontSize: fontSize.base, color: yearNight.onLight }}>lifeos.tr</Text>
        </View>
      </View>
    </View>
  )
}
