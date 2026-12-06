'use client'

import { deviceTimeZone } from '@lifeos/shared'

const COMMON_ZONES = ['Europe/Istanbul', 'Europe/London', 'Europe/Berlin', 'America/New_York', 'Asia/Tokyo']

interface TimezoneSelectProps {
  label: string
  value: string
  onChange: (timezone: string) => void
}

/** Kayıtlı dilim ve tarayıcının dilimi listede yoksa eklenir; seçilemeyen değer gösterilmez. */
export function TimezoneSelect({ label, value, onChange }: TimezoneSelectProps) {
  const zones = [...new Set([value, deviceTimeZone(), ...COMMON_ZONES])]
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-primary">{label}</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-primary outline-none focus:border-accent dark:bg-surface"
      >
        {zones.map((zone) => (
          <option key={zone} value={zone}>{zone}</option>
        ))}
      </select>
    </div>
  )
}
