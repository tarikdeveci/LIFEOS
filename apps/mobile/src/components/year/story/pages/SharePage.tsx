// Paylaşım sayfası: özet kartın küçültülmüş önizlemesi, "Paylaş" ve "Bitti".
import { ScrollView, Text, View } from 'react-native'
import { yearShareCard, type YearStats } from '@lifeos/shared'
import { useLang } from '@/src/contexts/LangContext'
import { Button } from '@/src/components/ui/Button'
import { fontSize, radius, spacing, yearNight } from '@/src/theme/tokens'
import { SHARE_CARD_HEIGHT, SHARE_CARD_WIDTH, YearShareCard } from '../../YearShareCard'
import { shareCopy, useYearShare } from '../../useYearShare'
import { StoryFrame, StoryLine, StoryNav } from '../StoryParts'
import { useStoryEnv } from '../storyEnv'

interface Props {
  stats: YearStats
  planYear: number
  planGoalCount: number
  onPrev?: () => void
  onDone: () => void
}

/** Önizleme ekran yüksekliğinin bu kadarı kadar yüksek çizilir. */
const PREVIEW_SHARE = 0.42

export function SharePage({ stats, planYear, planGoalCount, onPrev, onDone }: Props) {
  const { t } = useLang()
  const { height } = useStoryEnv()
  const { cardRef, share } = useYearShare(stats, planGoalCount, planYear)
  const content = yearShareCard(stats, shareCopy(t), planGoalCount, planYear)
  const scale = (height * PREVIEW_SHARE) / SHARE_CARD_HEIGHT
  const shift = { x: (SHARE_CARD_WIDTH * (1 - scale)) / 2, y: (SHARE_CARD_HEIGHT * (1 - scale)) / 2 }

  return (
    <StoryFrame compact>
      <ScrollView contentContainerStyle={{ gap: spacing[4], paddingBottom: spacing[6] }} showsVerticalScrollIndicator={false}>
        <View style={{ gap: spacing[1] }}>
          <StoryLine text={t.year_story_share_title} delay={0} />
          <Text style={{ fontSize: fontSize.base, color: yearNight.textMuted }}>{t.year_story_share_sub}</Text>
        </View>
        <View
          accessible
          accessibilityLabel={[content.title, ...content.rows, content.goalsLine ?? ''].filter(Boolean).join('. ')}
          style={{
            alignSelf: 'center',
            width: SHARE_CARD_WIDTH * scale,
            height: SHARE_CARD_HEIGHT * scale,
            borderRadius: radius.lg,
            overflow: 'hidden',
            borderWidth: 1,
            borderColor: yearNight.border,
          }}
        >
          <View style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: -shift.x }, { translateY: -shift.y }, { scale }] }}>
            <YearShareCard content={content} />
          </View>
        </View>
        <Button label={t.year_share} icon="share-outline" onPress={() => void share()} fullWidth />
        <StoryNav onPrev={onPrev} onNext={onDone} nextLabel={t.year_story_done} quiet />
      </ScrollView>
      <YearShareCard content={content} cardRef={cardRef} />
    </StoryFrame>
  )
}
