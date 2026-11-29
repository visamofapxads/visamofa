import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ShieldCheck } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const FALLBACK_SLIDES = [
  {
    id: 'fallback-1',
    title: 'Instant International Visa Document Verification',
    description:
      'Verify visa records in seconds using your passport number and unique reference number. Access encrypted original PDF documents with confidence.',
    image_url:
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1800&q=80',
    cta_text: 'Verify Visa Now',
    cta_link: '/verify',
  },
  {
    id: 'fallback-2',
    title: 'Trusted Security for Travelers, Employers & Institutions',
    description:
      'Built with strict data protection, short-lived encrypted download links, and dual-credential matching to protect applicant privacy.',
    image_url:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=1800&q=80',
    cta_text: 'How Verification Works',
    cta_link: '/how-it-works',
  },
];

export default function HeroSlider() {
  const { slides } = useSite();
  const activeSlides = slides.length > 0 ? slides : FALLBACK_SLIDES;
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (activeSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [activeSlides.length]);

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  };

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % activeSlides.length);
  };

  const currentSlide = activeSlides[currentIndex] || activeSlides[0];

  return (
    <section className="relative overflow-hidden bg-navy-950" aria-label="Featured highlights">
      <div className="relative h-[440px] w-full sm:h-[500px] lg:h-[540px]">
        {activeSlides.map((slide, idx) => (
          <div
            key={slide.id || idx}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === currentIndex ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <img
              src={slide.image_url}
              alt={slide.title}
              className="h-full w-full object-cover"
              loading={idx === 0 ? 'eager' : 'lazy'}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-950/75 to-navy-900/45" />
          </div>
        ))}

        {/* Slide Content */}
        <div className="relative z-20 mx-auto flex h-full max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl text-white">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-sm">
              <ShieldCheck className="h-4 w-4 text-purple-300" />
              <span>Dual-Credential Encrypted Verification</span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-5xl">
              {currentSlide.title}
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {currentSlide.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              {currentSlide.cta_link?.startsWith('http') ? (
                <a
                  href={currentSlide.cta_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-blue-dark"
                >
                  {currentSlide.cta_text || 'Verify Visa Now'}
                </a>
              ) : (
                <Link
                  to={currentSlide.cta_link || '/verify'}
                  className="rounded-lg bg-brand-blue px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-blue-dark"
                >
                  {currentSlide.cta_text || 'Verify Visa Now'}
                </Link>
              )}

              <Link
                to="/how-it-works"
                className="rounded-lg border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                How It Works
              </Link>
            </div>
          </div>
        </div>

        {/* Previous / Next Controls */}
        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 z-30 -translate-y-1/2 rounded-full border border-white/20 bg-navy-950/50 p-2.5 text-white backdrop-blur-sm transition hover:bg-navy-900 sm:left-6"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 z-30 -translate-y-1/2 rounded-full border border-white/20 bg-navy-950/50 p-2.5 text-white backdrop-blur-sm transition hover:bg-navy-900 sm:right-6"
            >
              <ChevronRight className="h-5 w-5" />
            </button>

            {/* Pagination Indicators */}
            <div className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5">
              {activeSlides.map((slide, idx) => (
                <button
                  key={slide.id || idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-2.5 rounded-full transition-all ${
                    idx === currentIndex
                      ? 'w-8 bg-white'
                      : 'w-2.5 bg-white/45 hover:bg-white/75'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
