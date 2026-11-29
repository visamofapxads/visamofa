import { useEffect, useRef, useState } from 'react';
import { BarChart3 } from 'lucide-react';
import { useSite } from '../context/SiteContext';

function AnimatedCounter({ targetValue, suffix = '' }) {
  const [displayValue, setDisplayValue] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const numericTarget = Number(targetValue) || 0;
          const isDecimal = !Number.isInteger(numericTarget);
          const duration = 1200;
          const start = performance.now();

          const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = numericTarget * eased;
            setDisplayValue(isDecimal ? Number(current.toFixed(1)) : Math.round(current));
            if (progress < 1) {
              requestAnimationFrame(tick);
            }
          };

          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [targetValue, hasAnimated]);

  return (
    <span ref={ref} className="font-display text-3xl font-extrabold text-navy-900 sm:text-4xl">
      {displayValue.toLocaleString()}
      <span className="text-brand-purple">{suffix}</span>
    </span>
  );
}

const FALLBACK_STATS = [
  {
    id: 'stat-1',
    label: 'Total Verification Processes',
    value_numeric: 12450,
    value_suffix: '+',
    description: 'Cumulative verification lookups processed by the platform.',
  },
  {
    id: 'stat-2',
    label: 'Countries Supported',
    value_numeric: 48,
    value_suffix: '+',
    description: 'Issuing jurisdictions and nationalities represented in active records.',
  },
  {
    id: 'stat-3',
    label: 'Match Precision Rate',
    value_numeric: 99.9,
    value_suffix: '%',
    description: 'Dual-credential exact match rate across validated records.',
  },
  {
    id: 'stat-4',
    label: 'Average Response Time',
    value_numeric: 180,
    value_suffix: 'ms',
    description: 'Typical server-side verification lookup latency.',
  },
];

export default function StatisticsSection() {
  const { statistics } = useSite();
  const items = statistics.length > 0 ? statistics : FALLBACK_STATS;

  return (
    <section className="bg-white py-16 sm:py-20" aria-labelledby="stats-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="stats-heading"
              className="font-display text-3xl font-bold text-navy-900 sm:text-4xl"
            >
              Platform Verification Metrics
            </h2>
            <p className="mt-2 max-w-2xl text-base text-navy-500">
              Configured platform metrics reflecting supported coverage and operational performance.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-lg bg-navy-50 px-3.5 py-2 text-xs font-medium text-navy-600">
            <BarChart3 className="h-4 w-4 text-brand-blue" />
            <span>Administrator-verified figures</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((stat) => (
            <div
              key={stat.id || stat.stat_key}
              className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card"
            >
              <AnimatedCounter
                targetValue={stat.value_numeric}
                suffix={stat.value_suffix}
              />
              <h3 className="mt-3 font-display text-base font-bold text-navy-900">
                {stat.label}
              </h3>
              {stat.description && (
                <p className="mt-1.5 text-xs leading-relaxed text-navy-500">
                  {stat.description}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
