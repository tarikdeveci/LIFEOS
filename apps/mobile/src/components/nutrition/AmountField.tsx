import { useEffect, useState } from 'react'
import { View, Text } from 'react-native'
import { Input } from '@/src/components/ui/Input'
import { useTheme } from '@/src/contexts/ThemeContext'
import { useLang } from '@/src/contexts/LangContext'
import { fontSize, spacing } from '@/src/theme/tokens'

interface AmountFieldProps {
  value: number
  unit: string
  onCommit: (amount: number) => void
  disabled?: boolean
}

/**
 * Gramaj alanı.
 *
 * Kontrollü bir TextInput'a doğrudan sayı bağlamak, alanı SİLİNEMEZ yapar:
 * kullanıcı "200"ü silmek için son karakteri sildiğinde metin "" olur,
 * Number("") = 0 geçersiz sayılır, state güncellenmez ve alan eski değere
 * geri sıçrar. Sonuç, ölçülen şikâyetin ta kendisi: "gramajı girip
 * değiştiremiyorum", mevcut sayının başına ya da sonuna rakam eklemekten
 * başka bir şey yapılamıyordu.
 *
 * Çözüm, metin taslağını sayıdan AYIRMAK. Alan her tuşta yazılanı olduğu gibi
 * tutar; yalnızca geçerli bir sayı çıktığında dışarı haber verilir. Boş alan,
 * yarım ondalık ("7.") ve virgüllü giriş ("7,5") artık ara durum olarak
 * yaşayabiliyor.
 */
export function AmountField({ value, unit, onCommit, disabled }: AmountFieldProps) {
  const { colors } = useTheme()
  const { t } = useLang()
  const [draft, setDraft] = useState(String(value))

  // Dışarıdan gelen değişiklik (yeniden hesapla, öğün değişti) taslağı tazeler.
  // Kullanıcının kendi yazdığı değer commit sonrası aynı sayıya döndüğü için
  // bu efekt onun yazdığını ezmiyor.
  useEffect(() => { setDraft(String(value)) }, [value])

  function handleChange(text: string) {
    setDraft(text)
    const parsed = parseFloat(text.replace(',', '.'))
    if (Number.isFinite(parsed) && parsed > 0) onCommit(parsed)
  }

  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing[2] }}>
      <Input
        value={draft}
        onChangeText={handleChange}
        onBlur={() => { if (!draft.trim()) setDraft(String(value)) }}
        keyboardType="decimal-pad"
        selectTextOnFocus
        editable={disabled !== true}
        containerStyle={{ width: 84 }}
        style={{ textAlign: 'right', paddingVertical: spacing[2] }}
      />
      <Text style={{ fontSize: fontSize.sm, color: colors.textMuted }}>
        {unit === 'adet' ? t.nut_unit_adet : unit === 'dilim' ? t.nut_unit_dilim : unit === 'porsiyon' ? t.nut_unit_porsiyon : unit}
      </Text>
    </View>
  )
}
