import { ShieldCheck, Info } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import VisaVerificationCard from '../components/VisaVerificationCard';

export default function VerifyVisaPage() {
  return (
    <PublicLayout pageSlug="verify">
      <section className="bg-navy-50 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-blue to-brand-purple text-white shadow-sm">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Visa Document Verification
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-navy-500">
            Verify the status of an issued visa record and retrieve the original PDF document using
            your passport number and assigned reference number.
          </p>
        </div>

        <div className="mt-10 px-4 sm:px-6 lg:px-8">
          <VisaVerificationCard />
        </div>

        <div className="mx-auto mt-10 max-w-2xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-start gap-3 rounded-xl border border-navy-200 bg-white p-5 text-sm text-navy-600 shadow-sm">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-brand-blue" />
            <div>
              <p className="font-semibold text-navy-900">Verification Guidelines</p>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-navy-500">
                <li>Enter your passport number exactly as printed on your travel document.</li>
                <li>Enter the unique reference number assigned to your visa application.</li>
                <li>Download links are valid for a limited time for your security.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
