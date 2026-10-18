import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../components/layout/DashboardShell';
import apiClient from '../api/client';
import { Clock, LogIn, LogOut, ChevronLeft, ChevronRight } from 'lucide-react';

interface AttendanceRecord { _id: string; date: string; checkIn?: string; checkOut?: string; status: string; }

export default function AttendancePage() {
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [month, setMonth] = useState(new Date().getMonth());
  const [year, setYear] = useState(new Date().getFullYear());
  const [checkedIn, setCheckedIn] = useState(false);

  const fetchRecords = useCallback(async () => {
    try { setLoading(true); const res = await apiClient.get('/attendance/my-records', { params: { month: month + 1, year } }); if (res.data.success) setRecords(res.data.data || []); } catch { setError('Failed to load'); } finally { setLoading(false); }
  }, [month, year]);
  useEffect(() => { fetchRecords(); }, [fetchRecords]);

  const checkIn = async () => { try { await apiClient.post('/attendance/check-in'); setCheckedIn(true); fetchRecords(); } catch { alert('Failed'); } };
  const checkOut = async () => { try { await apiClient.post('/attendance/check-out'); setCheckedIn(false); fetchRecords(); } catch { alert('Failed'); } };

  const statusBadge = (s: string) => {
    const colors: Record<string,string> = { present: 'bg-green-500/20 text-green-400', absent: 'bg-red-500/20 text-red-400', 'half-day': 'bg-yellow-500/20 text-yellow-400', 'on-leave': 'bg-blue-500/20 text-blue-400' };
    return <span className={`px-2 py-0.5 text-xs rounded-full ${colors[s] || 'bg-gray-500/20 text-gray-400'}`}>{s}</span>;
  };

  const monthName = new Date(year, month).toLocaleString('default', { month: 'long' });

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Attendance</h1><p className="text-gray-400 text-sm mt-1">{monthName} {year}</p></div>
          <div className="flex gap-2">
            <button onClick={checkIn} className="flex items-center gap-2 px-4 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-500 text-sm"><LogIn className="w-4 h-4" />Check In</button>
            <button onClick={checkOut} className="flex items-center gap-2 px-4 py-2.5 bg-red-600 text-white rounded-lg hover:bg-red-500 text-sm"><LogOut className="w-4 h-4" />Check Out</button>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); }} className="p-2 text-gray-400 hover:text-white"><ChevronLeft className="w-5 h-5" /></button>
          <span className="text-white text-lg font-semibold">{monthName} {year}</span>
          <button onClick={() => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); }} className="p-2 text-gray-400 hover:text-white"><ChevronRight className="w-5 h-5" /></button>
        </div>
        {/* Calendar Grid */}
        {!loading && (
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <div className="grid grid-cols-7 gap-1 text-center mb-2">
              {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => <div key={d} className="text-xs text-gray-500 font-medium py-1">{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {(() => {
                const daysInMonth = new Date(year, month + 1, 0).getDate();
                const firstDay = new Date(year, month, 1).getDay();
                const cells = [];
                for (let i = 0; i < firstDay; i++) cells.push(<div key={`e${i}`} className="aspect-square" />);
                for (let d = 1; d <= daysInMonth; d++) {
                  const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                  const record = records.find(r => r.date?.startsWith(dateStr));
                  const colors: Record<string, string> = {
                    present: 'bg-green-500/20 text-green-400 border-green-500/40',
                    absent: 'bg-red-500/20 text-red-400 border-red-500/40',
                    'half-day': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/40',
                    'on-leave': 'bg-blue-500/20 text-blue-400 border-blue-500/40',
                  };
                  const style = record ? (colors[record.status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20') : 'bg-gray-800/30 text-gray-600 border-transparent';
                  cells.push(
                    <div key={d} className={`aspect-square border rounded-lg flex flex-col items-center justify-center text-xs ${style} ${record ? 'cursor-pointer hover:opacity-80' : ''}`}
                      title={record ? `${record.status}${record.checkIn ? ` | In: ${new Date(record.checkIn).toLocaleTimeString()}` : ''}${record.checkOut ? ` | Out: ${new Date(record.checkOut).toLocaleTimeString()}` : ''}` : 'No record'}>
                      <span className="font-semibold">{d}</span>
                      {record && <span className="text-[9px] capitalize">{record.status}</span>}
                    </div>
                  );
                }
                return cells;
              })()}
            </div>
            <div className="flex items-center gap-4 mt-4 text-xs text-gray-500 justify-center">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-green-500/40" /> Present</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-500/40" /> Absent</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-yellow-500/40" /> Half-Day</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-blue-500/40" /> On Leave</span>
            </div>
          </div>
        )}

        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : error ? <div className="text-red-400 text-center py-12">{error}</div> : records.length === 0 ? <div className="text-gray-400 text-center py-12">No records for this month</div> : (
          <div className="glass-light rounded-xl overflow-hidden border border-glass-border"><table className="w-full"><thead><tr className="border-b border-glass-border text-left"><th className="px-4 py-3 text-xs text-gray-400 uppercase">Date</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Check In</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Check Out</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Status</th></tr></thead><tbody className="divide-y divide-glass-border">{records.map(r => (<tr key={r._id} className="hover:bg-white/5"><td className="px-4 py-3 text-sm text-white">{new Date(r.date).toLocaleDateString()}</td><td className="px-4 py-3 text-sm text-gray-300">{r.checkIn ? new Date(r.checkIn).toLocaleTimeString() : '—'}</td><td className="px-4 py-3 text-sm text-gray-300">{r.checkOut ? new Date(r.checkOut).toLocaleTimeString() : '—'}</td><td className="px-4 py-3">{statusBadge(r.status)}</td></tr>))}</tbody></table></div>
        )}
      </div>
    </DashboardShell>
  );
}