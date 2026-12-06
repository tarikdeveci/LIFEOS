import { useCallback, useRef, type ReactNode } from 'react'
import { View, Text, TouchableOpacity, Alert, PixelRatio } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import type { TimeBlock } from '@lifeos/shared'
import {
  blockTiming,
  dropBlockMirrors,
  formatDuration,
  minutesOfDay,
  minutesToClock,
  subtractIntervals,
  useFocusStore,
  type BlockTiming,
  type Interval,
} from '@lifeos/shared'
import { GlassCard } from '../ui/GlassCard'
import { TaskCheckbox } from '../ui/TaskCheckbox'
import { useTheme } from '../../contexts/ThemeContext'
import { useLang } from '../../contexts/LangContext'
import { fontSize, fontWeight, spacing, radius, tintOf } from '../../theme/tokens'
import type { LocalCalendarEvent } from '../../utils/calendarSync'
import { withProgramDay } from '../../hooks/useProgramDays'
import { dayPartKey } from '../../planning/dayPart'

interface Props {
  blocks: TimeBlock[]
  events: LocalCalendarEvent[]
  /** Google takviminden dolu aralıklar (gün içi dakika); başlık okunmaz. */
  busy: Interval[]
  /** Görüntülenen gün bugün mü, değilse hiçbir "şu an" işareti çizilmez */
  isToday: boolean
  now: Date
  blockColors: Record<string, string>
  blockLabels: Record<string, string>
  /** Programa bağlı blokların o günkü program günü adı, blok id'siyle. */
  programDays?: Record<string, string>
  onDelete: (blockId: string) => void
  /** Bloğa dokunmak düzenleme sayfasını açar. */
  onEdit: (block: TimeBlock) => void
  /** Bloğu tek dokunuşla tamamlandı/geri al. */
  onToggleDone: (blockId: string, done: boolean) => void
  /**
   * Şu ana denk gelen satırın kaydırma içeriğindeki y konumu.
   * Konteynerin kendi y'si eklenmiş halde raporlanır.
   */
  onNowAnchorLayout?: (y: number) => void
  /** Başlığın altındaki satır (bugün için kapasite). */
  header?: ReactNode
  /** Gün boşken listenin yerine geçer. */
  emptyContent?: ReactNode
}

// Saat sütunu yazı büyütmesiyle genişler: sabit 44dp, "09:30" yazısını 1.3 ölçekte bölerdi.
const TIME_COL = Math.round(44 * Math.min(Math.max(PixelRatio.getFontScale(), 1), 1.5))
// Aralıklar ve uzun bloklar süreyle orantılı yükseklik alır; tavan, 6 saatlik bir
// boşluğun ekranı tek başına doldurmasını engeller.
const PX_PER_MIN = 0.6
const MAX_SPAN_PX = 150
const MIN_GAP_MIN = 15
const LABEL_GAP_MIN = 30
const spanPx = (minutes: number) => Math.min(minutes * PX_PER_MIN, MAX_SPAN_PX)

type Item =
  | { kind: 'block'; start: number; end: number; block: TimeBlock; timing: BlockTiming; index: number }
  | { kind: 'event'; start: number; end: number; event: LocalCalendarEvent }
  | { kind: 'busy'; start: number; end: number }

const clockMinute = (iso: string) => {
  const d = new Date(iso)
  return d.getHours() * 60 + d.getMinutes()
}

/**
 * Seçili günün programı: bloklar ve takvim etkinlikleri tek kartta, saate göre
 * sıralı bir zaman çizelgesi. Satırlar arası boşluk süreyle orantılı; bugün boşluktaysak
 * araya "şu an" çizgisi girer.
 */
