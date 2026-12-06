import { View, Text, TouchableOpacity, Linking } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { GlassCard } from '@/src/components/ui/GlassCard'
import { showError } from '@/src/components/ui/Notice'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, fontWeight, spacing } from '@/src/theme/tokens'

interface SourceRowProps {
  title: string
  sub: string
  url: string
  first?: boolean
}

function SourceRow({ title, sub, url, first = false }: SourceRowProps) {
  const { colors } = useTheme()
  const { t } = useLang()

  async function open() {
    try {
      await Linking.openURL(url)
    } catch {
      showError(t.acc_ds_link_failed.replace('{url}', url), { label: t.retry, onPress: () => void open() })
    }
  }

  return (
    <>
      {!first && <View style={{ height: 1, backgroundColor: colors.border }} />}
      <TouchableOpacity onPress={() => void open()} accessibilityRole="link" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: spacing[3] }}>
        <View style={{ flex: 1 }}>
          <Text style={{ fontSize: fontSize.sm, fontWeight: fontWeight.medium, color: colors.textPrimary }}>{title}</Text>
          <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, marginTop: spacing[1] }}>{sub}</Text>
        </View>
        <Ionicons name="open-outline" size={17} color={colors.textMuted} />
      </TouchableOpacity>
    </>
  )
}

/**
 * Veri kaynakları kartı. Open Food Facts (ODbL) ve RepDB (Free Tier License)
 * görünür atıf ŞART koşar: bu kart lisans yükümlülüğüdür, dekorasyon değil.
 * RepDB satırındaki "Exercise data by RepDB (repdb.co)" ifadesi lisansın
 * istediği metindir, çevrilmez. profile.tsx 500 satırı aştığı için ayrı dosya.
 */
export function DataSourcesCard() {
  const { colors } = useTheme()
  const { t } = useLang()

  return (
    <GlassCard style={{ marginBottom: spacing[4] }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2], marginBottom: spacing[3] }}>
        <Ionicons name="library-outline" size={19} color={colors.accent} />
        <Text style={{ fontSize: fontSize.base, fontWeight: fontWeight.semibold, color: colors.textPrimary }}>
          {t.acc_ds_title}
        </Text>
      </View>
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted, lineHeight: 20 }}>
        {t.acc_ds_intro}
      </Text>
      <SourceRow
        first
        title="USDA FoodData Central"
        sub={t.acc_ds_usda_sub}
        url="https://fdc.nal.usda.gov/"
      />
      <SourceRow
        title="Open Food Facts"
        sub={t.acc_ds_off_sub}
        url="https://world.openfoodfacts.org/"
      />
      <SourceRow
        title="Exercise data by RepDB (repdb.co)"
        sub={t.acc_ds_repdb_sub}
        url="https://repdb.co"
      />
    </GlassCard>
  )
}
