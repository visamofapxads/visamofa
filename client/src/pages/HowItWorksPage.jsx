import { Link } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import HowItWorksSection from '../components/HowItWorksSection';

const FAQS = [
  {
    q: 'Why are both Passport Number and Reference Number required?',
    a: 'Requiring both credentials prevents unauthorized record enumeration and ensures that only the document holder or an authorized party can retrieve a visa record.',
  },
  {
    q: 'Are the downloaded PDF documents altered or regenerated?',
    a: 'No. Our platform preserves the exact original PDF bytes uploaded by the administrator without modifying seals, barcodes, signatures, or watermarks.',
  },
  {
    q: 'How long is the PDF download link active?',
    a: 'For security, generated download links expire automatically after 120 seconds. You can re-verify at any time if you need a fresh link.',
  },
];

export default function HowItWorksPage() {
  return (
    <PublicLayout pageSlug="how-it-works">
      <div className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            How Our Verification Process Works
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-navy-500">
            A transparent, encrypted workflow designed to validate credentials and deliver original
            visa PDFs safely.
          </p>
        </div>
      </div>

      <HowItWorksSection />

      <section className="bg-white py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold text-navy-900">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 space-y-4">
            {FAQS.map((item) => (
              <div
                key={item.q}
                className="rounded-xl border border-navy-100 bg-navy-50/40 p-5"
              >
                <h3 className="font-display text-base font-bold text-navy-900">{item.q}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">{item.a}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link
              to="/verify"
              className="inline-flex items-center justify-center rounded-xl bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-blue-dark"
            >
              Start Verification Now
            </Link>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