export function DayBlockList({
  blocks, events, busy, isToday, now, blockColors, blockLabels, programDays, onDelete, onEdit, onToggleDone, onNowAnchorLayout, header, emptyContent,
}: Props) {
  const { colors } = useTheme()
  const { t } = useLang()
  const nowMinute = minutesOfDay(now)

  // Kart, liste ve çapa satırının y'si farklı onLayout olaylarından gelir; hepsi
  // ref'te tutulup her güncellemede toplanır. Aksi halde hangisinin önce geldiğine
  // bağlı olarak eksik offset raporlanıyor.
  const cardY = useRef(0)
  const listY = useRef(0)
  const anchorY = useRef<number | null>(null)

  const emitAnchor = useCallback(() => {
    if (anchorY.current === null) return
    onNowAnchorLayout?.(cardY.current + listY.current + anchorY.current)
  }, [onNowAnchorLayout])

  const track = useCallback((ref: { current: number | null }) => (y: number) => {
    ref.current = y
    emitAnchor()
  }, [emitAnchor])
  const reportAnchor = onNowAnchorLayout ? track(anchorY) : undefined

  const timings = blocks.map((block) => blockTiming(block, isToday ? nowMinute : -1))
  // Tamamlanan blok "şu an" ya da "sırada" sayılmaz; sıradaki etiketi bir sonraki açık bloğa geçer.
  const activeIndex = isToday ? timings.findIndex((timing, i) => timing.phase === 'active' && !blocks[i]?.completed_at) : -1
  const nextIndex = isToday ? timings.findIndex((timing, i) => timing.phase === 'upcoming' && !blocks[i]?.completed_at) : -1

  const allDay = events.filter((e) => e.isAllDay)
  const timedEvents = events.filter((e) => !e.isAllDay)
    .map((event) => ({ kind: 'event' as const, start: clockMinute(event.startsAt), end: clockMinute(event.endsAt), title: event.title, event }))
  const items: Item[] = [
    ...blocks.flatMap((block, index): Item[] => {
      const timing = timings[index]
      return timing ? [{ kind: 'block', start: timing.startMinute, end: timing.endMinute, block, timing, index }] : []
    }),
    // Bloğun takvime de yazılmış ikizi ikinci satır olarak çizilmez.
    ...dropBlockMirrors(timedEvents, blocks),
    // Cihaz takvimi aynı etkinliği başlığıyla gösteriyorsa "Meşgul" satırı ikinci kez çizilmez.
    // Gizlenen ikizler de sayılır: yoksa aynı seans bu kez "Meşgul" olarak geri gelirdi.
    ...subtractIntervals(busy, timedEvents).map((b): Item => ({ kind: 'busy', ...b })),
  ].sort((a, b) => a.start - b.start)

  const eventTime = (iso: string) => new Date(iso).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  const rows: ReactNode[] = allDay.map((event) => <ExternalRow key={event.id} start={t.misc_all_day} title={event.title} source={t.misc_calendar_source} />)
  // Boşluktaysak (aktif blok yok) çizgi şu andan sonra başlayan ilk satırın önüne,
  // hepsi geçtiyse en sona düşer.
  let nowLineDrawn = !isToday || activeIndex !== -1 || blocks.length === 0
  const nowLine = () => <NowLine key="now-line" nowMinute={nowMinute} onLayoutY={reportAnchor} />

  // Önceki satırın bittiği dakika; çakışan satırlarda en geç biten esas alınır.
  let cursor: number | null = null
  const pushGap = (from: number | null, to: number, key: string) => {
    if (from !== null && to - from >= MIN_GAP_MIN) rows.push(<GapRow key={key} minutes={to - from} />)
  }

  items.forEach((item, i) => {
    if (!nowLineDrawn && item.start > nowMinute) {
      pushGap(cursor, nowMinute, `gap-now-${i}`)
      rows.push(nowLine())
      nowLineDrawn = true
      cursor = Math.max(cursor ?? nowMinute, nowMinute)
    }
    pushGap(cursor, item.start, `gap-${i}`)
    cursor = Math.max(cursor ?? item.end, item.end)
    if (item.kind === 'event') {
      const { event } = item
      rows.push(<ExternalRow key={event.id} start={eventTime(event.startsAt)} end={eventTime(event.endsAt)} title={event.title} source={t.misc_calendar_source} minHeight={spanPx(item.end - item.start)} />)
      return
    }
    if (item.kind === 'busy') {
      rows.push(<ExternalRow key={`busy-${item.start}`} start={minutesToClock(item.start)} end={minutesToClock(item.end)} title={t.plan_busy} source={t.plan_busy_source} minHeight={spanPx(item.end - item.start)} />)
      return
    }
    const { block, timing, index } = item
    rows.push(
      <BlockRow
        key={block.id}
        block={block}
        timing={timing}
        isToday={isToday}
        isNext={index === nextIndex && activeIndex === -1}
        color={blockColors[block.block_type] ?? colors.domain.plan}
        typeLabel={blockLabels[block.block_type] ?? block.block_type}
        programDay={programDays?.[block.id]}
        onDelete={() => onDelete(block.id)}
        onEdit={() => onEdit(block)}
        onToggleDone={() => onToggleDone(block.id, !block.completed_at)}
        onLayoutY={index === activeIndex ? reportAnchor : undefined}
        minHeight={spanPx(timing.endMinute - timing.startMinute)}
      />,
    )
  })
  if (!nowLineDrawn) {
    pushGap(cursor, nowMinute, 'gap-end')
    rows.push(nowLine())
  }

  const doneCount = blocks.filter((b) => b.completed_at).length

  return (
    <View onLayout={(e) => track(cardY)(e.nativeEvent.layout.y)} style={{ marginBottom: spacing[4] }}>
      <GlassCard>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', marginBottom: spacing[3] }}>
          <Text style={{ flex: 1, fontSize: fontSize.lg, fontWeight: fontWeight.bold, color: colors.textPrimary }}>{t.plan_agenda}</Text>
          {blocks.length > 0 && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1] }}>
              <Ionicons name="checkmark" size={14} color={doneCount === blocks.length ? colors.success : colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
              <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: doneCount === blocks.length ? colors.success : colors.textMuted }}>
                {doneCount}/{blocks.length}
              </Text>
            </View>
          )}
        </View>
        {header}
        {rows.length === 0 ? emptyContent : (
          <View onLayout={(e) => track(listY)(e.nativeEvent.layout.y)} style={{ gap: spacing[1] }}>{rows}</View>
        )}
      </GlassCard>
    </View>
  )
}

