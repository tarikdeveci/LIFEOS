// Bugün ekranında Aralık boyunca yıl hikâyesi tanıtımı: küçük bir gece köyü sahnesi, kar ve /year'a giden düğme.
import { useState } from 'react'
import { Text, TouchableOpacity, View, type LayoutChangeEvent } from 'react-native'
import { router } from 'expo-router'
import Svg, { Circle, Path, Rect } from 'react-native-svg'
import Ionicons from '@expo/vector-icons/Ionicons'
import { isYearPromoDay, todayDate, yearReviewSeason } from '@lifeos/shared'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, radius, spacing, yearNight, MIN_TOUCH } from '@/src/theme/tokens'
import { Snowfall } from './holiday/Snowfall'
import { hillPath, mountainPath, unit } from './story/sceneArt'

const STAR_COUNT = 14
const MOON_R = 18
const HOUSE_W = 26
const FLAKES = 10

function PromoScene({ width, height }: { width: number; height: number }) {
  const ground = height * 0.78
  const houseX = width - HOUSE_W - spacing[6]
  return (
    <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
      {Array.from({ length: STAR_COUNT }, (_, i) => (
        <Circle key={i} cx={unit(i, 3) * width} cy={unit(i, 7) * height * 0.55} r={0.8 + unit(i, 11)} fill={yearNight.snow} opacity={0.35 + unit(i, 5) * 0.5} />
      ))}
      <Circle cx={width - spacing[10]} cy={spacing[8]} r={MOON_R + 10} fill={yearNight.moon} opacity={0.12} />
      <Circle cx={width - spacing[10]} cy={spacing[8]} r={MOON_R} fill={yearNight.moon} />
      <Path d={mountainPath(width, height * 0.45, 4)} fill={yearNight.far} transform={`translate(0 ${height * 0.4})`} />
      <Path d={hillPath(width, height * 0.3, 9, 0.2, 0.6)} fill={yearNight.mid} transform={`translate(0 ${height * 0.62})`} />
      <Rect x={houseX} y={ground - 22} width={HOUSE_W} height={22} fill={yearNight.house} />
      <Path d={`M${houseX - 4} ${ground - 22} L${houseX + HOUSE_W / 2} ${ground - 38} L${houseX + HOUSE_W + 4} ${ground - 22} Z`} fill={yearNight.roof} />
      <Rect x={houseX + 8} y={ground - 15} width={10} height={9} fill={yearNight.windowLit} />
      <Path d={hillPath(width, height * 0.22, 2, 0.1, 0.45)} fill={yearNight.snowBank} transform={`translate(0 ${height * 0.8})`} />
    </Svg>
  )
}

export function YearPromoCard() {
  const { t } = useLang()
  const [today] = useState(todayDate)
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  if (!isYearPromoDay(today)) return null

  const season = yearReviewSeason(today)
  const title = t.year_promo_title.replace('{year}', String(season.recapYear))
  const sub = t.year_promo_sub.replace('{next}', String(season.planYear))
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout
    if (!size || size.width !== width || size.height !== height) setSize({ width, height })
  }

  return (
    <TouchableOpacity
      onPress={() => router.push('/year' as never)}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${sub}`}
      accessibilityHint={t.year_promo_cta}
      style={{ marginBottom: spacing[4] }}
    >
      <View onLayout={onLayout} style={{ borderRadius: radius.lg, overflow: 'hidden', backgroundColor: yearNight.sky }}>
        {size ? <PromoScene width={size.width} height={size.height} /> : null}
        {size ? <Snowfall count={FLAKES} color={yearNight.snow} area={size} /> : null}
        <View style={{ padding: spacing[5], paddingBottom: spacing[10], paddingRight: spacing[12], gap: spacing[2] }}>
          <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: yearNight.windowLit, letterSpacing: 1, textTransform: 'uppercase' }}>
            {t.year_promo_eyebrow}
          </Text>
          <Text style={{ fontSize: fontSize['2xl'], fontWeight: fontWeight.extrabold, color: yearNight.text }}>{title}</Text>
          <Text style={{ fontSize: fontSize.sm, color: yearNight.textMuted, lineHeight: 20 }}>{sub}</Text>
          <View
            style={{
              alignSelf: 'flex-start',
              flexDirection: 'row',
              alignItems: 'center',
              gap: spacing[2],
              marginTop: spacing[2],
              minHeight: MIN_TOUCH,
              paddingHorizontal: spacing[4],
              borderRadius: radius.full,
              backgroundColor: yearNight.moon,
            }}
          >
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: yearNight.onLight }}>{t.year_promo_cta}</Text>
            <Ionicons name="arrow-forward" size={16} color={yearNight.onLight} />
          </View>
        </View>
      </View>
    </TouchableOpacity>
  )
}
