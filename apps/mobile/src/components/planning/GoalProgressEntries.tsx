import { useState } from 'react'
import { Alert, View, Text, TextInput, TouchableOpacity, ActivityIndicator, Keyboard, InputAccessoryView, Platform } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { useGoalStore, type Goal } from '@lifeos/shared'
import { useLang } from '@/src/contexts/LangContext'
import { useTheme } from '@/src/contexts/ThemeContext'
import { supabase } from '@/src/lib/supabase'
import { fontSize, fontWeight, spacing, radius, MIN_TOUCH } from '@/src/theme/tokens'

interface GoalProgressEntriesProps { goal: Goal; userId: string }

export function GoalProgressEntries({ goal, userId }: GoalProgressEntriesProps) {
  const { t } = useLang()
  const { colors } = useTheme()
  const { entries, logProgress, removeEntry } = useGoalStore()
  const [draft, setDraft] = useState({ open: false, expanded: false, amount: '1' })
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const recent = entries.filter((e) => e.goal_id === goal.id)
    .sort((a, b) => b.entry_date.localeCompare(a.entry_date) || b.created_at.localeCompare(a.created_at))
  const amount = Number(draft.amount.replace(',', '.'))
  const valid = Number.isFinite(amount) && amount > 0 && amount <= 100000
  const accessoryId = `goal-progress-${goal.id}`

  const save = async () => {
    if (busy) return
    if (!valid) { setError(t.goal_progress_invalid); return }
    setBusy('save')
    setError(null)
    try {
      await logProgress(supabase, userId, goal.id, amount)
      Keyboard.dismiss()
      setDraft({ open: false, expanded: true, amount: '1' })
    } catch { setError(t.goal_progress_error) } finally { setBusy(null) }
  }

  const remove = async (id: string) => {
    if (busy) return
    setBusy(id)
    setError(null)
    try { await removeEntry(supabase, id) } catch { setError(t.goal_progress_remove_error) } finally { setBusy(null) }
  }

  // Silme geri alınamaz: önce onay (UX.md 88).
  const confirmRemove = (id: string) => {
    Alert.alert(t.goal_progress_remove_confirm, undefined, [
      { text: t.cancel, style: 'cancel' },
      { text: t.goal_progress_remove, style: 'destructive', onPress: () => void remove(id) },
    ])
  }

  return (
    <View style={{ gap: spacing[2] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
        <TouchableOpacity accessibilityRole="button" accessibilityLabel={t.goal_log_progress}
          accessibilityState={{ expanded: draft.open }}
          style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}
          onPress={() => setDraft((d) => ({ ...d, open: !d.open }))}>
          <Text style={{ color: colors.domain.plan, fontSize: fontSize.sm }}>+ {t.goal_log_progress}</Text>
        </TouchableOpacity>
        <TouchableOpacity accessibilityRole="button" accessibilityState={{ expanded: draft.expanded }}
          style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}
          onPress={() => setDraft((d) => ({ ...d, expanded: !d.expanded }))}>
          <Ionicons name={draft.expanded ? 'chevron-down' : 'chevron-forward'} size={14} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>{t.goal_progress_entries}</Text>
        </TouchableOpacity>
      </View>
      {draft.open && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
          <TextInput value={draft.amount} keyboardType="decimal-pad" accessibilityLabel={t.goal_progress_amount}
            editable={busy === null} onChangeText={(amount) => setDraft((d) => ({ ...d, amount }))}
            returnKeyType="done" onSubmitEditing={() => void save()} inputAccessoryViewID={accessoryId}
            style={{ width: 80, minHeight: MIN_TOUCH, padding: spacing[2], borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, color: colors.textPrimary, fontSize: fontSize.base }} />
          <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>{goal.unit}</Text>
          <TouchableOpacity accessibilityRole="button" disabled={busy !== null || !valid} onPress={() => void save()}
            style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing[2], opacity: busy !== null || !valid ? 0.4 : 1 }}>
            <Text style={{ color: colors.domain.plan, fontSize: fontSize.sm, fontWeight: fontWeight.semibold }}>{t.goal_progress_save}</Text>
          </TouchableOpacity>
          {/* iOS sayı klavyesinde kapatma tuşu yok: kaydet klavyenin üstünde de dursun */}
          {Platform.OS === 'ios' && (
            <InputAccessoryView nativeID={accessoryId}>
              <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: spacing[4], padding: spacing[2], paddingHorizontal: spacing[4], backgroundColor: colors.bgSurface, borderTopWidth: 1, borderTopColor: colors.border }}>
                <TouchableOpacity accessibilityRole="button" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }} onPress={Keyboard.dismiss}>
                  <Text style={{ color: colors.textMuted, fontSize: fontSize.base }}>{t.cancel}</Text>
                </TouchableOpacity>
                <TouchableOpacity accessibilityRole="button" style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }} disabled={busy !== null || !valid} onPress={() => void save()}>
                  <Text style={{ color: colors.domain.plan, fontSize: fontSize.base, fontWeight: fontWeight.semibold, opacity: busy !== null || !valid ? 0.4 : 1 }}>{t.goal_progress_save}</Text>
                </TouchableOpacity>
              </View>
            </InputAccessoryView>
          )}
        </View>
      )}
      {busy !== null && <ActivityIndicator size="small" color={colors.domain.plan} />}
      {error && <Text accessibilityRole="alert" style={{ color: colors.danger, fontSize: fontSize.sm }}>{error}</Text>}
      {draft.expanded && (
        <View style={{ gap: spacing[2] }}>
          {recent.length === 0 && <Text style={{ color: colors.textMuted, fontSize: fontSize.sm }}>{t.goal_progress_empty}</Text>}
          {recent.map((entry) => (
            <View key={entry.id} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
              <Text style={{ flex: 1, color: colors.textMuted, fontSize: fontSize.sm }}>{entry.entry_date}  +{entry.amount} {goal.unit}</Text>
              <TouchableOpacity accessibilityRole="button" disabled={busy !== null || entry.id.startsWith('pending-')}
                accessibilityLabel={`${t.goal_progress_remove}: ${entry.entry_date}, ${entry.amount} ${goal.unit ?? ''}`}
                style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing[2] }}
                onPress={() => confirmRemove(entry.id)}>
                <Text style={{ color: colors.danger, fontSize: fontSize.sm }}>{t.goal_progress_remove}</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  )
}
