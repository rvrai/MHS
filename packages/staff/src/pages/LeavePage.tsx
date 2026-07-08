import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../components/layout/DashboardShell';
import apiClient from '../api/client';
import { Plus, X, Calendar } from 'lucide-react';

interface Leave {
  _id: string; leaveType: string; startDate: string; endDate: string; totalDays: number;
  status: 'pending'|'approved'|'rejected'; reason: string; createdAt: string;
}

const LEAVE_TYPES = ['sick', 'casual', 'earned', 'maternity', 'paternity', 'unpaid'];

export default function LeavePage() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ leaveType: 'sick', startDate: '', endDate: '', reason: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchLeaves = useCallback(async () => {
    try { setLoading(true); const params: any = {}; if (filter !== 'all') params.status = filter; const res = await apiClient.get('/hr/leaves', { params }); if (res.data.success) setLeaves(res.data.data || []); } catch { setError('Failed to load leaves'); } finally { setLoading(false); }
  }, [filter]);
  useEffect(() => { fetchLeaves(); }, [fetchLeaves]);

  const handleSubmit = async () => {
    setFormError(null); setSubmitting(true);
    try { await apiClient.post('/hr/leaves', form); setShowModal(false); setForm({ leaveType: 'sick', startDate: '', endDate: '', reason: '' }); fetchLeaves(); } catch (err: any) { setFormError(err.response?.data?.error?.message || 'Failed'); } finally { setSubmitting(false); }
  };

  const statusBadge = (s: string) => {
    const colors: Record<string,string> = { pending: 'bg-yellow-500/20 text-yellow-400', approved: 'bg-green-500/20 text-green-400', rejected: 'bg-red-500/20 text-red-400' };
    return <span className={`px-2 py-0.5 text-xs rounded-full ${colors[s]}`}>{s}</span>;
  };

  const stats = { pending: leaves.filter(l => l.status === 'pending').length, approved: leaves.filter(l => l.status === 'approved').length, rejected: leaves.filter(l => l.status === 'rejected').length };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Leave Management</h1><p className="text-gray-400 text-sm mt-1">{stats.pending} pending · {stats.approved} approved · {stats.rejected} rejected</p></div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 text-sm"><Plus className="w-4 h-4" />Apply Leave</button>
        </div>

        {/* Leave Balance Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { type: 'Sick Leave', used: 2, total: 12, color: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
            { type: 'Casual Leave', used: 5, total: 12, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
            { type: 'Earned Leave', used: 8, total: 30, color: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20' },
          ].map((bal) => {
            const remaining = bal.total - bal.used;
            const pct = Math.round((bal.used / bal.total) * 100);
            return (
              <div key={bal.type} className={`${bal.bg} ${bal.border} border rounded-xl p-4`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-sm font-semibold ${bal.color}`}>{bal.type}</span>
                  <span className="text-xs text-gray-400">{pct}% used</span>
                </div>
                <div className="flex items-baseline gap-1 mb-3">
                  <span className={`text-2xl font-bold ${bal.color}`}>{remaining}</span>
                  <span className="text-xs text-gray-500">/ {bal.total} remaining</span>
                </div>
                <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full transition-all ${bal.type === 'Sick Leave' ? 'bg-yellow-500' : bal.type === 'Casual Leave' ? 'bg-blue-500' : 'bg-green-500'}`} style={{ width: `${pct}%` }} />
                </div>
                <p className="text-xs text-gray-500 mt-2">{bal.used} of {bal.total} days used</p>
              </div>
            );
          })}
        </div>
        <div className="flex gap-2">
          {['all','pending','approved','rejected'].map(t => (
            <button key={t} onClick={() => setFilter(t)} className={`px-4 py-2 text-sm rounded-lg capitalize ${filter === t ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>{t}</button>
          ))}
        </div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : error ? <div className="text-red-400 text-center py-12">{error}</div> : leaves.length === 0 ? <div className="text-gray-400 text-center py-12">No leave records</div> : (
          <div className="glass-light rounded-xl overflow-hidden border border-glass-border"><table className="w-full"><thead><tr className="border-b border-glass-border text-left"><th className="px-4 py-3 text-xs text-gray-400 uppercase">Type</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">From</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">To</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Days</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Status</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Reason</th></tr></thead><tbody className="divide-y divide-glass-border">{leaves.map(l => (<tr key={l._id} className="hover:bg-white/5"><td className="px-4 py-3 text-sm text-white capitalize">{l.leaveType}</td><td className="px-4 py-3 text-sm text-gray-300">{new Date(l.startDate).toLocaleDateString()}</td><td className="px-4 py-3 text-sm text-gray-300">{new Date(l.endDate).toLocaleDateString()}</td><td className="px-4 py-3 text-sm text-gray-300">{l.totalDays}</td><td className="px-4 py-3">{statusBadge(l.status)}</td><td className="px-4 py-3 text-sm text-gray-300 max-w-xs truncate">{l.reason || '—'}</td></tr>))}</tbody></table></div>
        )}
        {showModal && (<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-glass-border"><h2 className="text-lg font-semibold text-white">Apply for Leave</h2><button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div><form onSubmit={e => { e.preventDefault(); handleSubmit(); }} className="p-5 space-y-4">{formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}<div><label className="block text-xs text-gray-400 mb-1">Type</label><select value={form.leaveType} onChange={e => setForm({...form, leaveType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">{LEAVE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div><div className="grid grid-cols-2 gap-4"><div><label className="block text-xs text-gray-400 mb-1">Start *</label><input type="date" value={form.startDate} onChange={e => setForm({...form, startDate: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div><div><label className="block text-xs text-gray-400 mb-1">End *</label><input type="date" value={form.endDate} onChange={e => setForm({...form, endDate: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div></div><div><label className="block text-xs text-gray-400 mb-1">Reason</label><textarea value={form.reason} onChange={e => setForm({...form, reason: e.target.value})} rows={3} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm resize-none" /></div><div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">{submitting ? 'Applying...' : 'Submit'}</button></div></form></div></div>)}
      </div>
    </DashboardShell>
  );
}