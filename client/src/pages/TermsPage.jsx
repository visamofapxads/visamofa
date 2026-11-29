import PublicLayout from '../layouts/PublicLayout';
import { useSite } from '../context/SiteContext';

export default function TermsPage() {
  const { settings } = useSite();

  return (
    <PublicLayout pageSlug="terms">
      <div className="bg-navy-50 py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Terms & Conditions
          </h1>
          <p className="mt-2 text-sm text-navy-500">
            Effective Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      <article className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-sm leading-relaxed text-navy-600 sm:px-6 lg:px-8">
        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">1. Scope of Service</h2>
          <p className="mt-2">
            {settings.company_name} provides an independent visa record verification and original
            document retrieval portal. Unless explicitly stated, this platform is not a government
            portal or official diplomatic mission.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">2. Authorized Use</h2>
          <p className="mt-2">
            Users may only verify records for which they are the rightful holder or have explicit
            authorization from the visa holder. Automated scraping, credential enumeration, or
            rate-limit circumvention is strictly prohibited.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">3. Document Integrity</h2>
          <p className="mt-2">
            Original visa PDF documents retrieved through this portal are preserved without
            alteration. Users are responsible for safeguarding downloaded documents once retrieved.
          </p>
        </section>

        <section>
          <h2 className="font-display text-lg font-bold text-navy-900">4. Support</h2>
          <p className="mt-2">
            Questions regarding these terms may be directed to{' '}
            <span className="font-medium text-navy-900">{settings.contact_email}</span>.
          </p>
        </section>
      </article>
    </PublicLayout>
  );
}
