import { useState } from 'react'
import { View, Text, TextInput, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { BODY_LIMITS, formatWeightKg } from '@lifeos/shared'
import { Button } from '../ui/Button'
import { useLang } from '../../contexts/LangContext'
import { useTheme } from '../../contexts/ThemeContext'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH, tintOf } from '../../theme/tokens'

const { min: MIN_KG, max: MAX_KG } = BODY_LIMITS.weightKg

interface Props {
  /** Başlangıç değeri: son tartı, hiç tartı yoksa profildeki kilo, o da yoksa null. */
  initialKg: number | null
  /** Bugün için kayıt var mı: düğme "güncelle" der, aynı değer tekrar yazılmaz. */
  savedToday: boolean
  /** Kayıt sürüyor: düğmede gösterge döner. */
  saving: boolean
  /** Kartta başka bir işlem sürüyor. */
  disabled: boolean
  onSave: (kg: number) => Promise<boolean>
}

const STEP_KG = 0.1
/** Hiç tartı yokken artı/eksi düğmesinin başladığı değer. */
const FALLBACK_KG = 70

function parseKg(text: string): number {
  return Number.parseFloat(text.replace(',', '.'))
}

/**
 * Günün tartısı: son değerle dolu gelir, çoğu gün yalnızca artı/eksiye basıp
 * kaydetmek yeter. Değer klavyeyle de yazılabilir. Değer değişince kartın
 * yeniden kurması için üst bileşen `key` verir.
 */
export function WeightEntry({ initialKg, savedToday, saving, disabled, onSave }: Props) {
  const busy = saving || disabled
  const { colors } = useTheme()
  const { t } = useLang()
  const [text, setText] = useState(initialKg !== null ? formatWeightKg(initialKg) : '')

  const parsed = parseKg(text)
  const valid = Number.isFinite(parsed) && parsed >= MIN_KG && parsed <= MAX_KG
  const unchanged = savedToday && initialKg !== null && valid && Math.round(parsed * 10) === Math.round(initialKg * 10)

  function step(delta: number) {
    const base = Number.isFinite(parsed) ? parsed : initialKg ?? FALLBACK_KG
    const next = Math.round((base + delta) * 10) / 10
    setText(formatWeightKg(Math.min(MAX_KG, Math.max(MIN_KG, next))))
  }

  function stepButton(icon: 'remove' | 'add', delta: number, label: string) {
    return (
      <TouchableOpacity
        onPress={() => step(delta)}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel={label}
        style={{ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.full, alignItems: 'center', justifyContent: 'center', backgroundColor: tintOf(colors, colors.domain.nutrition) }}
      >
        <Ionicons name={icon} size={22} color={colors.domain.nutrition} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
      </TouchableOpacity>
    )
  }

  return (
    <View style={{ gap: spacing[3] }}>
      <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.medium, color: colors.textMuted, textAlign: 'center' }}>
        {t.nut_weight_your_weight}
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing[4] }}>
        {stepButton('remove', -STEP_KG, t.nut_weight_dec)}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <TextInput
            value={text}
            onChangeText={setText}
            keyboardType="decimal-pad"
            testID="weight-input"
            accessibilityLabel={t.nut_weight_your_weight}
            placeholder="0,0"
            placeholderTextColor={colors.textSubtle}
            selectTextOnFocus
            maxLength={5}
            editable={!busy}
            style={{ minWidth: 104, paddingVertical: 0, fontSize: fontSize['4xl'], fontWeight: fontWeight.bold, color: colors.textPrimary, textAlign: 'center', fontVariant: ['tabular-nums'] }}
          />
          <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.textMuted, marginLeft: spacing[1] }}>kg</Text>
        </View>
        {stepButton('add', STEP_KG, t.nut_weight_inc)}
      </View>
      {text.trim() !== '' && !valid && (
        <Text accessibilityRole="alert" style={{ fontSize: fontSize.sm, color: colors.danger, textAlign: 'center' }}>
          {t.nut_weight_invalid.replace('{min}', String(MIN_KG)).replace('{max}', String(MAX_KG))}
        </Text>
      )}
      <Button tone="nutrition"
        label={unchanged ? t.nut_weight_saved : savedToday ? t.nut_weight_update : t.nut_weight_save}
        onPress={() => {
          if (valid) void onSave(parsed)
        }}
        loading={saving}
        disabled={busy || !valid || unchanged}
        fullWidth
      />
    </View>
  )
}
