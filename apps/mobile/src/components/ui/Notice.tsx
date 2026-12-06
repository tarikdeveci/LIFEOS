// Ekranı kilitlemeyen hata ve bilgi çubuğu (UX.md 31, DESIGN.md 6). Alert sadece geri
// alınamaz onay ve izin yönlendirmesi içindir; "kaydedilemedi", "bağlanamadı" gibi her şey
// buradan gösterilir. Hook'lar da çağırabilsin diye durum React dışında tutulur.
import { useEffect, useSyncExternalStore } from 'react'
import { Text, TouchableOpacity, View } from 'react-native'
import Animated, { FadeInUp, FadeOutUp, useReducedMotion } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useTheme } from '../../contexts/ThemeContext'
import { fontSize, fontWeight, radius, spacing, MIN_TOUCH } from '../../theme/tokens'

type Tone = 'error' | 'info'

interface NoticeInput {
  message: string
  tone?: Tone
  /** Örn. "Tekrar dene"; dokununca çubuk kapanır ve eylem çalışır. */
  action?: { label: string; onPress: () => void }
}

interface NoticeState extends NoticeInput {
  id: number
}

const AUTO_HIDE_MS = 4000
const AUTO_HIDE_WITH_ACTION_MS = 8000

let current: NoticeState | null = null
let nextId = 1
// Açık sayfa (Modal) sayısı: sayfa açıkken kök çubuk çizilmez, sayfanın kendi çubuğu görünür.
let sheetHosts = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Çubuğu gösterir; öncekinin yerini alır. Bileşen dışından (hook, store) da çağrılabilir. */
export function showNotice(input: NoticeInput): void {
  current = { ...input, id: nextId++ }
  emit()
}

/** Hata için kısa yol: mesaj ve isteğe bağlı tekrar deneme. */
export function showError(message: string, retry?: { label: string; onPress: () => void }): void {
  showNotice({ message, tone: 'error', action: retry })
}

function hide(id: number) {
  if (current?.id !== id) return
  current = null
  emit()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => { listeners.delete(listener) }
}

const getNotice = () => current
const getSheetHosts = () => sheetHosts

interface HostProps {
  /** BottomSheet içinde: Modal ayrı pencere olduğu için çubuk orada ayrıca çizilir. */
  inSheet?: boolean
}

/** Kök düzende ve her BottomSheet'te bir kez yer alır. */
export function NoticeHost({ inSheet = false }: HostProps) {
  const notice = useSyncExternalStore(subscribe, getNotice)
  const openSheets = useSyncExternalStore(subscribe, getSheetHosts)
  const { colors } = useTheme()
  const insets = useSafeAreaInsets()
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (!inSheet) return
    sheetHosts += 1
    emit()
    return () => { sheetHosts -= 1; emit() }
  }, [inSheet])

  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => hide(notice.id), notice.action ? AUTO_HIDE_WITH_ACTION_MS : AUTO_HIDE_MS)
    return () => clearTimeout(timer)
  }, [notice])

  if (!notice || (!inSheet && openSheets > 0)) return null

  const isError = notice.tone !== 'info'
  const action = notice.action

  return (
    <Animated.View
      key={notice.id}
      entering={reduceMotion ? undefined : FadeInUp.duration(200)}
      exiting={reduceMotion ? undefined : FadeOutUp.duration(150)}
      pointerEvents="box-none"
      style={{ position: 'absolute', top: insets.top + spacing[2], left: spacing[4], right: spacing[4], zIndex: 100 }}
    >
      <View
        accessibilityLiveRegion={isError ? 'assertive' : 'polite'}
        accessibilityRole={isError ? 'alert' : undefined}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: spacing[3],
          minHeight: MIN_TOUCH,
          paddingLeft: spacing[4],
          paddingRight: action ? spacing[1] : spacing[4],
          paddingVertical: spacing[2],
          borderRadius: radius.lg,
          backgroundColor: colors.ink,
        }}
      >
        <Text style={{ flex: 1, fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.onInk }}>
          {notice.message}
        </Text>
        {action && (
          <TouchableOpacity
            onPress={() => { hide(notice.id); action.onPress() }}
            accessibilityRole="button"
            style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: spacing[3] }}
          >
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.bold, color: colors.onInk }}>{action.label}</Text>
          </TouchableOpacity>
        )}
      </View>
    </Animated.View>
  )
}
