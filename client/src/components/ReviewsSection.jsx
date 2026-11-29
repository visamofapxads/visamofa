import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useSite } from '../context/SiteContext';

const FALLBACK_REVIEWS = [
  {
    id: 'rev-1',
    customer_name: 'Tariq Al-Mansoor',
    customer_country: 'Saudi Arabia',
    review_text:
      'Retrieving our employee visa document took less than five seconds. The dual-credential check gives our HR team real peace of mind.',
    rating: 5,
  },
  {
    id: 'rev-2',
    customer_name: 'Elena Petrova',
    customer_country: 'Germany',
    review_text:
      'Clean interface and immediate PDF download. We use it regularly to confirm travel documentation before onboarding.',
    rating: 5,
  },
  {
    id: 'rev-3',
    customer_name: 'Marcus Chen',
    customer_country: 'Singapore',
    review_text:
      'Having the untouched original PDF available via a secure, expiring link is exactly what our compliance department needed.',
    rating: 5,
  },
  {
    id: 'rev-4',
    customer_name: 'Fatima Zahra',
    customer_country: 'Morocco',
    review_text:
      'Simple, clear, and works seamlessly on mobile when checking visa status at the airport.',
    rating: 5,
  },
];

function ReviewCard({ review }) {
  const initials = String(review.customer_name || 'U')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="flex w-[320px] shrink-0 flex-col justify-between rounded-2xl border border-navy-100 bg-white p-6 shadow-card sm:w-[360px]">
      <div>
        <div className="flex items-center gap-1 text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className={`h-4 w-4 ${i < (review.rating || 5) ? 'fill-amber-400 text-amber-400' : 'text-navy-200'}`}
            />
          ))}
        </div>
        <p className="mt-4 text-sm leading-relaxed text-navy-600">"{review.review_text}"</p>
      </div>

      <div className="mt-6 flex items-center gap-3 border-t border-navy-50 pt-4">
        {review.customer_image_url ? (
          <img
            src={review.customer_image_url}
            alt={review.customer_name}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-brand-purple font-display text-xs font-bold text-white">
            {initials}
          </div>
        )}
        <div>
          <p className="font-display text-sm font-bold text-navy-900">{review.customer_name}</p>
          <p className="text-xs text-navy-400">{review.customer_country}</p>
        </div>
      </div>
    </article>
  );
}

export default function ReviewsSection() {
  const { testimonials, settings } = useSite();
  const scrollRef = useRef(null);
  const items = testimonials.length > 0 ? testimonials : FALLBACK_REVIEWS;
  const duration = `${settings.reviews_scroll_speed || 35}s`;
  const directionClass =
    settings.reviews_scroll_direction === 'right' ? 'animate-marquee-right' : 'animate-marquee-left';

  const scrollByAmount = (delta) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
    }
  };

  return (
    <section className="overflow-hidden bg-navy-50 py-16 sm:py-20" aria-labelledby="reviews-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="reviews-heading"
              className="font-display text-3xl font-bold text-navy-900 sm:text-4xl"
            >
              Client & Partner Reviews
            </h2>
            <p className="mt-2 max-w-xl text-base text-navy-500">
              Feedback from travelers, HR teams, and international compliance officers using our platform.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollByAmount(-380)}
              aria-label="Scroll reviews left"
              className="rounded-lg border border-navy-200 bg-white p-2.5 text-navy-700 shadow-sm transition hover:bg-navy-50"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount(380)}
              aria-label="Scroll reviews right"
              className="rounded-lg border border-navy-200 bg-white p-2.5 text-navy-700 shadow-sm transition hover:bg-navy-50"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Auto-Scrolling Marquee (Pauses on Hover) */}
      <div
        ref={scrollRef}
        className="marquee-container mt-10 overflow-x-auto pb-4 scrollbar-none"
        style={{ '--marquee-duration': duration }}
      >
        <div className={`marquee-track flex w-max gap-6 px-4 ${directionClass}`}>
          {[...items, ...items].map((rev, idx) => (
            <ReviewCard key={`${rev.id || idx}-${idx}`} review={rev} />
          ))}
        </div>
      </div>
    </section>
  );
}