function GapRow({ minutes }: { minutes: number }) {
  const { colors } = useTheme()
  const { t, lang } = useLang()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', height: Math.max(spanPx(minutes), spacing[4]) }}>
      <View style={{ width: TIME_COL + spacing[2] }} />
      {/* 1 dp: kesikli çizgi, BlockRow'daki 3 dp'lik şeridin ortasına hizalanır. */}
      <View style={{ width: 0, alignSelf: 'stretch', marginLeft: 1, borderLeftWidth: 1, borderStyle: 'dashed', borderColor: colors.border }} />
      {minutes >= LABEL_GAP_MIN && (
        <Text style={{ marginLeft: spacing[3], fontSize: fontSize.xs, color: colors.textMuted }}>
          {t.plan_gap_free.replace('{d}', formatDuration(minutes, lang))}
        </Text>
      )}
    </View>
  )
}

function NowLine({ nowMinute, onLayoutY }: { nowMinute: number; onLayoutY?: (y: number) => void }) {
  const { colors } = useTheme()
  return (
    <View
      onLayout={onLayoutY ? (e) => onLayoutY(e.nativeEvent.layout.y) : undefined}
      style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: spacing[1] }}
    >
      <Text style={{ width: TIME_COL + spacing[2], fontSize: fontSize.xs, fontWeight: fontWeight.bold, color: colors.domain.plan, fontVariant: ['tabular-nums'] }}>
        {minutesToClock(nowMinute)}
      </Text>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colors.domain.plan }} />
      <View style={{ flex: 1, height: 2, borderRadius: 1, backgroundColor: colors.domain.plan }} />
    </View>
  )
}

interface BlockRowProps {
  block: TimeBlock
  timing: BlockTiming
  isToday: boolean
  isNext: boolean
  color: string
  typeLabel: string
  programDay?: string
  onDelete: () => void
  onEdit: () => void
  onToggleDone: () => void
  onLayoutY?: (y: number) => void
  /** Süreyle orantılı en küçük yükseklik. */
  minHeight: number
}

