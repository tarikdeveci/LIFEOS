import { View, Text } from 'react-native'
import { useLang } from '../../contexts/LangContext'
import { useTheme } from '../../contexts/ThemeContext'
import { radius, fontSize, tintOf } from '../../theme/tokens'

const STATUS_CONFIG = {
  backlog:     { label: 'tasks_status_backlog',     color: 'backlog' },
  planned:     { label: 'tasks_status_planned',     color: 'planned' },
  in_progress: { label: 'tasks_status_in_progress', color: 'inProgress' },
  blocked:     { label: 'tasks_status_blocked',     color: 'blocked' },
  done:        { label: 'tasks_status_done',        color: 'done' },
  deferred:    { label: 'tasks_status_deferred',    color: 'deferred' },
} as const

interface Props {
  status: keyof typeof STATUS_CONFIG
}

export function StatusBadge({ status }: Props) {
  const { t } = useLang()
  const { colors } = useTheme()
  const cfg = STATUS_CONFIG[status]
  const color = colors[cfg.color]
  return (
    <View
      style={{
        backgroundColor: tintOf(colors, color),
        borderRadius: radius.full,
        paddingHorizontal: 8,
        paddingVertical: 3,
      }}
    >
      <Text style={{ fontSize: fontSize.xs, fontWeight: '600', color }}>
        {t[cfg.label]}
      </Text>
    </View>
  )
}

interface PillProps {
  label: string
  color?: string
}

export function Pill({ label, color: colorProp }: PillProps) {
  const { colors } = useTheme()
  const color = colorProp ?? colors.accent
  return (
    <View
      style={{
        backgroundColor: tintOf(colors, color),
        borderRadius: radius.full,
        paddingHorizontal: 10,
        paddingVertical: 4,
      }}
    >
      <Text style={{ fontSize: fontSize.xs, fontWeight: '600', color }}>{label}</Text>
    </View>
  )
}
