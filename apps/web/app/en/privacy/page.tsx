import type { Metadata } from 'next'
import Link from 'next/link'

import { company } from '@/lib/company'

import { Field, LegalHeader, Section } from '../../(legal)/_components'

export const metadata: Metadata = {
  title: 'Privacy Policy & KVKK',
  description: 'How LifeOS processes, shares, stores and deletes your personal data.',
}

// (legal)/gizlilik-kvkk sayfasının çevirisi; biri değişince öteki de güncellenir.
export default function PrivacyPage() {
  return (
    <>
      <LegalHeader
        title="Privacy Policy & KVKK Information Notice"
        subtitle="Prepared under the Turkish Personal Data Protection Law (KVKK, No. 6698)."
        updatedLabel="Last updated"
      />

      <Section title="1. Data Controller">
        <p>
          Your personal data is processed by <strong className="text-primary">{company.legalName}</strong>,
          acting as the data controller, within the scope described below.
        </p>
        <ul className="ml-4 list-disc space-y-1">
          <li>Address: <Field value={company.address} /></li>
          <li>Email: <Field value={company.email} /></li>
        </ul>
      </Section>

      <Section title="2. Personal Data We Process">
        <ul className="ml-4 list-disc space-y-1">
          <li><strong className="text-primary">Identity & contact:</strong> first and last name, email address</li>
          <li><strong className="text-primary">Usage data:</strong> tasks, plans, nutrition and workout records</li>
          <li><strong className="text-primary">Health and fitness data:</strong> summaries of steps, distance, active energy, exercise, workouts, sleep and heart rate, obtained from Apple Health or Health Connect with your explicit permission</li>
          <li><strong className="text-primary">Transaction data:</strong> subscription status, payment transaction records</li>
          <li><strong className="text-primary">Technical data:</strong> IP address, device and browser information, cookies</li>
        </ul>
        <p>
          Card details are <strong className="text-primary">neither seen nor stored</strong> by us. Subscriptions
          in the mobile app are purchased through the Apple App Store or Google Play, and the store processes
          the payment; subscription status is verified through RevenueCat. Payments on the web are processed
          through the PCI-DSS compliant PayTR infrastructure.
        </p>
      </Section>

      <Section title="3. Purposes of Processing">
        <ul className="ml-4 list-disc space-y-1">
          <li>Providing the service, and creating and managing your account</li>
          <li>Carrying out subscription and payment transactions</li>
          <li>Responding to customer support requests</li>
          <li>Fulfilling legal obligations and ensuring the security of the service</li>
        </ul>
      </Section>

      <Section title="4. Data Transfers">
        <p>
          Your data is shared only with the service providers needed to deliver the service: the payment
          and subscription infrastructure (Apple App Store, Google Play, RevenueCat, PayTR), the cloud
          infrastructure provider (Supabase) and the artificial intelligence
          providers named below. These transfers are made in accordance with Articles 8 and 9 of the KVKK.
        </p>
        <p>
          <strong className="text-primary">Artificial intelligence providers:</strong> When you use an AI
          feature (for example meal text parsing, task prioritization, or a daily plan or workout suggestion),
          only the content needed for that operation (the text you enter and the related task, plan, nutrition
          or workout information) is processed on the infrastructure of Anthropic PBC (Claude) or Google LLC
          (Gemini API). Which provider is used depends on the feature. Raw health data is not sent to these
          providers. Both providers are used under paid commercial API terms; under those terms, the content
          sent is not used to train the providers&apos; models and may be retained only for a limited period
          for the purpose of preventing abuse. The servers of these providers are located outside Türkiye (in
          the USA and other countries).
        </p>
      </Section>

      <Section title="5. Apple Health and Health Connect Data">
        <p>
          LifeOS accesses health data only when you start the connection and give your approval on the system
          permission screen. Access is read-only; LifeOS does not write health data to Apple Health or Health
          Connect.
        </p>
        <p>
          Raw health samples stay on your device. To provide the daily health summary, goal progress,
          activity-based calorie budget, weekly insights and recovery signals, LifeOS stores only daily
          aggregated values, linked to your account, on the Supabase infrastructure. This data is not used for
          advertising, marketing or the sale of data, and is deleted together with your other account data when
          you delete your account.
        </p>
      </Section>

      <Section title="6. Cookies">
        <p>
          The site uses cookies that are necessary for session management and core functionality. You can
          manage cookies in your browser settings; however, the service may not work properly if essential
          cookies are disabled.
        </p>
      </Section>

      <Section title="7. Your Rights (KVKK Article 11)">
        <p>You have the following rights regarding your personal data:</p>
        <ul className="ml-4 list-disc space-y-1">
          <li>To learn whether your data is processed and to request information</li>
          <li>To learn the purpose of processing and whether the data is used in line with that purpose</li>
          <li>To request correction if the data has been processed incompletely or incorrectly</li>
          <li>To request its deletion or destruction</li>
          <li>To request restriction of processing and compensation for damage</li>
        </ul>
        <p>
          You can send your requests to <Field value={company.email} />. Requests are concluded within 30 days
          at the latest.
        </p>
      </Section>

      <Section title="8. Guest Use">
        <p>
          When you use the app without opening an account, it creates an anonymous identity for you that does
          not ask for an email address or a name. The data you enter during this time (tasks, plans, meals,
          workouts) is stored on our servers, just as it is when you use an account. If you do not open the app
          at all for 30 days, the anonymous identity and all data linked to it are permanently deleted. When you
          create an account, the same data is linked to your account under the same identity; nothing is moved
          or copied.
        </p>
      </Section>

      <Section title="9. Account and Data Deletion">
        <p>
          You can permanently delete your LifeOS account in the mobile app under{' '}
          <strong className="text-primary">Profile → Account & Privacy</strong>. If you cannot access the app,
          you can use the alternative request method on the{' '}
          <Link href="/en/account-deletion" className="font-semibold text-accent hover:text-accent">account deletion page</Link>.
        </p>
      </Section>
    </>
  )
}
