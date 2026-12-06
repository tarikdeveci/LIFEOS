// Profil satırı: Aralık ve Ocak'ta "2026 özetin", diğer aylarda "2027 planın". /year ekranını açar.
import { useState } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import { router } from 'expo-router'
import Ionicons from '@expo/vector-icons/Ionicons'
import { todayDate, yearReviewSeason } from '@lifeos/shared'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

export function YearReviewRow() {
  const { colors } = useTheme()
  const { t } = useLang()
  const [season] = useState(() => yearReviewSeason(todayDate()))
  const title = season.inSeason
    ? t.year_row_title.replace('{year}', String(season.recapYear))
    : t.year_row_plan_title.replace('{year}', String(season.planYear))
  const sub = season.inSeason ? t.year_row_sub.replace('{next}', String(season.planYear)) : t.year_row_plan_sub

  return (
    <TouchableOpacity onPress={() => router.push('/year' as never)} activeOpacity={0.7} accessibilityRole="button">
      <GlassCard style={{ marginBottom: spacing[4] }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], flex: 1 }}>
            <Ionicons name="sparkles-outline" size={18} color={colors.domain.plan} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{title}</Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{sub}</Text>
            </View>
          </View>
          <Ionicons name="chevron-forward" size={16} color={colors.textSubtle} />
        </View>
      </GlassCard>
    </TouchableOpacity>
  )
}
