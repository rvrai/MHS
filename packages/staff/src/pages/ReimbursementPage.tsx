import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../components/layout/DashboardShell';
import apiClient from '../api/client';
import { Plus, X, Receipt } from 'lucide-react';

interface Reimbursement {
  _id: string; type: string; amount: number; description: string; receiptDate: string;
  status: 'pending'|'approved'|'rejected'; createdAt: string;
}

const TYPES = ['travel', 'medical', 'office', 'training'];

export default function ReimbursementPage() {
  const [items, setItems] = useState<Reimbursement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ type: 'travel', amount: '', description: '', receiptDate: '' });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchItems = useCallback(async () => {
    try { setLoading(true); const params: any = {}; if (filter !== 'all') params.status = filter; const res = await apiClient.get('/reimbursements', { params }); if (res.data.success) setItems(res.data.data || []); } catch { setError('Failed to load'); } finally { setLoading(false); }
  }, [filter]);
  useEffect(() => { fetchItems(); }, [fetchItems]);

  const handleSubmit = async () => {
    setFormError(null); setSubmitting(true);
    try { await apiClient.post('/reimbursements', { ...form, amount: parseFloat(form.amount) || 0 }); setShowModal(false); setForm({ type: 'travel', amount: '', description: '', receiptDate: '' }); fetchItems(); } catch (err: any) { setFormError(err.response?.data?.error?.message || 'Failed'); } finally { setSubmitting(false); }
  };

  const statusBadge = (s: string) => {
    const colors: Record<string,string> = { pending: 'bg-yellow-500/20 text-yellow-400', approved: 'bg-green-500/20 text-green-400', rejected: 'bg-red-500/20 text-red-400' };
    return <span className={`px-2 py-0.5 text-xs rounded-full ${colors[s]}`}>{s}</span>;
  };

  const stats = { pending: items.filter(i => i.status === 'pending').length, approved: items.filter(i => i.status === 'approved').length, total: items.reduce((s, i) => s + (i.status === 'approved' ? i.amount : 0), 0) };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Reimbursements</h1><p className="text-gray-400 text-sm mt-1">{stats.pending} pending · ₹{stats.total} approved</p></div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-500 text-sm"><Plus className="w-4 h-4" />Submit Request</button>
        </div>
        <div className="flex gap-2">
          {['all','pending','approved','rejected'].map(t => (
            <button key={t} onClick={() => setFilter(t)} className={`px-4 py-2 text-sm rounded-lg capitalize ${filter === t ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>{t}</button>
          ))}
        </div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : error ? <div className="text-red-400 text-center py-12">{error}</div> : items.length === 0 ? <div className="text-gray-400 text-center py-12">No reimbursement records</div> : (
          <div className="glass-light rounded-xl overflow-hidden border border-glass-border"><table className="w-full"><thead><tr className="border-b border-glass-border text-left"><th className="px-4 py-3 text-xs text-gray-400 uppercase">Type</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Amount</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Description</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Date</th><th className="px-4 py-3 text-xs text-gray-400 uppercase">Status</th></tr></thead><tbody className="divide-y divide-glass-border">{items.map(i => (<tr key={i._id} className="hover:bg-white/5"><td className="px-4 py-3 text-sm text-white capitalize">{i.type}</td><td className="px-4 py-3 text-sm text-gray-300">₹{i.amount}</td><td className="px-4 py-3 text-sm text-gray-300 max-w-xs truncate">{i.description || '—'}</td><td className="px-4 py-3 text-sm text-gray-300">{new Date(i.receiptDate).toLocaleDateString()}</td><td className="px-4 py-3">{statusBadge(i.status)}</td></tr>))}</tbody></table></div>
        )}
        {showModal && (<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-glass-border"><h2 className="text-lg font-semibold text-white">Submit Reimbursement</h2><button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div><form onSubmit={e => { e.preventDefault(); handleSubmit(); }} className="p-5 space-y-4">{formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}<div><label className="block text-xs text-gray-400 mb-1">Type</label><select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">{TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div><div><label className="block text-xs text-gray-400 mb-1">Amount (₹) *</label><input type="number" min="0" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div><div><label className="block text-xs text-gray-400 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm resize-none" /></div><div><label className="block text-xs text-gray-400 mb-1">Receipt Date</label><input type="date" value={form.receiptDate} onChange={e => setForm({...form, receiptDate: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div><div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">{submitting ? 'Submitting...' : 'Submit'}</button></div></form></div></div>)}
      </div>
    </DashboardShell>
  );
}