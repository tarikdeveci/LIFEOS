// Pro: yılın AI yorumu. Yorum yoksa oluşturma düğmesi, yükleme ve hata durumu YearRecap'teki gibi.
import { ScrollView, Text, View } from 'react-native'
import type { YearNarrative } from '@lifeos/shared'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useLang } from '@/src/contexts/LangContext'
import { Button } from '@/src/components/ui/Button'
import { fontSize, fontWeight, spacing, yearNight } from '@/src/theme/tokens'
import { Eyebrow, StoryFrame, StoryNav } from '../StoryParts'

interface Props {
  narrative: YearNarrative | null
  busy: boolean
  error: string | null
  onRead: () => void
  onPrev?: () => void
  onNext?: () => void
}

export function AiPage({ narrative, busy, error, onRead, onPrev, onNext }: Props) {
  const { t } = useLang()
  const insets = useSafeAreaInsets()
  return (
    <StoryFrame>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ gap: spacing[4], paddingBottom: spacing[6] }} showsVerticalScrollIndicator={false}>
        <Eyebrow text={t.year_ai_title} />
        {narrative ? (
          <View style={{ gap: spacing[3] }}>
            <Text accessibilityRole="header" style={{ fontSize: fontSize['3xl'], fontWeight: fontWeight.extrabold, color: yearNight.text }}>
              {narrative.headline}
            </Text>
            {narrative.lines.map((line) => (
              <Text key={line} style={{ fontSize: fontSize.lg, color: yearNight.text, lineHeight: spacing[6] }}>{line}</Text>
            ))}
            {narrative.next_year_hint ? (
              <Text style={{ fontSize: fontSize.lg, color: yearNight.textMuted, lineHeight: spacing[6] }}>
                <Text style={{ fontWeight: fontWeight.semibold, color: yearNight.text }}>{`${t.year_ai_hint_label}: `}</Text>
                {narrative.next_year_hint}
              </Text>
            ) : null}
          </View>
        ) : (
          <View style={{ gap: spacing[2] }}>
            <Button label={t.year_ai_cta} icon="sparkles-outline" variant="secondary" tone="plan" onPress={onRead} loading={busy} fullWidth />
            {error ? <Text accessibilityLiveRegion="polite" style={{ fontSize: fontSize.sm, color: yearNight.textMuted }}>{error}</Text> : null}
          </View>
        )}
      </ScrollView>
      <View style={{ paddingBottom: insets.bottom + spacing[4] }}>
        <StoryNav onPrev={onPrev} onNext={onNext} />
      </View>
    </StoryFrame>
  )
}
