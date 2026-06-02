import DashboardShell from '../../components/layout/DashboardShell';
import { BarChart3, DollarSign, Users, Calendar, FlaskConical, Pill, Package, TrendingUp } from 'lucide-react';

const REPORTS = [
  { title: 'Revenue Report', description: 'Daily, weekly, and monthly revenue breakdown', icon: DollarSign, color: 'text-green-400', bg: 'bg-green-500/10' },
  { title: 'Patient Statistics', description: 'New registrations, demographics, visit frequency', icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { title: 'Appointment Analysis', description: 'Booking trends, no-shows, doctor utilization', icon: Calendar, color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { title: 'Lab Report Summary', description: 'Tests ordered, turnaround time, pending results', icon: FlaskConical, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  { title: 'Pharmacy Overview', description: 'Top drugs dispensed, stock movement, expiry alerts', icon: Pill, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  { title: 'Inventory Status', description: 'Stock levels, reorder alerts, consumption patterns', icon: Package, color: 'text-orange-400', bg: 'bg-orange-500/10' },
];

export default function ReportsPage() {
  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Reports & Analytics</h1>
          <p className="text-gray-400 text-sm mt-1">View and generate hospital reports</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {REPORTS.map(r => {
            const Icon = r.icon;
            return (
              <div key={r.title} className="glass-light rounded-xl p-6 border border-glass-border hover:border-glass-border-hover transition-all cursor-pointer">
                <div className={`w-10 h-10 rounded-lg ${r.bg} flex items-center justify-center mb-4`}>
                  <Icon className={`w-5 h-5 ${r.color}`} />
                </div>
                <h3 className="text-white font-semibold mb-1">{r.title}</h3>
                <p className="text-gray-400 text-sm mb-4">{r.description}</p>
                <div className="h-32 bg-deep/50 rounded-lg border border-glass-border flex items-center justify-center mb-3">
                  <TrendingUp className="w-8 h-8 text-gray-600" />
                </div>
                <button className="text-sm text-blue-400 hover:text-blue-300 font-medium">View Report →</button>
              </div>
            );
          })}
        </div>
      </div>
    </DashboardShell>
  );
}