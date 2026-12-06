import { useLifeSetup } from '@lifeos/shared'
import { supabase } from '@/src/lib/supabase'
import { BottomSheet } from '@/src/components/ui/BottomSheet'
import { useLang } from '@/src/contexts/LangContext'
import { LifeSetupForm } from './LifeSetupForm'

interface Props {
  visible: boolean
  /** Vazgeçildi: önceki sayfaya dön. */
  onClose: () => void
  /** Öneri uygulandı: tüm sayfalar kapanır. */
  onDone: () => void
  userId: string | null
  requirePro: (source?: string) => boolean
}

/** Hayat planımı kur: serbest metin, AI önerisi, tek onay ekranı, uygula. */
export function LifeSetupSheet({ visible, onClose, onDone, userId, requirePro }: Props) {
  const { t, lang } = useLang()
  const ls = useLifeSetup({ supabase, userId, lang, t, requirePro, onDone })

  function close() {
    if (ls.busy === 'apply') return
    ls.reset()
    onClose()
  }

  return (
    <BottomSheet visible={visible} onClose={close} title={t.setup_title} scrollable>
      <LifeSetupForm ls={ls} />
    </BottomSheet>
  )
}
