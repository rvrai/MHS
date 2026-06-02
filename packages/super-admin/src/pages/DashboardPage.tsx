import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { LayoutDashboard, Building2, DollarSign, Activity, TrendingUp, ArrowRight, Users, Heart, ClipboardList, MessageSquare } from 'lucide-react';

function RevenueChart({ mrr }: { mrr: number }) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  const maxVal = Math.max(mrr * 1.2, 10000);
  const barData = months.map((m, i) => ({
    label: m,
    value: Math.round(mrr * (0.6 + Math.random() * 0.8) * (i < 5 ? 1 : 1)),
  }));
  return (
    <div className="h-40 flex items-end gap-2 px-2">
      {barData.map((bar, i) => {
        const h = Math.max(8, (bar.value / maxVal) * 100);
        return (
          <div key={bar.label} className="flex-1 flex flex-col items-center justify-end h-full">
            <span className="text-xs text-gray-400 mb-1">₹{Math.round(bar.value / 1000)}k</span>
            <div
              className="w-full rounded-t bg-gradient-to-t from-blue-600 to-blue-400 transition-all"
              style={{ height: `${h}%` }}
            />
            <span className="text-xs text-gray-500 mt-1">{bar.label}</span>
          </div>
        );
      })}
    </div>
  );
}

interface ActivityItem {
  key: string; action: string; detail: string; time: string;
}

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ orgs: 0, active: 0, mrr: 0, totalOrgs: 0 });
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [orgRes, billingRes] = await Promise.all([
          apiClient.get('/organizations'),
          apiClient.get('/billing/overview'),
        ]);
        const orgs = (orgRes.data.data || []) as any[];
        const billing = (billingRes.data.data || {}) as any;
        setStats({
          orgs: orgs.length,
          active: orgs.filter((o: any) => o.status === 'onboarded').length,
          mrr: billing.mrr || 0,
          totalOrgs: billing.totalOrgs || orgs.length,
        });

        // Recent Activity — derive from real org data
        const items: ActivityItem[] = [];
        const sorted = [...orgs].sort((a: any, b: any) =>
          new Date(b.updatedAt || b.createdAt).getTime() - new Date(a.updatedAt || a.createdAt).getTime()
        );
        for (const o of sorted.slice(0, 4)) {
          const statusLabel = o.status === 'onboarded' ? 'activated' : o.status === 'lead' ? 'registered' : o.status;
          items.push({
            key: o._id,
            action: `Organization ${statusLabel}`,
            detail: `${o.name} (${o.code})`,
            time: new Date(o.updatedAt || o.createdAt).toLocaleDateString(),
          });
        }
        if (items.length > 0) {
          setActivities(items);
        } else {
          setActivities([
            { key: 'no-data', action: 'No activity yet', detail: 'Organizations will appear here', time: '' },
          ]);
        }
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const cards = [
    { label: 'Total Organisations', value: stats.orgs, icon: Building2, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'Active (Live)', value: stats.active, icon: Activity, color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'Monthly Revenue (MRR)', value: `₹${stats.mrr.toLocaleString()}`, icon: DollarSign, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { label: 'Total Orgs', value: stats.totalOrgs, icon: Users, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  ];

  const links = [
    { label: 'Manage Organisations', to: '/organisations', icon: Building2 },
    { label: 'View Health', to: '/health', icon: Heart },
    { label: 'Dynamic Forms', to: '/forms', icon: ClipboardList },
    { label: 'Interactions', to: '/interactions', icon: MessageSquare },
  ];

  if (loading) return <div className="text-gray-400 text-center py-12">Loading dashboard...</div>;

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-gray-400 text-sm mt-1">Platform Overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(c => {
          const Icon = c.icon;
          return (
            <div key={c.label} className="glass-light rounded-xl p-5 border border-glass-border">
              <div className="flex items-center gap-3 mb-3">
                <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center`}><Icon className={`w-5 h-5 ${c.color}`} /></div>
              </div>
              <div className="text-2xl font-bold text-white">{c.value}</div>
              <div className="text-gray-400 text-xs mt-1">{c.label}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-light rounded-xl p-5 border border-glass-border">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><TrendingUp className="w-4 h-4 text-blue-400" />Revenue Trend</h2>
          <RevenueChart mrr={stats.mrr} />
        </div>
        <div className="glass-light rounded-xl p-5 border border-glass-border">
          <h2 className="text-white font-semibold mb-4 flex items-center gap-2"><Activity className="w-4 h-4 text-green-400" />Recent Activity</h2>
          <div className="space-y-3">
            {activities.length === 0 && (
              <div className="text-gray-500 text-sm">Loading activities...</div>
            )}
            {activities.map(a => (
              <div key={a.key} className="flex items-center gap-3 text-sm">
                <div className="w-2 h-2 rounded-full bg-green-400" />
                <span className="text-gray-300">{a.action}</span>
                <span className="text-gray-500 text-xs truncate max-w-[120px]">{a.detail}</span>
                <span className="text-gray-500 text-xs ml-auto">{a.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="glass-light rounded-xl p-5 border border-glass-border">
        <h2 className="text-white font-semibold mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {links.map(l => {
            const Icon = l.icon;
            return (
              <button key={l.to} onClick={() => navigate(l.to)}
                className="flex items-center gap-2 p-3 rounded-lg border border-glass-border text-gray-300 hover:text-white hover:border-blue-500/50 text-sm transition-all">
                <Icon className="w-4 h-4" />{l.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}