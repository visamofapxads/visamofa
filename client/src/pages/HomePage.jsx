import { Link } from 'react-router-dom';
import { FileCheck2, LockKeyhole, ShieldAlert } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import HeroSlider from '../components/HeroSlider';
import VisaVerificationCard from '../components/VisaVerificationCard';
import HowItWorksSection from '../components/HowItWorksSection';
import StatisticsSection from '../components/StatisticsSection';
import ReviewsSection from '../components/ReviewsSection';

export default function HomePage() {
  return (
    <PublicLayout pageSlug="home">
      <HeroSlider />

      {/* Main Verification Card Section */}
      <section className="relative z-30 -mt-12 px-4 pb-16 sm:-mt-16 sm:px-6 lg:px-8">
        <VisaVerificationCard />
      </section>

      <HowItWorksSection />
      <StatisticsSection />
      <ReviewsSection />

      {/* Security & Original Document Integrity Band */}
      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-navy-100 bg-gradient-to-br from-navy-900 via-navy-950 to-navy-900 p-8 text-white shadow-elevated sm:p-12">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              <div className="lg:col-span-1">
                <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                  Built for Document Integrity
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Every verification request is protected by strict dual-credential matching and
                  isolated private storage.
                </p>
                <Link
                  to="/contact"
                  className="mt-6 inline-block rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-navy-900 transition hover:bg-slate-100"
                >
                  Contact Support
                </Link>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-2">
                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <LockKeyhole className="h-6 w-6 text-purple-300" />
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    Dual-Key Matching
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    Records are never returned from a single field. Both passport and reference numbers must match.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <FileCheck2 className="h-6 w-6 text-blue-300" />
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    Untouched Original PDFs
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    Uploaded visa documents are preserved byte-for-byte with SHA-256 verification.
                  </p>
                </div>

                <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
                  <ShieldAlert className="h-6 w-6 text-emerald-300" />
                  <h3 className="mt-3 font-display text-base font-bold text-white">
                    Expiring Signed Links
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    Private storage buckets never expose permanent URLs; download links expire automatically.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
