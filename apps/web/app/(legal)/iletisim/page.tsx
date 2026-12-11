/* eslint-disable react/no-unescaped-entities */
import type { Metadata } from 'next'
import { company } from '@/lib/company'
import { DetailList, LegalHeader, Section } from '../_components'

export const metadata: Metadata = { title: 'İletişim' }

export default function IletisimPage() {
  const rows = [
    { label: 'Ticari Ünvan', value: company.legalName },
    { label: 'Merkez Ofis', value: company.address },
    { label: 'Mersin Şube', value: company.branchAddress },
    { label: 'Telefon', value: company.phone },
    { label: 'E-posta', value: company.email },
    { label: 'Vergi Dairesi', value: company.taxOffice },
    { label: 'Vergi Kimlik No', value: company.taxNumber },
    { label: 'Mersis No', value: company.mersisNo },
    { label: 'KEP Adresi', value: company.kepAddress },
  ]

  return (
    <>
      <LegalHeader
        title="İletişim"
        subtitle="Bize aşağıdaki kanallardan ulaşabilirsiniz. Talep ve şikayetleriniz en geç 14 gün içinde yanıtlanır."
      />

      <DetailList rows={rows} />

      <Section title="Müşteri Hizmetleri">
        <p>
          LifeOS ({company.brandName}) hizmetleri <strong className="text-primary">{company.legalName}</strong>{' '}
          tarafından sunulmaktadır. Abonelik, ödeme, iptal ve iade işlemleriyle ilgili tüm sorularınız için
          yukarıdaki e-posta adresi üzerinden bize yazabilirsiniz.
        </p>
      </Section>
    </>
  )
}
