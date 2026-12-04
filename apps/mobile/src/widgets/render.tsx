/**
 * Android ana ekran widget'ının görsel ağacı.
 *
 * react-native-android-widget primitive'leri (FlexWidget/TextWidget) kullanılır;
 * bunlar RN View/Text değil, RemoteViews'a derlenen özel bileşenler. Widget
 * arka planda (headless) render edildiği için tema tespiti güvenilir değil;
 * bu yüzden koyu kart + açık metin ile sabit, okunur bir görünüm veriyoruz.
 *
 * Android'de kilit ekranı widget'ı yoktur (API kaldırıldı) — kilit ekranı
 * öğeleri sadece iOS tarafında üretilir.
 */

import { FlexWidget, TextWidget } from 'react-native-android-widget'
import type { HexColor } from 'react-native-android-widget'
import { resolveWidgetNow } from '@lifeos/shared'
import type { WidgetSnapshot } from '@lifeos/shared'
import { getCurrentT } from '../contexts/LangContext'
import { dark } from '../theme/tokens'

/** Widget her zaman koyu; uygulamanın koyu tema tokenları. */
const hex = (value: string) => value as HexColor

const COLORS = {
  bg: hex(dark.bg),
  card: hex(dark.bgSurface),
  border: hex(dark.border),
  text: hex(dark.textPrimary),
  muted: hex(dark.textSecondary),
  subtle: hex(dark.textSubtle),
  accent: hex(dark.accent),
  tasks: hex(dark.domain.tasks),
  nutrition: hex(dark.domain.nutrition),
  workout: hex(dark.domain.workout),
}

const BLOCK_COLORS: Record<string, HexColor> = {
  task: hex(dark.task),
  routine: hex(dark.routine),
  break: hex(dark.break),
  focus: hex(dark.focus),
  meal: hex(dark.meal),
  workout: hex(dark.workout),
}

function fmtRemaining(minutes: number, t: any): string {
  const m = Math.max(0, Math.round(minutes))
  const h = Math.floor(m / 60)
  const rem = m % 60
  if (h === 0) return `${rem}${t.misc_min_short}`
  if (rem === 0) return `${h}${t.misc_hour_short}`
  return `${h}${t.misc_hour_short} ${rem}${t.misc_min_short}`
}

export function renderLifeOSWidget(snapshot: WidgetSnapshot) {
  const t = getCurrentT()
  // Aktif/sıradaki bloğu snapshot'taki donmuş alanlardan değil, ŞU ANA göre
  // yeniden seç. Uygulama kapalıyken de blok geçişleri doğru görünür.
  const state = resolveWidgetNow(snapshot, new Date())
  const block = state.currentBlock
  const next = state.nextBlock
  const accent = block ? BLOCK_COLORS[block.blockType] ?? COLORS.accent : COLORS.accent

  return (
    <FlexWidget
      style={{
        height: 'match_parent',
        width: 'match_parent',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: COLORS.bg,
        borderRadius: 24,
        padding: 16,
      }}
      clickAction="OPEN_APP"
    >
      {/* Üst: şu anki blok */}
      {block ? (
        <FlexWidget style={{ flexDirection: 'column', width: 'match_parent' }} clickAction="OPEN_APP">
          <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', width: 'match_parent' }} clickAction="OPEN_APP">
            <FlexWidget style={{ width: 4, height: 20, borderRadius: 2, backgroundColor: accent, marginRight: 8 }} clickAction="OPEN_APP" />
            <TextWidget
              text={truncate(block.label, 20)}
              style={{ fontSize: 17, fontWeight: '700', color: COLORS.text }}
            />
          </FlexWidget>
          <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', width: 'match_parent', marginTop: 4 }} clickAction="OPEN_APP">
            <TextWidget
              text={`${block.startTime} – ${block.endTime}`}
              style={{ fontSize: 12, color: COLORS.muted }}
            />
            <TextWidget
              text={`   ${fmtRemaining(state.remainingMinutes, t)} ${t.misc_remaining_suffix}`}
              style={{ fontSize: 12, fontWeight: '600', color: accent }}
            />
          </FlexWidget>
          {/* İlerleme çubuğu */}
          <FlexWidget style={{ width: 'match_parent', height: 5, borderRadius: 3, backgroundColor: COLORS.border, marginTop: 8, overflow: 'hidden' }} clickAction="OPEN_APP">
            <FlexWidget
              style={{ height: 5, borderRadius: 3, backgroundColor: accent, width: progressWidth(state.progress) }}
              clickAction="OPEN_APP"
            />
          </FlexWidget>
        </FlexWidget>
      ) : (
        <FlexWidget style={{ flexDirection: 'column', width: 'match_parent' }} clickAction="OPEN_APP">
          <TextWidget
            text={state.dayOver ? t.misc_no_blocks_today : t.misc_now_free_time}
            style={{ fontSize: 16, fontWeight: '700', color: COLORS.text }}
          />
          {next ? (
            <TextWidget
              text={`${t.misc_next}: ${truncate(next.label, 18)} · ${fmtRemaining(state.minutesUntilStart, t)} ${t.misc_after_suffix}`}
              style={{ fontSize: 12, color: COLORS.muted, marginTop: 4 }}
            />
          ) : (
            <TextWidget text="LifeOS" style={{ fontSize: 12, color: COLORS.subtle, marginTop: 4 }} />
          )}
        </FlexWidget>
      )}

      {/* Alt: özet satırı */}
      <FlexWidget style={{ flexDirection: 'row', width: 'match_parent', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }} clickAction="OPEN_APP">
        <SummaryPill label={t.misc_task} value={`${snapshot.pendingTasks}`} color={COLORS.accent} />
        {snapshot.calories ? (
          <SummaryPill label="kcal" value={`${snapshot.calories.consumed}/${snapshot.calories.target}`} color={COLORS.nutrition} />
        ) : (
          <SummaryPill label={t.misc_done} value={`${snapshot.doneTasks}`} color={COLORS.tasks} />
        )}
        {snapshot.steps ? (
          <SummaryPill label={t.misc_steps} value={compact(snapshot.steps.value)} color={COLORS.workout} />
        ) : next && block ? (
          <SummaryPill label={t.misc_next} value={next.startTime} color={COLORS.muted} />
        ) : (
          <SummaryPill label={t.misc_done} value={`${snapshot.doneTasks}`} color={COLORS.tasks} />
        )}
      </FlexWidget>
    </FlexWidget>
  )
}

function SummaryPill({ label, value, color }: { label: string; value: string; color: HexColor }) {
  return (
    <FlexWidget
      style={{ flexDirection: 'column', alignItems: 'center', flex: 1 }}
      clickAction="OPEN_APP"
    >
      <TextWidget text={value} style={{ fontSize: 15, fontWeight: '700', color }} />
      <TextWidget text={label} style={{ fontSize: 10, color: COLORS.subtle, marginTop: 1 }} />
    </FlexWidget>
  )
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text
  return `${text.slice(0, max - 1)}…`
}

function compact(value: number): string {
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`
  return `${value}`
}

/** İlerleme çubuğu için piksel yerine yüzdeyi yaklaşık genişliğe çevir.
 *  react-native-android-widget yüzde genişlik desteklemez, sabit ölçek kullanır. */
function progressWidth(progress: number): number {
  // Orta boy widget içeriği ~250dp; %0-100'ü buna ölçekle
  const usable = 250
  return Math.max(4, Math.round(Math.min(1, Math.max(0, progress)) * usable))
}


