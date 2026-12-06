import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import * as Device from 'expo-device'
import * as Notifications from 'expo-notifications'
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from 'react-native-reanimated'
import { fromDateString } from '@lifeos/shared'
import { Button } from '@/src/components/ui/Button'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, tintOf } from '@/src/theme/tokens'
import { FIRST_BLOCK_MINUTES, type FirstSlot } from './slot'

const HOUR_HEIGHT = 64
const HOURS_BEFORE = 2
const HOURS_AFTER = 3
const LABEL_WIDTH = 48
const BLOCK_IN_DELAY = 250
const CARD_IN_DELAY = 1000

interface Props {
  title: string
  slot: FirstSlot
  score: number
  busy: boolean
  onFinish: (notify: boolean) => void
}

/**
 * Tanıtımın sonu: kullanıcının kendi işi gerçek saatine oturmuş olarak görünür.
 * Bildirim izni bu bağlamda, o bloğun saatiyle sorulur; reddetmek akışı durdurmaz.
 */
export function DayStep({ title, slot, score, busy, onFinish }: Props) {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  const reduceMotion = useReducedMotion()
  // null: izin durumu henüz okunmadı; kart o ana kadar yerini korur ama boş durur.
  const [canAsk, setCanAsk] = useState<boolean | null>(null)

  useEffect(() => {
    let active = true
    if (!Device.isDevice) { setCanAsk(false); return }
    Notifications.getPermissionsAsync()
      .then(({ status, canAskAgain }) => { if (active) setCanAsk(status !== 'granted' && canAskAgain) })
      .catch(() => { if (active) setCanAsk(false) })
    return () => { active = false }
  }, [])

  const block = useSharedValue(reduceMotion ? 1 : 0)
  const card = useSharedValue(reduceMotion ? 1 : 0)
  useEffect(() => {
    if (reduceMotion) return
    const ease = { duration: 450, easing: Easing.bezier(0.2, 0.8, 0.2, 1) }
    block.value = withDelay(BLOCK_IN_DELAY, withTiming(1, ease))
    card.value = withDelay(CARD_IN_DELAY, withTiming(1, ease))
  }, [reduceMotion, block, card])
  const blockStyle = useAnimatedStyle(() => ({ opacity: block.value, transform: [{ translateY: (1 - block.value) * -24 }] }))
  const cardStyle = useAnimatedStyle(() => ({ opacity: card.value, transform: [{ translateY: (1 - card.value) * 60 }] }))

  const firstHour = Math.max(0, slot.hour - HOURS_BEFORE)
  const lastHour = Math.min(24, slot.hour + HOURS_AFTER)
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i)
  const now = new Date()
  const nowHour = now.getHours() + now.getMinutes() / 60
  const showNow = !slot.tomorrow && nowHour >= firstHour && nowHour < lastHour

  const dateLabel = fromDateString(slot.date).toLocaleDateString(lang === 'tr' ? 'tr-TR' : 'en-US', { weekday: 'long', day: 'numeric', month: 'long' })
  const meta = t.onb_block_meta.replace('{time}', slot.start).replace('{score}', score.toFixed(1))

  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingHorizontal: spacing[6], paddingTop: spacing[6] }}>
        <Text style={{ fontSize: fontSize.base, color: colors.textMuted }}>{dateLabel}</Text>
        <Text accessibilityRole="header" style={{ marginTop: spacing[1], fontSize: fontSize['3xl'], fontWeight: fontWeight.bold, color: colors.textPrimary }}>
          {slot.tomorrow ? t.onb_tomorrow_ready : t.onb_day_ready}
        </Text>
      </View>

      <View style={{ marginTop: spacing[6], marginHorizontal: spacing[6], height: hours.length * HOUR_HEIGHT }}>
        {hours.map((h, i) => (
          <View key={h} style={{ position: 'absolute', left: 0, right: 0, top: i * HOUR_HEIGHT - 8, height: 16, flexDirection: 'row', alignItems: 'center' }}
            importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <Text style={{ width: LABEL_WIDTH, fontSize: fontSize.xs, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>
              {String(h).padStart(2, '0')}:00
            </Text>
            <View style={{ flex: 1, height: 1, backgroundColor: colors.border }} />
          </View>
        ))}

        <Animated.View style={[{
          position: 'absolute', left: LABEL_WIDTH, right: 0, top: (slot.hour - firstHour) * HOUR_HEIGHT + 2,
          height: (FIRST_BLOCK_MINUTES / 60) * HOUR_HEIGHT - 4, borderRadius: radius.xs,
          paddingHorizontal: spacing[3], justifyContent: 'center', backgroundColor: tintOf(colors, colors.domain.tasks),
        }, blockStyle]}>
          <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.domain.tasks }} numberOfLines={1}>{title}</Text>
          <Text style={{ fontSize: fontSize.sm, color: colors.domain.tasks, fontVariant: ['tabular-nums'] }}>{meta}</Text>
        </Animated.View>

        {showNow && (
          <View style={{ position: 'absolute', left: LABEL_WIDTH - 4, right: 0, top: (nowHour - firstHour) * HOUR_HEIGHT - 1, flexDirection: 'row', alignItems: 'center' }}
            accessibilityLabel={t.onb_now}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.ink }} />
            <View style={{ flex: 1, height: 2, backgroundColor: colors.ink }} />
          </View>
        )}
      </View>
      <Text style={{ marginTop: spacing[3], marginHorizontal: spacing[6], fontSize: fontSize.sm, color: colors.textMuted }}>{t.onb_score_explain}</Text>

      <View style={{ flex: 1 }} />

      <Animated.View style={[{ paddingHorizontal: spacing[4] }, cardStyle]}>
        {canAsk === true && (
          <GlassCard padding={spacing[5]}>
            <Text style={{ fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.textPrimary }}>
              {t.onb_notify_ask}
            </Text>
            <Text style={{ marginTop: spacing[1], fontSize: fontSize.sm, color: colors.textMuted }}>
              {t.onb_notify_body.replace('{title}', title).replace('{time}', slot.start)}
            </Text>
            <View style={{ marginTop: spacing[4], flexDirection: 'row', gap: spacing[2] }}>
              <Button label={t.onb_notify_yes} onPress={() => onFinish(true)} loading={busy} style={{ flex: 1 }} />
              <Button label={t.onb_notify_no} variant="ghost" onPress={() => onFinish(false)} disabled={busy} />
            </View>
          </GlassCard>
        )}
        {canAsk === false && (
          <View style={{ paddingHorizontal: spacing[2] }}>
            <Button label={t.onb_go_today} onPress={() => onFinish(false)} loading={busy} size="lg" fullWidth />
          </View>
        )}
      </Animated.View>
    </View>
  )
}
