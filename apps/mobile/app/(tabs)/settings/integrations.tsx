import { useCallback, useEffect, useState } from 'react'
import { View, Text, ScrollView, Alert, Platform, ActivityIndicator } from 'react-native'
import * as Linking from 'expo-linking'
import * as WebBrowser from 'expo-web-browser'
import type { Integration, IntegrationProvider } from '@lifeos/shared'
import { deleteIntegration, getIntegrations, importExternalTasks } from '@lifeos/shared/supabase'
import { supabase } from '@/src/lib/supabase'
import { readOpenReminders } from '@/src/utils/remindersImport'
import { ScreenHeader } from '@/src/components/ui/ScreenHeader'
import { ScreenBackground } from '@/src/components/ui/ScreenBackground'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { Button } from '@/src/components/ui/Button'
import { Input } from '@/src/components/ui/Input'
import { showError, showNotice } from '@/src/components/ui/Notice'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { useBottomTabPadding } from '@/src/hooks/useBottomTabPadding'
import { useRequireAccount } from '@/src/hooks/useRequireAccount'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

const WEB_BASE = 'https://lifeos.tr'

const PROVIDER_LABELS: Record<IntegrationProvider, string> = {
  google_calendar: 'Google Takvim', jira: 'Jira', slack: 'Slack', notion: 'Notion',
  todoist: 'Todoist', ticktick: 'TickTick', microsoft_todo: 'Microsoft To Do',
}

