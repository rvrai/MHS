import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { BarChart3, DollarSign, Users, Calendar, TrendingUp, Download } from 'lucide-react';

interface BarData { label: string; value: number; }
interface DoctorPerf { name: string; consultations: number; }

function BarChart({ data, maxHeight = 120, color = 'bg-blue-500' }: { data: BarData[]; maxHeight?: number; color?: string }) {
  const maxVal = Math.max(...data.map(d => d.value), 1);
  return (
    <div className="flex items-end gap-1 h-32 px-1">
      {data.map((d, i) => {
        const h = Math.max(4, (d.value / maxVal) * maxHeight);
        return (
          <div key={i} className="flex-1 flex flex-col items-center justify-end h-full">
            <span className="text-xs text-gray-500 mb-1">{d.value}</span>
            <div className={`w-full rounded-t ${color} transition-all`} style={{ height: `${h}px`, opacity: 0.85 }} />
            <span className="text-xs text-gray-600 mt-1 truncate w-full text-center">{d.label}</span>
          </div>
        );
      })}
    </div>
  );
}

function DonutChart({ data, total }: { data: BarData[]; total: number }) {
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#F97316'];
  let cumulative = 0;
  const segments = data.map((d, i) => {
    const start = cumulative;
    cumulative += (d.value / total) * 360;
    return { ...d, start, end: cumulative, color: colors[i % colors.length] };
  });
  const radius = 40; const circumference = 2 * Math.PI * radius;
  return (
    <div className="flex items-center gap-4">
      <svg width="120" height="120" viewBox="0 0 120 120">
        {segments.map((s, i) => {
          const startAngle = (s.start - 90) * Math.PI / 180;
          const endAngle = (s.end - 90) * Math.PI / 180;
          const x1 = 60 + radius * Math.cos(startAngle);
          const y1 = 60 + radius * Math.sin(startAngle);
          const x2 = 60 + radius * Math.cos(endAngle);
          const y2 = 60 + radius * Math.sin(endAngle);
          const large = s.end - s.start > 180 ? 1 : 0;
          return <path key={i} d={`M 60 60 L ${x1} ${y1} A ${radius} ${radius} 0 ${large} 1 ${x2} ${y2} Z`} fill={s.color} opacity={0.85} />;
        })}
        <circle cx="60" cy="60" r="24" fill="#0F1420" />
        <text x="60" y="56" textAnchor="middle" fill="white" fontSize="11" fontWeight="bold">{total}</text>
        <text x="60" y="68" textAnchor="middle" fill="#94A3B8" fontSize="8">total</text>
      </svg>
      <div className="space-y-1">{data.slice(0, 6).map((d, i) => <div key={i} className="flex items-center gap-2 text-xs"><span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: colors[i] }} /> <span className="text-gray-400">{d.label}</span><span className="text-white ml-auto">{d.value}</span></div>)}</div>
    </div>
  );
}

