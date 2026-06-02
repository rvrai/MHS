import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardShell from '../components/layout/DashboardShell';
import { useAuthStore } from '../store/auth';
import apiClient from '../api/client';
import {
  Users, Calendar, FlaskConical, Receipt, BedDouble, Package,
  TrendingUp, AlertTriangle, Activity,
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

export default function DashboardPage() {
  const token = useAuthStore((s) => s.token);
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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
    { label: 'Total Patients', value: stats?.totalPatients ?? 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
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
                </div>
                <div className="mt-4">
                  <p className="text-gray-400 text-sm">{card.label}</p>
                  <p className="text-2xl font-bold text-white mt-1">{card.value}</p>
                </div>
              </div>
            );
          })}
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