/** Bağlı hesaplar, Google Takvim ve tek seferlik içe aktarma (Apple Hatırlatıcılar, Todoist). */
export default function IntegrationsScreen() {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const bottomPadding = useBottomTabPadding()
  const { requireAccount, accountReady, stage } = useRequireAccount()
  const [userId, setUserId] = useState<string | null>(null)
  const [items, setItems] = useState<Integration[] | null>(null)
  const [token, setToken] = useState('')
  const [busy, setBusy] = useState<string | null>(null)

  const load = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    setUserId(user.id)
    try { setItems(await getIntegrations(supabase, user.id)) } catch { setItems([]) }
  }, [])

  useEffect(() => { void load() }, [load])

  // Doğrudan bağlantıyla (OAuth dönüşü, derin bağlantı) gelen hesapsız kullanıcı da kapıya yönlenir.
  useEffect(() => {
    if (stage && !accountReady) requireAccount('integration', { replace: true })
  }, [stage, accountReady, requireAccount])

  const done = (r: { created: number; updated: number }) =>
    showNotice({ message: t.integ_import_done.replace('{created}', String(r.created)).replace('{updated}', String(r.updated)), tone: 'info' })

  const importReminders = async () => {
    if (!userId) return
    setBusy('reminders')
    try {
      const items = await readOpenReminders()
      if (items === 'denied') { showError(t.integ_reminders_denied); return }
      done(await importExternalTasks(supabase, userId, 'apple_reminders', items))
    } catch { showError(t.integ_import_error, { label: t.retry, onPress: () => void importReminders() }) }
    finally { setBusy(null) }
  }

  const importTodoist = async () => {
    setBusy('todoist')
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (!session) throw new Error('no session')
      const res = await fetch(`${WEB_BASE}/api/import/todoist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
        body: JSON.stringify({ token: token.trim() }),
      })
      if (res.status === 400 || res.status === 401) { showError(t.integ_todoist_bad_token); return }
      if (!res.ok) throw new Error(String(res.status))
      setToken('')
      done((await res.json()) as { created: number; updated: number })
    } catch { showError(t.integ_import_error, { label: t.retry, onPress: () => void importTodoist() }) }
    finally { setBusy(null) }
  }

  const authedFetch = async (path: string, body: unknown) => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('no session')
    return await fetch(`${WEB_BASE}${path}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify(body),
    })
  }

  const connectGoogle = async () => {
    const name = PROVIDER_LABELS.google_calendar
    setBusy('google')
    try {
      const res = await authedFetch('/api/integrations/google/start', { platform: 'mobile' })
      if (res.status === 503) { showError(t.integ_unavailable.replace('{name}', name)); return }
      const { url } = (await res.json()) as { url?: string }
      if (!res.ok || !url) throw new Error(String(res.status))
      const result = await WebBrowser.openAuthSessionAsync(url, 'lifeos://integrations/google')
      if (result.type === 'success') {
        // Sunucu bağlantıyı burada yazmaz: kodu devreder, uygulama kendi oturumuyla bitirir.
        // Böylece başkasının başlattığı yetki adresi onu onaylayanın hesabını bağlayamaz.
        const { queryParams } = Linking.parse(result.url)
        const { handoff, code, status } = queryParams ?? {}
        let ok = status === 'ok'
        if (status === 'pending' && typeof handoff === 'string' && typeof code === 'string') {
          const done = await authedFetch('/api/integrations/google/complete', { handoff, code })
          ok = done.ok && ((await done.json()) as { ok?: boolean }).ok === true
        }
        const message = (ok ? t.integ_connect_ok : t.integ_connect_error).replace('{name}', name)
        if (ok) showNotice({ message, tone: 'info' })
        else showError(message, { label: t.retry, onPress: () => void connectGoogle() })
        await load()
      }
    } catch { showError(t.integ_connect_error.replace('{name}', name), { label: t.retry, onPress: () => void connectGoogle() }) }
    finally { setBusy(null) }
  }

  const disconnect = (item: Integration) => {
    Alert.alert(t.integ_disconnect_confirm, undefined, [
      { text: t.cancel, style: 'cancel' },
      {
        text: t.integ_disconnect, style: 'destructive', onPress: async () => {
          try {
            if (item.provider === 'google_calendar') {
              const res = await authedFetch('/api/integrations/google/disconnect', {})
              if (!res.ok) throw new Error(String(res.status))
            } else {
              await deleteIntegration(supabase, item.id)
            }
            setItems((prev) => prev?.filter((i) => i.id !== item.id) ?? null)
          } catch { showError(t.integ_disconnect_error, { label: t.retry, onPress: () => disconnect(item) }) }
        },
      },
    ])
  }

  const locale = lang === 'tr' ? 'tr-TR' : 'en-US'
  const label = { fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary } as const
  const hint = { fontSize: fontSize.sm, color: colors.textMuted, lineHeight: 20 } as const

  return (
    <ScreenBackground>
      <ScreenHeader title={t.integ_title} back />
      <ScrollView contentContainerStyle={{ paddingHorizontal: spacing[5], paddingTop: spacing[3], paddingBottom: bottomPadding }} showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <Text style={[hint, { marginBottom: spacing[5] }]}>{t.integ_subtitle}</Text>

        <GlassCard style={{ marginBottom: spacing[4] }}>
          <Text style={[label, { marginBottom: spacing[3] }]}>{t.integ_connected}</Text>
          {items === null && <ActivityIndicator size="small" color={colors.accent} style={{ alignSelf: 'flex-start' }} />}
          {items !== null && items.length === 0 && <Text style={hint}>{t.integ_none}</Text>}
          {items?.map((item) => (
            <View key={item.id} style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing[3], paddingVertical: spacing[2] }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textPrimary }}>
                  {PROVIDER_LABELS[item.provider]}{item.account_label ? ` · ${item.account_label}` : ''}
                </Text>
                <Text style={{ fontSize: fontSize.sm, color: item.status === 'active' && !item.last_error ? colors.textMuted : colors.warning }}>
                  {item.status !== 'active' ? t.integ_status_error
                    : item.last_error ? t.integ_sync_failing
                    : item.last_synced_at ? t.integ_last_sync.replace('{date}', new Date(item.last_synced_at).toLocaleString(locale))
                      : t.integ_never_synced}
                </Text>
              </View>
              <Button label={t.integ_disconnect} onPress={() => disconnect(item)} size="sm" variant="ghost" />
            </View>
          ))}
        </GlassCard>

        {items !== null && !items.some((i) => i.provider === 'google_calendar') && (
          <GlassCard style={{ marginBottom: spacing[4] }}>
            <View style={{ gap: spacing[2] }}>
              <Text style={label}>{t.integ_google}</Text>
              <Text style={hint}>{t.integ_google_hint}</Text>
              <Button label={t.integ_google_connect} onPress={() => void connectGoogle()} loading={busy === 'google'} />
            </View>
          </GlassCard>
        )}

        <GlassCard>
          <Text style={[label, { marginBottom: spacing[4] }]}>{t.integ_import_title}</Text>

          {Platform.OS === 'ios' && (
            <View style={{ gap: spacing[2], marginBottom: spacing[5] }}>
              <Text style={{ ...label, fontSize: fontSize.sm }}>{t.integ_reminders}</Text>
              <Text style={hint}>{t.integ_reminders_hint}</Text>
              <Button label={t.integ_reminders_btn} onPress={() => void importReminders()} loading={busy === 'reminders'} variant="secondary" />
            </View>
          )}

          <View style={{ gap: spacing[2], marginBottom: spacing[5] }}>
            <Text style={{ ...label, fontSize: fontSize.sm }}>{t.integ_todoist}</Text>
            <Text style={hint}>{t.integ_todoist_hint}</Text>
            <Input value={token} onChangeText={setToken} placeholder={t.integ_todoist_placeholder}
              secureTextEntry autoCapitalize="none" autoCorrect={false} />
            <Button label={t.integ_todoist_btn} onPress={() => void importTodoist()} loading={busy === 'todoist'}
              disabled={token.trim().length < 20} variant="secondary" />
          </View>

          <Text style={hint}>{t.integ_ticktick_hint}</Text>
        </GlassCard>
      </ScrollView>
    </ScreenBackground>
  )
}