export default function ReportsPage() {
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('30d');
  const [revenue, setRevenue] = useState<BarData[]>([]);
  const [doctorPerf, setDoctorPerf] = useState<DoctorPerf[]>([]);
  const [referrals, setReferrals] = useState<BarData[]>([]);
  const [apptTrend, setApptTrend] = useState<BarData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { loadAll(); }, [range]);

  const loadAll = async () => {
    setLoading(true); setError(null);
    try {
      const [rev, perf, refs, appts] = await Promise.all([
        apiClient.get('/reports/revenue'),
        apiClient.get('/reports/doctor-performance'),
        apiClient.get('/reports/referrals'),
        apiClient.get('/reports/appointment-trends'),
      ]);
      if (rev.data.success && rev.data.data) {
        const monthly = rev.data.data.monthly || {};
        setRevenue(Object.entries(monthly).map(([k, v]) => ({ label: k, value: v as number })));
      }
      if (perf.data.success && perf.data.data) {
        setDoctorPerf((perf.data.data as DoctorPerf[]).slice(0, 6));
      }
      if (refs.data.success && refs.data.data) {
        const refData = refs.data.data || {};
        setReferrals(Object.entries(refData).map(([k, v]) => ({ label: k, value: v as number })));
      }
      if (appts.data.success && appts.data.data) {
        const trend = appts.data.data || {};
        setApptTrend(Object.entries(trend).slice(-14).map(([k, v]) => ({ label: k, value: v as number })));
      }
    } catch { setError('Failed to load reports'); }
    finally { setLoading(false); }
  };

  const totalRevenue = revenue.reduce((s, d) => s + d.value, 0);
  const totalAppts = apptTrend.reduce((s, d) => s + d.value, 0);
  const totalDoctors = doctorPerf.length;

  if (loading) return <DashboardShell><div className="text-gray-400 text-center py-12">Loading reports...</div></DashboardShell>;
  if (error) return <DashboardShell><div className="text-red-400 text-center py-12">{error}<button onClick={loadAll} className="block mx-auto mt-4 text-blue-400 underline text-sm">Retry</button></div></DashboardShell>;

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div><h1 className="text-2xl font-bold text-white">Reports & Analytics</h1><p className="text-gray-400 text-sm mt-1">Real-time hospital performance data</p></div>
          <div className="flex gap-2">
            {(['7d', '30d', '90d'] as const).map(r => (
              <button key={r} onClick={() => setRange(r)} className={`px-3 py-1.5 text-xs rounded-lg ${range === r ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>{r}</button>
            ))}
            <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs border border-glass-border rounded-lg text-gray-400 hover:text-white"><Download className="w-3.5 h-3.5" /> Export</button>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[{ label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' },
            { label: 'Total Appointments', value: totalAppts.toString(), icon: Calendar, color: 'text-blue-400', bg: 'bg-blue-500/10' },
            { label: 'Active Doctors', value: totalDoctors.toString(), icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
            { label: 'This Month', value: apptTrend.slice(-1)[0]?.value?.toString() || '0', icon: TrendingUp, color: 'text-amber-400', bg: 'bg-amber-500/10' },
          ].map(c => { const Icon = c.icon; return (
            <div key={c.label} className="glass-light rounded-xl p-4 border border-glass-border">
              <div className="flex items-center gap-3"><div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center`}><Icon className={`w-5 h-5 ${c.color}`} /></div><div><p className="text-gray-400 text-xs">{c.label}</p><p className="text-white text-xl font-bold">{c.value}</p></div></div>
            </div>
          )})}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Revenue Chart */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><DollarSign className="w-4 h-4 text-green-400" /> Revenue Trend</h3>
            {revenue.length > 0 ? <BarChart data={revenue} color="bg-green-500" /> : <p className="text-gray-500 text-sm py-8 text-center">No revenue data yet</p>}
          </div>

          {/* Doctor Performance */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Users className="w-4 h-4 text-blue-400" /> Doctor Performance</h3>
            {doctorPerf.length > 0 ? (
              <div className="space-y-2">
                {doctorPerf.map((d, i) => {
                  const max = Math.max(...doctorPerf.map(dd => dd.consultations), 1);
                  return (
                    <div key={i} className="flex items-center gap-2">
                      <span className="text-gray-500 text-xs w-5">{i + 1}.</span>
                      <span className="text-sm text-gray-300 w-28 truncate">{d.name}</span>
                      <div className="flex-1 h-4 bg-gray-800 rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${(d.consultations / max) * 100}%`, opacity: 0.7 }} />
                      </div>
                      <span className="text-white text-xs w-10 text-right">{d.consultations}</span>
                    </div>
                  );
                })}
              </div>
            ) : <p className="text-gray-500 text-sm py-8 text-center">No doctor data yet</p>}
          </div>

          {/* Referral Sources */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><BarChart3 className="w-4 h-4 text-purple-400" /> Referral Sources</h3>
            {referrals.length > 0 ? <DonutChart data={referrals} total={referrals.reduce((s, d) => s + d.value, 0)} /> : <p className="text-gray-500 text-sm py-8 text-center">No referral data yet</p>}
          </div>

          {/* Appointment Trends */}
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <h3 className="text-white font-semibold mb-4 flex items-center gap-2"><Calendar className="w-4 h-4 text-amber-400" /> Appointment Trends</h3>
            {apptTrend.length > 0 ? <BarChart data={apptTrend} color="bg-amber-500" /> : <p className="text-gray-500 text-sm py-8 text-center">No appointment data yet</p>}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
