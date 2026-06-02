import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardShell from '../components/layout/DashboardShell';
import apiClient from '../api/client';
import { Clock, Calendar, Receipt, User, LogIn, LogOut } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [checkedIn, setCheckedIn] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await apiClient.get('/staff/dashboard');
        if (res.data.success) setStats(res.data.data || {});
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const handleCheckIn = async () => {
    try { await apiClient.post('/attendance/check-in'); setCheckedIn(true); } catch { alert('Failed to check in'); }
  };
  const handleCheckOut = async () => {
    try { await apiClient.post('/attendance/check-out'); setCheckedIn(false); } catch { alert('Failed to check out'); }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-white">Staff Dashboard</h1><p className="text-gray-400 text-sm mt-1">Welcome back, {stats.user?.firstName || 'Staff'}</p></div>
        {loading ? <div className="text-gray-400">Loading...</div> : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'Today', value: checkedIn ? 'Checked In' : 'Not Checked In', icon: Clock, color: checkedIn ? 'text-green-400' : 'text-gray-400' },
                { label: 'Pending Leaves', value: stats.pendingLeaves || 0, icon: Calendar, color: 'text-yellow-400' },
                { label: 'Pending Reimbursements', value: stats.pendingReimbursements || 0, icon: Receipt, color: 'text-blue-400' },
                { label: 'Upcoming Shifts', value: stats.upcomingShifts || 0, icon: User, color: 'text-purple-400' },
              ].map(s => (
                <div key={s.label} className="glass-light rounded-xl p-4 border border-glass-border">
                  <div className="flex items-center gap-3"><s.icon className={`w-5 h-5 ${s.color}`} /><div><div className="text-gray-400 text-xs">{s.label}</div><div className="text-white text-xl font-bold">{s.value}</div></div></div>
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={handleCheckIn} className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-500"><LogIn className="w-4 h-4" />Check In</button>
              <button onClick={handleCheckOut} className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-500"><LogOut className="w-4 h-4" />Check Out</button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Mark Attendance', to: '/attendance' },
                { label: 'Apply Leave', to: '/leaves' },
                { label: 'Submit Reimbursement', to: '/reimbursements' },
                { label: 'View Profile', to: '/profile' },
              ].map(a => (
                <button key={a.to} onClick={() => navigate(a.to)} className="glass-light rounded-xl p-4 border border-glass-border text-white text-sm font-medium hover:border-blue-500/50 transition-all">{a.label}</button>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}