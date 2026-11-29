import { Star } from 'lucide-react';
import PublicLayout from '../layouts/PublicLayout';
import ReviewsSection from '../components/ReviewsSection';
import { useSite } from '../context/SiteContext';

export default function ReviewsPage() {
  const { testimonials } = useSite();

  return (
    <PublicLayout pageSlug="reviews">
      <div className="bg-white py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Customer & Partner Testimonials
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-navy-500">
            Verified experiences from travelers, HR teams, and organizations using our visa
            document verification service.
          </p>
        </div>
      </div>

      <ReviewsSection />

      {testimonials.length > 0 && (
        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-bold text-navy-900">All Published Reviews</h2>
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {testimonials.map((rev) => (
                <article
                  key={rev.id}
                  className="flex flex-col justify-between rounded-2xl border border-navy-100 bg-white p-6 shadow-card"
                >
                  <div>
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${
                            i < (rev.rating || 5)
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-navy-200'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-navy-600">
                      "{rev.review_text}"
                    </p>
                  </div>
                  <div className="mt-6 border-t border-navy-50 pt-4">
                    <p className="font-display text-sm font-bold text-navy-900">
                      {rev.customer_name}
                    </p>
                    <p className="text-xs text-navy-400">{rev.customer_country}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
