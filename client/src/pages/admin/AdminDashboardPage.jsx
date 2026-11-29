import { useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Clock,
  FileText,
  Globe,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import AdminLayout from '../../layouts/AdminLayout';
import api from '../../services/api';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.error || 'Failed to load dashboard metrics.'))
      .finally(() => setLoading(false));
  }, []);

  const overview = data?.overview || {};

  const cards = [
    { label: 'Total Visa Records', value: overview.totalRecords ?? 0, icon: FileText, tone: 'text-brand-blue bg-blue-50' },
    { label: 'Active Records', value: overview.activeRecords ?? 0, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'Expired Records', value: overview.expiredRecords ?? 0, icon: Clock, tone: 'text-red-600 bg-red-50' },
    { label: 'Total Verifications', value: overview.totalVerifications ?? 0, icon: Activity, tone: 'text-brand-purple bg-purple-50' },
    { label: 'Successful Verifications', value: overview.successfulVerifications ?? 0, icon: CheckCircle2, tone: 'text-emerald-600 bg-emerald-50' },
    { label: 'Failed Verifications', value: overview.failedVerifications ?? 0, icon: XCircle, tone: 'text-amber-600 bg-amber-50' },
    { label: 'Registered Countries', value: overview.totalCountries ?? 0, icon: Globe, tone: 'text-indigo-600 bg-indigo-50' },
  ];

  return (
    <AdminLayout title="Dashboard Overview">
      {error && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-navy-500">{card.label}</span>
                <div className={`rounded-lg p-2 ${card.tone}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-2xl font-extrabold text-navy-900">
                {loading ? '—' : card.value.toLocaleString()}
              </p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm lg:col-span-8">
          <h2 className="font-display text-base font-bold text-navy-900">
            14-Day Verification Activity
          </h2>
          <p className="text-xs text-navy-400">
            Successful vs. failed public verification attempts
          </p>
          <div className="mt-5 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data?.verificationTrend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="success"
                  name="Successful"
                  stroke="#16A34A"
                  fill="#DCFCE7"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="failed"
                  name="Failed"
                  stroke="#DC2626"
                  fill="#FEE2E2"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-navy-100 bg-white p-6 shadow-sm lg:col-span-4">
          <h2 className="font-display text-base font-bold text-navy-900">
            Record Status Distribution
          </h2>
          <p className="text-xs text-navy-400">Breakdown of all stored visa records</p>
          <div className="mt-5 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.statusBreakdown || []}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {(data?.statusBreakdown || []).map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            {(data?.statusBreakdown || []).map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-navy-600">
                  {item.name}: <strong>{item.value}</strong>
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
