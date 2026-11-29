import PublicLayout from '../layouts/PublicLayout';
import { useSite } from '../context/SiteContext';

export default function PrivacyPolicyPage() {
  const { settings } = useSite();

  return (
    <PublicLayout pageSlug="privacy-policy">
      <div className="bg-navy-50 py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-sm text-navy-500">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-navy-600 sm:px-6 lg:px-8">
        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">1. Information We Process</h2>
          <p className="mt-2">
            {settings.company_name} processes passport numbers, visa reference numbers, and
            associated visa documents solely for authorized verification and document retrieval.
            Public visitors must provide both a matching passport number and reference number to
            verify a record.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">
            2. Security & Document Storage
          </h2>
          <p className="mt-2">
            Original visa PDF documents are stored in private, access-controlled cloud storage.
            Documents are never exposed via permanent public URLs; verified requests receive a
            short-lived, cryptographically signed download link that expires automatically.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">
            3. Privacy-Safe Verification Logs
          </h2>
          <p className="mt-2">
            To protect against brute-force enumeration and unauthorized access, verification
            attempts are rate-limited and logged using masked passport identifiers and one-way
            hashed network metadata.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">4. Contact</h2>
          <p className="mt-2">
            For data access or removal inquiries, please contact us at{' '}
            <span className="font-medium text-navy-900">{settings.contact_email}</span>.
          </p>
        </section>
      </article>
    </PublicLayout>
  );
}
