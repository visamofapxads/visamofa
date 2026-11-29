import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import PublicLayout from '../layouts/PublicLayout';
import StatisticsSection from '../components/StatisticsSection';
import { useSite } from '../context/SiteContext';

export default function StatisticsPage() {
  const { statistics } = useSite();

  const chartData = (statistics || []).map((s) => ({
    name: s.label,
    value: Number(s.value_numeric) || 0,
  }));

  return (
    <PublicLayout pageSlug="statistics">
      <div className="bg-navy-50 py-12 sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-navy-900 sm:text-4xl">
            Platform Statistics & Coverage
          </h1>
          <p className="mx-auto mt-3 max-w-2xl text-base text-navy-500">
            Transparent operational metrics configured by our platform administrators.
          </p>
        </div>
      </div>

      <StatisticsSection />

      {chartData.length > 0 && (
        <section className="bg-navy-50 py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card sm:p-8">
              <h2 className="font-display text-xl font-bold text-navy-900">
                Metric Overview
              </h2>
              <p className="mt-1 text-sm text-navy-500">
                Visual comparison of configured platform metrics.
              </p>
              <div className="mt-6 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '10px',
                        borderColor: '#CBD5E1',
                        fontSize: '13px',
                      }}
                    />
                    <Bar dataKey="value" fill="#4F46E5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </section>
      )}
    </PublicLayout>
  );
}