function BlockRow({ block, timing, isToday, isNext, color, typeLabel, programDay, onDelete, onEdit, onToggleDone, onLayoutY, minHeight }: BlockRowProps) {
  const { colors } = useTheme()
  const { t, lang } = useLang()

  const isDone = block.completed_at != null
  // Tamamlanmış blok artık "şu an" ya da "sırada" değil.
  const isActive = !isDone && isToday && timing.phase === 'active'
  const faded = isDone || (isToday && timing.phase === 'past')
  // Odak zamanlayıcısıyla bu blokta gerçekten çalışılan süre (FocusCard seçili günü yükler).
  const focusMinutes = useFocusStore((s) => s.sessions.reduce((sum, x) => (x.block_id === block.id ? sum + x.minutes : sum), 0))

  const meta = [typeLabel, formatDuration(timing.endMinute - timing.startMinute, lang)]
  if (focusMinutes > 0) meta.push(`${t.focus_work} ${formatDuration(focusMinutes, lang)}`)
  const status = isActive
    ? `${formatDuration(timing.remainingMinutes, lang)} ${t.plan_remaining}`
    : isNext ? t.plan_starts_in.replace('{d}', formatDuration(timing.minutesUntilStart, lang)) : null

  // Yüzen blok (084) saatle değil gün bölümüyle gösterilir; saati yer tutucudur.
  const partLabel = block.day_part ? t[dayPartKey(block.day_part)] : null

  const confirmDelete = () => {
    Alert.alert(t.plan_block_delete_q, block.label ?? typeLabel, [
      { text: t.cancel, style: 'cancel' },
      { text: t.delete, style: 'destructive', onPress: onDelete },
    ])
  }

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onEdit}
      onLongPress={confirmDelete}
      delayLongPress={400}
      accessibilityRole="button"
      // Satır tek odak: tür, süre ve kalan süre de etikette okunur (simge olmadan).
      accessibilityLabel={[
        partLabel
          ? `${block.label ?? typeLabel}, ${partLabel}`
          : t.ux_plan_block_a11y.replace('{name}', block.label ?? typeLabel).replace('{start}', block.start_time.slice(0, 5)).replace('{end}', block.end_time.slice(0, 5)),
        ...meta.slice(0, 2),
        ...(status ? [status] : []),
      ].join(', ')}
      accessibilityHint={t.ux_plan_edit_block}
      accessibilityState={{ checked: isDone }}
      // Satır tek odak olduğu için içindeki onay kutusu ve uzun basış eylem olarak okunur.
      accessibilityActions={[{ name: 'toggle', label: isDone ? t.ux_plan_mark_undone : t.ux_plan_mark_done }, { name: 'delete', label: t.delete }]}
      onAccessibilityAction={(e) => { if (e.nativeEvent.actionName === 'toggle') onToggleDone(); else if (e.nativeEvent.actionName === 'delete') confirmDelete() }}
      onLayout={onLayoutY ? (e) => onLayoutY(e.nativeEvent.layout.y) : undefined}
      style={{
        flexDirection: 'row', alignItems: 'center', gap: spacing[2], minHeight,
        paddingVertical: spacing[3], paddingHorizontal: spacing[2], marginHorizontal: -spacing[2],
        borderRadius: radius.md, backgroundColor: isActive ? tintOf(colors, color) : 'transparent',
      }}
    >
      <View style={{ width: TIME_COL, opacity: faded ? 0.5 : 1 }}>
        {partLabel ? (
          <Text style={{ fontSize: fontSize.xs, fontWeight: fontWeight.semibold, color: colors.textSecondary }}>{partLabel}</Text>
        ) : (
          <>
            <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: isActive ? color : colors.textPrimary, fontVariant: ['tabular-nums'] }}>
              {block.start_time.slice(0, 5)}
            </Text>
            <Text style={{ fontSize: fontSize.xs, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>{block.end_time.slice(0, 5)}</Text>
          </>
        )}
      </View>
      <View style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, backgroundColor: color, opacity: faded ? 0.35 : 1 }} />
      <View style={{ flex: 1, paddingLeft: spacing[1], opacity: faded ? 0.5 : 1 }}>
        <Text
          style={{ fontSize: fontSize.base, fontWeight: isActive ? fontWeight.bold : fontWeight.semibold, color: colors.textPrimary, textDecorationLine: isDone ? 'line-through' : 'none' }}
          numberOfLines={1}
        >
          {withProgramDay(block.label ?? typeLabel, programDay)}
        </Text>
        <Text style={{ fontSize: fontSize.xs, color: colors.textMuted, marginTop: spacing[1] }} numberOfLines={2}>
          {meta.join(' · ')}
          {status ? <Text style={{ fontWeight: fontWeight.semibold, color: isActive ? color : colors.textSecondary }}>{`  ${status}`}</Text> : null}
        </Text>
      </View>
      <TaskCheckbox done={isDone} onToggle={onToggleDone} />
    </TouchableOpacity>
  )
}

/** LifeOS dışından gelen satır: cihaz takvimi etkinliği ya da Google'dan başlıksız dolu aralık. */
function ExternalRow({ start, end, title, source, minHeight = 0 }: { start: string; end?: string; title: string; source: string; minHeight?: number }) {
  const { colors } = useTheme()

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], paddingVertical: spacing[3], minHeight }}>
      <View style={{ width: TIME_COL }}>
        <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.semibold, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>{start}</Text>
        {end && <Text style={{ fontSize: fontSize.xs, color: colors.textMuted, fontVariant: ['tabular-nums'] }}>{end}</Text>}
      </View>
      <View style={{ width: 3, alignSelf: 'stretch', borderRadius: 2, backgroundColor: colors.border }} />
      <View style={{ flex: 1, paddingLeft: spacing[1] }}>
        <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.medium, color: colors.textSecondary }} numberOfLines={1}>{title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[1], marginTop: spacing[1] }}>
          <Ionicons name="calendar-outline" size={11} color={colors.textMuted} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />
          <Text style={{ fontSize: fontSize.xs, color: colors.textMuted }}>{source}</Text>
        </View>
      </View>
    </View>
  )
}
