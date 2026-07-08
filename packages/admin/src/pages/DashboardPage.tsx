import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardShell from '../components/layout/DashboardShell';
import { useAuthStore } from '../store/auth';
import apiClient from '../api/client';
import {
  Users, Calendar, FlaskConical, Receipt, BedDouble, Package,
  TrendingUp, AlertTriangle, Activity, Stethoscope, UserPlus, ArrowUp, ArrowDown,
} from 'lucide-react';

interface DashboardStats {
  totalPatients: number;
  patientsToday: number;
  appointmentsToday: number;
  pendingLabTests: number;
  revenueToday: number;
  bedOccupancy: { total: number; occupied: number; available: number };
  activeAdmissions: number;
  lowStockItems: number;
}

interface ChartDataPoint {
  label: string;
  value: number;
}

interface DoctorPerformance {
  name: string;
  consultations: number;
  revenue: number;
}

function BarChart({ data, colorFrom = '#3B82F6', colorTo = '#60A5FA', height = 160 }: { data: ChartDataPoint[]; colorFrom?: string; colorTo?: string; height?: number }) {
  const items = Array.isArray(data) ? data : [];
  const max = Math.max(...items.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-2 px-2" style={{ height }}>
      {items.length === 0 && <p className="text-gray-500 text-sm w-full text-center self-center">No data available</p>}
      {items.map((d, i) => {
        const h = Math.max(8, (d.value / max) * 100);
        return (
          <div key={d.label} className="flex-1 flex flex-col items-center justify-end h-full">
            <span className="text-xs text-gray-400 mb-1">{d.value > 999 ? `₹${Math.round(d.value / 1000)}k` : d.value}</span>
            <div
              className="w-full rounded-t transition-all"
              style={{ height: `${h}%`, background: `linear-gradient(to top, ${colorFrom}, ${colorTo})` }}
            />
            <span className="text-xs text-gray-500 mt-1 truncate w-full text-center">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function DonutChart({ data, size = 140 }: { data: { label: string; value: number; color: string }[]; size?: number }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  let cumulative = 0;
  const slices = data.map(d => {
    const start = cumulative;
    cumulative += (d.value / total) * 360;
    return { ...d, start, end: cumulative };
  });
  return (
    <div className="flex items-center gap-6">
      <svg width={size} height={size} viewBox="0 0 36 36" className="flex-shrink-0">
        {slices.map(s => {
          const startAngle = (s.start - 90) * Math.PI / 180;
          const endAngle = (s.end - 90) * Math.PI / 180;
          const r = 15.9;
          const cx = 18, cy = 18;
          const x1 = cx + r * Math.cos(startAngle);
          const y1 = cy + r * Math.sin(startAngle);
          const x2 = cx + r * Math.cos(endAngle);
          const y2 = cy + r * Math.sin(endAngle);
          const large = s.end - s.start > 180 ? 1 : 0;
          return (
            <path key={s.label} d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`} fill={s.color} stroke="rgba(10,14,23,0.8)" strokeWidth="1" />
          );
        })}
        <circle cx="18" cy="18" r="10" fill="rgba(10,14,23,0.6)" />
        <text x="18" y="17" textAnchor="middle" fill="white" fontSize="4" fontWeight="bold">{total}</text>
        <text x="18" y="22" textAnchor="middle" fill="#9CA3AF" fontSize="2.5">total</text>
      </svg>
      <div className="space-y-1.5">
        {data.map(d => (
          <div key={d.label} className="flex items-center gap-2 text-xs">
            <span className="w-2.5 h-2.5 rounded-sm flex-shrink-0" style={{ background: d.color }} />
            <span className="text-gray-400">{d.label}</span>
            <span className="text-white font-medium">{d.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const token = useAuthStore((s) => s.token);
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dateRange, setDateRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [revenueTrend, setRevenueTrend] = useState<ChartDataPoint[]>([]);
  const [appointmentTrend, setAppointmentTrend] = useState<ChartDataPoint[]>([]);
  const [doctorPerformance, setDoctorPerformance] = useState<DoctorPerformance[]>([]);
  const [referralSources, setReferralSources] = useState<{ label: string; value: number; color: string }[]>([]);
  const [chartLoading, setChartLoading] = useState(true);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }

    const fetchDashboard = async () => {
      try {
        const res = await apiClient.get('/reports/dashboard');
        if (res.data.success) {
          setStats(res.data.data);
        }
      } catch (err: any) {
        if (err.response?.status === 401) {
          navigate('/login');
        } else {
          setError('Failed to load dashboard data');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [token, navigate]);

  useEffect(() => {
    const fetchCharts = async () => {
      setChartLoading(true);
      try {
        const [revRes, appRes, docRes, refRes] = await Promise.allSettled([
          apiClient.get(`/reports/revenue?range=${dateRange}`),
          apiClient.get(`/reports/appointment-trends?range=${dateRange}`),
          apiClient.get('/reports/doctor-performance'),
          apiClient.get('/reports/referrals'),
        ]);

        if (revRes.status === 'fulfilled' && revRes.value.data?.success) {
          setRevenueTrend(revRes.value.data.data || []);
        }
        if (appRes.status === 'fulfilled' && appRes.value.data?.success) {
          setAppointmentTrend(appRes.value.data.data || []);
        }
        if (docRes.status === 'fulfilled' && docRes.value.data?.success) {
          setDoctorPerformance(docRes.value.data.data || []);
        }
        if (refRes.status === 'fulfilled' && refRes.value.data?.success) {
          const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];
          setReferralSources((refRes.value.data.data || []).map((d: any, i: number) => ({ ...d, color: colors[i % colors.length] })));
        }
      } catch {}
      finally { setChartLoading(false); }
    };

    if (!loading) fetchCharts();
  }, [dateRange, loading]);

  if (loading) {
    return (
      <DashboardShell>
        <div className="flex items-center justify-center h-64">
          <div className="text-gray-400 text-lg">Loading dashboard...</div>
        </div>
      </DashboardShell>
    );
  }

  if (error) {
    return (
      <DashboardShell>
        <div className="flex items-center justify-center h-64">
          <div className="text-red-400">{error}</div>
        </div>
      </DashboardShell>
    );
  }

  const statCards = [
    { label: 'Total Patients', value: stats?.totalPatients ?? 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', change: stats?.patientsToday ?? 0, changeLabel: 'today' },
    { label: "Today's Appointments", value: stats?.appointmentsToday ?? 0, icon: Calendar, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { label: 'Pending Lab Tests', value: stats?.pendingLabTests ?? 0, icon: FlaskConical, color: 'text-amber-400', bg: 'bg-amber-500/10' },
    { label: 'Revenue Today', value: `₹${(stats?.revenueToday ?? 0).toLocaleString()}`, icon: Receipt, color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'Bed Occupancy', value: stats ? `${stats.bedOccupancy.occupied}/${stats.bedOccupancy.total}` : '0/0', icon: BedDouble, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
    { label: 'Low Stock Items', value: stats?.lowStockItems ?? 0, icon: Package, color: 'text-red-400', bg: 'bg-red-500/10' },
  ];

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Overview of your hospital operations</p>
        </div>

        {/* Stat Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.label}
                className="glass-light rounded-xl p-5 border border-glass-border hover:border-gray-600 transition-all"
              >
                <div className="flex items-start justify-between">
                  <div className={`${card.bg} p-3 rounded-lg`}>
                    <Icon className={`w-5 h-5 ${card.color}`} />
                  </div>
                  {'changeLabel' in card && card.change ? (
                    <span className="flex items-center gap-0.5 text-xs text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded-full">
                      <ArrowUp className="w-3 h-3" />+{card.change} {card.changeLabel}
                    </span>
                  ) : null}
                </div>
                <div className="mt-4">
                  <p className="text-gray-400 text-sm">{card.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Analytics Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Revenue Trend */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2"><TrendingUp className="w-5 h-5 text-blue-400" />Revenue Trend</h2>
              <div className="flex gap-1">
                {(['7d', '30d', '90d'] as const).map(r => (
                  <button key={r} onClick={() => setDateRange(r)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors ${dateRange === r ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white'}`}>
                    {r}
                  </button>
                ))}
              </div>
            </div>
            {chartLoading ? <div className="flex items-center justify-center h-40"><div className="text-gray-500 text-sm">Loading chart...</div></div>
            : <BarChart data={revenueTrend} colorFrom="#3B82F6" colorTo="#60A5FA" />}
          </div>

          {/* Appointment Trends */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2"><Calendar className="w-5 h-5 text-emerald-400" />Appointment Trends</h2>
            </div>
            {chartLoading ? <div className="flex items-center justify-center h-40"><div className="text-gray-500 text-sm">Loading chart...</div></div>
            : <BarChart data={appointmentTrend} colorFrom="#10B981" colorTo="#34D399" />}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Doctor Performance */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4"><Stethoscope className="w-5 h-5 text-purple-400" />Top Doctors</h2>
            {chartLoading ? <div className="flex items-center justify-center h-40"><div className="text-gray-500 text-sm">Loading...</div></div>
            : doctorPerformance.length === 0 ? <p className="text-gray-500 text-sm text-center py-8">No data available</p>
            : (
              <div className="space-y-3">
                {doctorPerformance.slice(0, 5).map((d, i) => (
                  <div key={d.name} className="flex items-center gap-3">
                    <span className="text-xs text-gray-500 w-5">{i + 1}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1"><span className="text-sm text-white">{d.name}</span><span className="text-xs text-gray-400">{d.consultations} consults</span></div>
                      <div className="h-1.5 bg-deep rounded-full overflow-hidden">
                        <div className="h-full bg-purple-500 rounded-full transition-all" style={{ width: `${(d.consultations / Math.max(...doctorPerformance.map(x => x.consultations), 1)) * 100}%` }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Referral Sources */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4"><UserPlus className="w-5 h-5 text-pink-400" />Referral Sources</h2>
            {chartLoading ? <div className="flex items-center justify-center h-40"><div className="text-gray-500 text-sm">Loading...</div></div>
            : referralSources.length === 0 ? <p className="text-gray-500 text-sm text-center py-8">No data available</p>
            : <DonutChart data={referralSources} />}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="glass-light rounded-xl p-5 border border-glass-border">
          <h2 className="text-lg font-semibold text-white mb-4">Quick Actions</h2>
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Register Patient', action: () => navigate('/patients') },
              { label: 'New Appointment', action: () => navigate('/appointments') },
              { label: 'Create Invoice', action: () => navigate('/billing') },
              { label: 'Admit Patient', action: () => navigate('/admissions') },
              { label: 'Order Lab Test', action: () => navigate('/lab') },
              { label: 'View Reports', action: () => navigate('/reports') },
            ].map((qa) => (
              <button
                key={qa.label}
                onClick={qa.action}
                className="px-4 py-2 bg-blue-600/10 border border-blue-500/30 text-blue-400 rounded-lg text-sm hover:bg-blue-600/20 transition-colors"
              >
                {qa.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
