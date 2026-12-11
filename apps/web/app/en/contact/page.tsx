import type { Metadata } from 'next'

import { company } from '@/lib/company'

import { DetailList, LegalHeader, Section } from '../../(legal)/_components'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Contact details and customer service for LifeOS.',
}

// (legal)/iletisim sayfasının çevirisi.
export default function ContactPage() {
  const rows = [
    { label: 'Registered Company Name', value: company.legalName },
    { label: 'Head Office', value: company.address },
    { label: 'Mersin Branch', value: company.branchAddress },
    { label: 'Phone', value: company.phone },
    { label: 'Email', value: company.email },
    { label: 'Tax Office', value: company.taxOffice },
    { label: 'Tax ID No.', value: company.taxNumber },
    { label: 'MERSIS No.', value: company.mersisNo },
    { label: 'Registered Email (KEP)', value: company.kepAddress },
  ]

  return (
    <>
      <LegalHeader
        title="Contact"
        subtitle="You can reach us through the channels below. Requests and complaints are answered within 14 days at the latest."
        updatedLabel="Last updated"
      />

      <DetailList rows={rows} />

      <Section title="Customer Service">
        <p>
          {company.brandName} services are provided by{' '}
          <strong className="text-primary">{company.legalName}</strong>. For any questions about subscriptions,
          payments, cancellations and refunds, you can write to us at the email address above.
        </p>
      </Section>
    </>
  )
}
