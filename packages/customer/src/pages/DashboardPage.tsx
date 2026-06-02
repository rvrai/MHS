import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import CustomerShell from '../components/layout/CustomerShell';
import apiClient from '../api/client';
import { Calendar, FileText, Receipt, Users, Clock } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>({});
  const [visits, setVisits] = useState<any[]>([]);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [userRes, visitRes, apptRes] = await Promise.all([
          apiClient.get('/customer/profile'),
          apiClient.get('/customer/visits'),
          apiClient.get('/customer/appointments'),
        ]);
        if (userRes.data.success) setUser(userRes.data.data);
        if (visitRes.data.success) setVisits(visitRes.data.data || []);
        if (apptRes.data.success) setAppointments(apptRes.data.data || []);
      } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const cards = [
    { label: 'Book Appointment', icon: Calendar, to: '/appointments', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { label: 'View Reports', icon: FileText, to: '/reports', color: 'text-purple-400', bg: 'bg-purple-500/10' },
    { label: 'My Bills', icon: Receipt, to: '/bills', color: 'text-green-400', bg: 'bg-green-500/10' },
    { label: 'My Family', icon: Users, to: '/family', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
  ];

  return (
    <CustomerShell>
      <div className="space-y-6 max-w-4xl">
        <div><h1 className="text-2xl font-bold text-white">Welcome, {user.firstName || 'Patient'}</h1><p className="text-gray-400 text-sm mt-1">Your health, at your fingertips</p></div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {cards.map(c => {
                const Icon = c.icon;
                return (
                  <button key={c.to} onClick={() => navigate(c.to)} className="glass-light rounded-xl p-4 border border-glass-border hover:border-blue-500/50 transition-all text-center">
                    <div className={`w-10 h-10 rounded-lg ${c.bg} flex items-center justify-center mx-auto mb-2`}><Icon className={`w-5 h-5 ${c.color}`} /></div>
                    <span className="text-white text-sm font-medium">{c.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-light rounded-xl p-5 border border-glass-border">
                <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><Clock className="w-4 h-4 text-gray-400" />Recent Visits</h2>
                {visits.length === 0 ? <p className="text-gray-500 text-sm">No recent visits</p> : visits.map((v,i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-glass-border last:border-0"><span className="text-gray-300 text-sm">{v.hospitalName || 'Hospital'}</span><span className="text-gray-500 text-xs">{new Date(v.date).toLocaleDateString()}</span></div>
                ))}
              </div>
              <div className="glass-light rounded-xl p-5 border border-glass-border">
                <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><Calendar className="w-4 h-4 text-gray-400" />Upcoming Appointments</h2>
                {appointments.length === 0 ? <p className="text-gray-500 text-sm">No upcoming appointments</p> : appointments.map((a,i) => (
                  <div key={i} className="flex justify-between py-2 border-b border-glass-border last:border-0"><span className="text-gray-300 text-sm">Dr. {a.doctorName || 'Doctor'}</span><span className="text-gray-500 text-xs">{new Date(a.date).toLocaleDateString()} at {a.time}</span></div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </CustomerShell>
  );
}