import { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, Switch, Alert, Platform, Linking } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { formatSteps, formatSleepDuration } from '@lifeos/shared'
import { GlassCard } from '../ui/GlassCard'
import { Button } from '../ui/Button'
import { useHealthStore } from '../../stores/healthStore'
import { showError } from '../ui/Notice'
import { useTheme } from '../../contexts/ThemeContext'
import { useLang } from '../../contexts/LangContext'
import { useOnAppActive } from '../../hooks/useOnAppActive'
import { fontSize, fontWeight, spacing, radius, tintOf, MIN_TOUCH } from '../../theme/tokens'

interface Props {
  userId: string | null
}

const STEP_GOALS = [6000, 8000, 10000, 12000]
const SLEEP_GOALS = [390, 420, 450, 480] // 6.5s, 7s, 7.5s, 8s

/**
 * Profil ekranındaki sağlık ayarları kartı. Bağlı değilken tek "Bağla" butonu,
 * bağlıyken hedefler ve seçenekler.
 */
export function HealthSettingsCard({ userId }: Props) {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const {
    settings, isConnecting, isSyncing, permissionDenied,
    hydrate, connect, updateSettings, sync, checkPermission,
  } = useHealthStore()
  const [expanded, setExpanded] = useState(false)

  const enabled = settings?.enabled ?? false
  const providerName = Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect'
  const connectLabel = t.health_connect.replace('{provider}', providerName)
  const connectDescription = (Platform.OS === 'android' ? t.health_connect_desc_android : t.health_connect_desc).replace('{provider}', providerName)
  const readOnlyDescription = t.health_read_only.replace('{provider}', providerName)
  const lastSyncText = settings?.last_synced_at
    ? new Date(settings.last_synced_at).toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null

  useEffect(() => {
    if (userId) void hydrate(userId)
  }, [hydrate, userId])

  // Ayarlardan dönünce izni yeniden oku; geri verildiyse bekleyen senkronu yap.
  useOnAppActive(() => {
    if (!userId || !enabled) return
    const wasDenied = permissionDenied
    void (async () => {
      if ((await checkPermission()) && wasDenied) await sync(userId)
    })()
  })

  async function handleConnect() {
    if (!userId) return
    const ok = await connect(userId)
    if (!ok) {
      // connect() availability'yi store'a yazar; kapanıştaki `available` eski kalır.
      const unavailable = useHealthStore.getState().available === false
      // Reddedilmiş izinde sistem diyaloğu bir daha çıkmıyor (#15): ayarlara giden yol ver.
      if (unavailable) {
        showError(t.health_unavailable.replace('{provider}', providerName))
        return
      }
      Alert.alert(
        providerName,
        t.health_permission_denied.replace('{provider}', providerName),
        [
          { text: t.cancel, style: 'cancel' },
          { text: t.health_open_settings.replace('{provider}', providerName), onPress: openSystemSettings },
        ],
      )
    } else {
      setExpanded(true)
    }
  }

  function openSystemSettings() {
    if (Platform.OS === 'ios') {
      void Linking.openURL('x-apple-health://')
        .catch(() => void Linking.openURL('app-settings:'))
    } else {
      // Android 14+ Health Connect sistemin parçası, eski sürümlerde ayrı uygulama.
      // Eski eylem adı hiçbir cihazda yoktu, düğme uygulama bilgisini açıyordu.
      void Linking.sendIntent('android.health.connect.action.HEALTH_HOME_SETTINGS')
        .catch(() => Linking.sendIntent('androidx.health.ACTION_HEALTH_CONNECT_SETTINGS'))
        .catch(() => Linking.openSettings())
    }
  }

  async function toggleBudget(value: boolean) {
    if (!userId) return
    try {
      await updateSettings(userId, { add_active_energy_to_budget: value })
    } catch {
      showError(t.acc_setting_save_failed, { label: t.retry, onPress: () => void toggleBudget(value) })
    }
  }

  async function setStepGoal(goal: number) {
    if (!userId) return
    try {
      await updateSettings(userId, { step_goal: goal })
    } catch {
      showError(t.acc_setting_save_failed, { label: t.retry, onPress: () => void setStepGoal(goal) })
    }
  }

  async function setSleepGoal(goal: number) {
    if (!userId) return
    try {
      await updateSettings(userId, { sleep_goal_minutes: goal })
    } catch {
      showError(t.acc_setting_save_failed, { label: t.retry, onPress: () => void setSleepGoal(goal) })
    }
  }

  async function disconnect() {
    if (!userId) return
    try {
      await updateSettings(userId, { enabled: false })
      setExpanded(false)
    } catch {
      showError(t.acc_setting_save_failed, { label: t.retry, onPress: () => void disconnect() })
    }
  }

  return (
    <GlassCard style={{ marginBottom: spacing[4] }}>
      <TouchableOpacity
        activeOpacity={0.7}
        disabled={!enabled}
        onPress={() => enabled && setExpanded((e) => !e)}
        accessibilityRole="button"
        accessibilityState={{ expanded, disabled: !enabled }}
        style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], minHeight: MIN_TOUCH }}
      >
        <Ionicons name="heart-outline" size={18} color={colors.danger} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
            {providerName}
          </Text>
          <Text style={{ fontSize: fontSize.sm, color: !enabled ? colors.textMuted : permissionDenied ? colors.warning : colors.success, marginTop: spacing[1] }}>
            {enabled && permissionDenied
              ? t.health_permission_off
              : enabled
              ? `✓ ${t.health_connected}${lastSyncText ? ` · ${t.health_last_sync}: ${lastSyncText}` : ''}`
              : t.health_summary}
          </Text>
        </View>
        {enabled && <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={16} color={colors.textSubtle} accessible={false} importantForAccessibility="no" />}
      </TouchableOpacity>

      {enabled && permissionDenied && (
        <Button
          label={t.health_open_settings.replace('{provider}', providerName)}
          onPress={openSystemSettings}
          fullWidth
          style={{ marginTop: spacing[3] }}
        />
      )}

      {!enabled ? (
        <>
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[3], lineHeight: 20 }}>
            {connectDescription}
          </Text>
          <View style={{ marginTop: spacing[3], gap: spacing[2] }}>
            <DisclosureRow icon="eye-outline" text={readOnlyDescription} />
            <DisclosureRow icon="sparkles-outline" text={t.health_data_use} />
            <DisclosureRow icon="cloud-done-outline" text={t.health_account_sync} />
          </View>
          <Button
            label={isConnecting ? t.health_syncing : connectLabel}
            onPress={handleConnect}
            loading={isConnecting}
            fullWidth
            style={{ marginTop: spacing[3] }}
          />
        </>
      ) : expanded ? (
        <View style={{ marginTop: spacing[4], gap: spacing[4] }}>
          {/* Adım hedefi */}
          <View>
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textSecondary, marginBottom: spacing[2] }}>
              {t.health_step_goal}
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing[2] }}>
              {STEP_GOALS.map((goal) => {
                const active = settings?.step_goal === goal
                return (
                  <TouchableOpacity
                    key={goal}
                    onPress={() => setStepGoal(goal)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={{ flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center', paddingVertical: spacing[2], borderRadius: radius.md, alignItems: 'center', backgroundColor: active ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: active ? colors.accent : colors.border }}
                  >
                    <Text style={{ fontSize: fontSize.sm, fontWeight: active ? fontWeight.bold : fontWeight.regular, color: active ? colors.accent : colors.textMuted }}>
                      {formatSteps(goal, lang)}
                    </Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>

          {/* Uyku hedefi */}
          <View>
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textSecondary, marginBottom: spacing[2] }}>
              {t.health_sleep_goal}
            </Text>
            <View style={{ flexDirection: 'row', gap: spacing[2] }}>
              {SLEEP_GOALS.map((goal) => {
                const active = settings?.sleep_goal_minutes === goal
                return (
                  <TouchableOpacity
                    key={goal}
                    onPress={() => setSleepGoal(goal)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={{ flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center', paddingVertical: spacing[2], borderRadius: radius.md, alignItems: 'center', backgroundColor: active ? tintOf(colors, colors.accent) : colors.glassInner, borderWidth: 1, borderColor: active ? colors.accent : colors.border }}
                  >
                    <Text style={{ fontSize: fontSize.sm, fontWeight: active ? fontWeight.bold : fontWeight.regular, color: active ? colors.accent : colors.textMuted }}>
                      {formatSleepDuration(goal, lang)}
                    </Text>
                  </TouchableOpacity>
                )
              })}
            </View>
          </View>

          {/* Yakılanı bütçeye ekle */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[3] }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textSecondary }}>
                {t.health_burn_to_budget}
              </Text>
              <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>
                {t.health_burn_to_budget_desc}
              </Text>
            </View>
            <Switch
              accessibilityLabel={t.health_burn_to_budget}
              value={settings?.add_active_energy_to_budget ?? false}
              onValueChange={toggleBudget}
              trackColor={{ true: colors.accent, false: colors.border }}
              thumbColor={settings?.add_active_energy_to_budget ? colors.onFill : colors.textSubtle}
            />
          </View>

          {/* Aksiyonlar */}
          <View style={{ flexDirection: 'row', gap: spacing[2] }}>
            <Button
              size="sm"
              variant="secondary"
              icon="sync-outline"
              label={isSyncing ? t.health_syncing : t.health_sync_now}
              onPress={() => { if (userId) void sync(userId) }}
              loading={isSyncing}
              style={{ flex: 1, alignSelf: 'stretch' }}
            />
            <TouchableOpacity
              onPress={openSystemSettings}
              accessibilityRole="button"
              accessibilityLabel={t.health_open_settings.replace('{provider}', providerName)}
              style={{ paddingHorizontal: spacing[4], minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', borderRadius: radius.md, backgroundColor: colors.glassInner, borderWidth: 1, borderColor: colors.border }}
            >
              <Ionicons name="settings-outline" size={16} color={colors.textMuted} accessible={false} importantForAccessibility="no" />
            </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={disconnect} accessibilityRole="button" style={{ alignItems: 'center', justifyContent: 'center', minHeight: MIN_TOUCH, paddingVertical: spacing[2] }}>
            <Text style={{ fontSize: fontSize.sm, color: colors.danger }}>
              {t.health_disconnect.replace('{provider}', providerName)}
            </Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </GlassCard>
  )
}

function DisclosureRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  const { colors } = useTheme()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing[2] }}>
      <View
        style={{
          width: 26,
          height: 26,
          borderRadius: radius.sm,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: tintOf(colors, colors.accent),
        }}
      >
        <Ionicons name={icon} size={14} color={colors.accent} />
      </View>
      <Text style={{ flex: 1, fontSize: fontSize.sm, color: colors.textSecondary, lineHeight: 20 }}>{text}</Text>
    </View>
  )
}
