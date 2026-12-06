import { useState } from 'react'
import { View, Text, TouchableOpacity } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import {
  DEFAULT_WORKDAY, dayCapacity, formatDuration, minutesOfDay, shiftRemaining, usePlanningStore,
} from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, tintOf, MIN_TOUCH } from '@/src/theme/tokens'
import { showError, showNotice } from '@/src/components/ui/Notice'

const DELAYS = [10, 15, 30, 60] as const

/** Günün kalanı: kapasite çubuğu ve "Geciktim". Programın başlığı altında durur. */
export function CapacityRow() {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const { flexTasks, carryoverTasks, timeBlocks, busy, applyShift } = usePlanningStore()
  const [shiftOpen, setShiftOpen] = useState(false)

  const unblocked = [...flexTasks, ...carryoverTasks].filter((task) => !timeBlocks.some((b) => b.task_id === task.id))
  const cap = dayCapacity(unblocked, timeBlocks, { from: minutesOfDay(), busy })
  const pct = Math.min(100, Math.round((Number.isFinite(cap.ratio) ? cap.ratio : 1) * 100))

  const shift = async (delay: number) => {
    setShiftOpen(false)
    const result = shiftRemaining(timeBlocks, delay, minutesOfDay())
    if (result.updates.length === 0) { showNotice({ message: t.shift_nothing, tone: 'info' }); return }
    try {
      await applyShift(supabase, result.updates)
      const notes = [t.shift_done.replace('{n}', String(result.updates.length))]
      if (result.pastDayEnd) notes.push(t.shift_past_end.replace('{end}', DEFAULT_WORKDAY.end))
      if (result.overflow.length > 0) notes.push(t.shift_overflow.replace('{n}', String(result.overflow.length)))
      showNotice({ message: notes.join('\n'), tone: 'info' })
    } catch { showError(t.shift_error, { label: t.retry, onPress: () => void shift(delay) }) }
  }

  const duration = (minutes: number) => formatDuration(minutes, lang)

  const barColor = cap.overloaded ? colors.warning : colors.domain.plan
  return (
    <View style={{ marginBottom: spacing[4] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
        <Text style={{ flex: 1, fontSize: fontSize.sm, color: colors.textMuted }} numberOfLines={2}>
          {(cap.plannedMinutes > 0 ? t.cap_summary : t.cap_free).replace('{planned}', duration(cap.plannedMinutes)).replace('{free}', duration(cap.availableMinutes))}
        </Text>
        <TouchableOpacity onPress={() => setShiftOpen((v) => !v)} accessibilityRole="button" accessibilityState={{ expanded: shiftOpen }} accessibilityLabel={t.shift_title}
          hitSlop={{ top: spacing[3], bottom: spacing[3], left: spacing[2], right: spacing[2] }}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], paddingHorizontal: spacing[3], paddingVertical: spacing[1], borderRadius: radius.full, backgroundColor: shiftOpen ? tintOf(colors, colors.domain.plan) : colors.glassInner, borderWidth: 1, borderColor: shiftOpen ? tintOf(colors, colors.domain.plan) : colors.border }}>
          <Ionicons name="time-outline" size={13} color={shiftOpen ? colors.domain.plan : colors.textMuted} />
          <Text style={{ fontSize: fontSize.sm, color: shiftOpen ? colors.domain.plan : colors.textMuted, fontWeight: fontWeight.semibold }}>{t.shift_btn}</Text>
        </TouchableOpacity>
      </View>
      <View style={{ height: 6, borderRadius: 3, backgroundColor: tintOf(colors, barColor), marginTop: spacing[2] }}>
        <View style={{ height: 6, borderRadius: 3, width: `${pct}%`, backgroundColor: barColor }} />
      </View>
      {cap.overloaded && <Text style={{ fontSize: fontSize.sm, color: colors.warning, marginTop: spacing[2] }}>{t.cap_over}</Text>}
      {shiftOpen && (
        <View style={{ flexDirection: 'row', gap: spacing[2], marginTop: spacing[3] }}>
          {DELAYS.map((d) => (
            <TouchableOpacity key={d} onPress={() => void shift(d)} accessibilityRole="button"
              style={{ flex: 1, minHeight: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', paddingVertical: spacing[2], borderRadius: radius.md, backgroundColor: tintOf(colors, colors.domain.plan) }}>
              <Text style={{ fontSize: fontSize.sm, color: colors.domain.plan, fontWeight: fontWeight.semibold }}>+{duration(d)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  )
}
