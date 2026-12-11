import type { Metadata } from 'next'

import { company } from '@/lib/company'

import { Field, LegalHeader, Section } from '../../(legal)/_components'

export const metadata: Metadata = {
  title: 'LifeOS Account and Data Deletion',
  description: 'Steps to permanently delete your LifeOS account and the data associated with it.',
}

// (legal)/hesap-silme sayfasının çevirisi. Menü adları uygulamanın İngilizce arayüzündekiyle aynı.
export default function AccountDeletionPage() {
  return (
    <>
      <LegalHeader
        title="LifeOS Account and Data Deletion"
        subtitle="You can permanently delete your account and the personal data associated with LifeOS."
        updatedLabel="Last updated"
      />
      <Section title="Deleting in the app">
        <ol className="ml-5 list-decimal space-y-2">
          <li>Sign in to your account in the LifeOS mobile app.</li>
          <li>Open the <strong className="text-primary">Profile</strong> tab.</li>
          <li>Go to the <strong className="text-primary">Account & Privacy</strong> section.</li>
          <li>Tap <strong className="text-danger">Permanently delete account</strong> and complete the two-step confirmation.</li>
        </ol>
      </Section>
      <Section title="Deleting from the web dashboard">
        <ol className="ml-5 list-decimal space-y-2">
          <li>Sign in to your account at lifeos.tr.</li>
          <li>On the <strong className="text-primary">Settings</strong> page, open the <strong className="text-primary">Security</strong> tab.</li>
          <li>In the <strong className="text-danger">Delete account permanently</strong> section, type the confirmation word and press the delete button.</li>
        </ol>
      </Section>
      <Section title="If you cannot access the app">
        <p>Send an email from your registered email address to <Field value={company.email} /> with the subject “LifeOS account deletion request”. For your security, we may need to verify that you own the account.</p>
      </Section>
      <Section title="Deleted data">
        <p>When the account is deleted, your profile, tasks, plans, time blocks, nutrition and workout records, notification preferences and subscription mappings are deleted.</p>
        <p>Invoice or transaction records that must be kept because of legal obligations may be held separately and with restricted access, only for the period set out in the relevant legislation.</p>
      </Section>
      <Section title="Processing time">
        <p>Deletion started in the app begins immediately. Requests sent by email are concluded within 30 days at the latest after identity verification.</p>
      </Section>
    </>
  )
}
