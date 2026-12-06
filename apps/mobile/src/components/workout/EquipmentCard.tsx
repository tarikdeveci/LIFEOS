import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { equipmentLabel } from '@lifeos/shared'
import type { EquipmentKey, ProgramEquipmentFit } from '@lifeos/shared'
import { GlassCard } from '../ui/GlassCard'
import { useTheme } from '../../contexts/ThemeContext'
import { useLang } from '../../contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, tintOf, MIN_TOUCH } from '../../theme/tokens'

interface CardProps {
  equipment: EquipmentKey[] | null
  loaded: boolean
  onEdit: () => void
}

/** Kısa özet: ilk üç aletin adı, kalanı sayı. */
function summarize(equipment: EquipmentKey[], lang: 'tr' | 'en', bodyweightOnly: string): string {
  if (equipment.length === 0) return bodyweightOnly
  const names = equipment.slice(0, 3).map((key) => equipmentLabel(key, lang))
  const rest = equipment.length - names.length
  return rest > 0 ? `${names.join(', ')} +${rest}` : names.join(', ')
}

/**
 * Programlar sekmesinin üstündeki "Ekipmanım" kartı. Seçim yokken bunu
 * saklamıyor, aksine söylüyor: kullanıcı programların neden salon hareketi
 * içerdiğini bilsin ve tek dokunuşla düzeltebilsin.
 */
export function EquipmentCard({ equipment, loaded, onEdit }: CardProps) {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const chosen = equipment !== null

  return (
    <GlassCard padding={spacing[4]} noShadow>
      <TouchableOpacity onPress={onEdit} disabled={!loaded} accessibilityRole="button" accessibilityState={{ disabled: !loaded }} style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
        <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: tintOf(colors, colors.workout), alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="construct-outline" size={18} color={colors.workout} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>{t.wk_my_equipment}</Text>
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }} numberOfLines={2}>
            {!loaded
              ? t.wk_loading
              : chosen
                ? summarize(equipment, lang, t.wk_bodyweight_only)
                : t.wk_not_chosen}
          </Text>
        </View>
        <View style={{ paddingHorizontal: spacing[3], paddingVertical: spacing[2], borderRadius: radius.full, backgroundColor: tintOf(colors, colors.workout), borderWidth: 1, borderColor: colors.border }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.workout }}>{chosen ? t.wk_edit : t.wk_choose}</Text>
        </View>
      </TouchableOpacity>
    </GlassCard>
  )
}

/**
 * Program kartındaki uyumluluk rozeti. Kullanıcı seçim yapmadıysa çizilmez:
 * "tam salona uygun" demek bilgi vermiyor.
 */
export function ProgramFitBadge({ fit }: { fit: ProgramEquipmentFit | null }) {
  const { colors } = useTheme()
  const { t } = useLang()
  if (!fit || fit.total === 0) return null
  const unavailable = fit.total - fit.available
  const ok = unavailable === 0
  const tint = ok ? colors.success : colors.warning
  const label = ok
    ? t.wk_fits_yours
    : t.wk_lacks_n.replace('{n}', String(unavailable))

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], paddingHorizontal: spacing[3], paddingVertical: spacing[1], borderRadius: radius.full, backgroundColor: tintOf(colors, tint), borderWidth: 1, borderColor: colors.border }}>
      <Ionicons name={ok ? 'checkmark-circle-outline' : 'alert-circle-outline'} size={12} color={tint} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      <Text style={{ fontSize: fontSize.sm, color: tint, fontWeight: fontWeight.medium }}>{label}</Text>
    </View>
  )
}
