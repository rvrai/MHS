import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, Flag, UserX, Eye } from 'lucide-react';

interface Complaint {
  _id: string;
  complainantName: string;
  complainantId: string;
  type: 'harassment' | 'discrimination' | 'grievance' | 'other';
  description: string;
  isAnonymous: boolean;
  status: 'submitted' | 'under_review' | 'investigating' | 'resolved' | 'closed';
  assignedTo?: { firstName: string; lastName: string };
  resolution?: string;
  createdAt: string;
  updatedAt: string;
}

const COMPLAINT_TYPES = ['harassment', 'discrimination', 'grievance', 'other'];
const STATUS_COLORS: Record<string, string> = {
  submitted: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  under_review: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  investigating: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  resolved: 'bg-green-500/20 text-green-400 border-green-500/30',
  closed: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};
const STATUS_LABELS: Record<string, string> = {
  submitted: 'Submitted',
  under_review: 'Under Review',
  investigating: 'Investigating',
  resolved: 'Resolved',
  closed: 'Closed',
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [expandedComplaint, setExpandedComplaint] = useState<string | null>(null);
  const perPage = 20;

  const [form, setForm] = useState({
    type: 'grievance',
    description: '',
    isAnonymous: false,
  });

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const { data } = await apiClient.get('/hr/complaints', { params });
      if (data.success) {
        setComplaints(data.data || []);
        setTotal(data.meta?.total || 0);
      }
    } catch { setError('Failed to load complaints'); }
    finally { setLoading(false); }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchComplaints(); }, [fetchComplaints]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    try {
      const { data } = await apiClient.post('/hr/complaints', {
        type: form.type,
        description: form.description,
        isAnonymous: form.isAnonymous,
      });
      if (data.success) {
        setShowModal(false);
        setForm({ type: 'grievance', description: '', isAnonymous: false });
        fetchComplaints();
      } else {
        setModalError(data.message || 'Failed to submit complaint');
      }
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusUpdate = async (id: string, newStatus: string, resolution?: string) => {
    try {
      const { data } = await apiClient.put(`/hr/complaints/${id}/status`, { status: newStatus, resolution });
      if (data.success) fetchComplaints();
      else alert(data.message || 'Update failed');
    } catch { alert('Failed to update status'); }
  };

  const tabs = ['all', 'submitted', 'under_review', 'investigating', 'resolved', 'closed'];
  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">HR Complaints</h1>
            <p className="text-gray-400 text-sm mt-1">{total} complaints</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> File Complaint
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search complaints..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
          </div>
          <div className="flex gap-2 flex-wrap">
            {tabs.map(t => (
              <button key={t} onClick={() => { setStatusFilter(t); setPage(1); }}
                className={`px-3 py-2 text-sm rounded-lg capitalize transition-colors ${statusFilter === t ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>
                {t?.replace('_', ' ') || t}
              </button>
            ))}
          </div>
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading complaints...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : complaints.length === 0 ? <div className="text-gray-400 text-center py-12">No complaints found</div>
        : (
          <>
            <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Complainant</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Type</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Assigned To</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Filed</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {complaints.map(c => (
                    <tr key={c._id} className="hover:bg-white/5 transition-colors cursor-pointer" onClick={() => setExpandedComplaint(expandedComplaint === c._id ? null : c._id)}>
                      <td className="px-4 py-3 text-sm text-white">
                        {c.isAnonymous ? <span className="flex items-center gap-1 text-gray-400"><UserX className="w-3.5 h-3.5" /> Anonymous</span> : c.complainantName}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300 capitalize">{c.type?.replace('_', ' ') || '—'}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-xs rounded-full border ${STATUS_COLORS[c.status] || STATUS_COLORS.submitted}`}>
                          {STATUS_LABELS[c.status] || c.status || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">{c.assignedTo ? `${c.assignedTo.firstName} ${c.assignedTo.lastName}` : 'Unassigned'}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {c.status === 'submitted' && (
                            <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(c._id, 'under_review'); }} className="text-xs text-blue-400 hover:text-blue-300">Review</button>
                          )}
                          {c.status === 'under_review' && (
                            <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(c._id, 'investigating'); }} className="text-xs text-purple-400 hover:text-purple-300">Investigate</button>
                          )}
                          {c.status === 'investigating' && (
                            <button onClick={(e) => { e.stopPropagation(); const r = prompt('Resolution notes:'); if (r) handleStatusUpdate(c._id, 'resolved', r); }} className="text-xs text-green-400 hover:text-green-300">Resolve</button>
                          )}
                          {c.status === 'resolved' && (
                            <button onClick={(e) => { e.stopPropagation(); handleStatusUpdate(c._id, 'closed'); }} className="text-xs text-gray-400 hover:text-gray-300">Close</button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>Page {page} of {totalPages} ({total} total)</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-lg">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">File Complaint</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {modalError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{modalError}</div>}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Complaint Type *</label>
                  <select value={form.type} onChange={e => setForm({...form, type: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                    {COMPLAINT_TYPES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Description *</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} required rows={4}
                    placeholder="Describe the incident or concern in detail..." className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 resize-none" />
                </div>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" checked={form.isAnonymous} onChange={e => setForm({...form, isAnonymous: e.target.checked})}
                    className="w-4 h-4 rounded border-glass-border bg-surface accent-blue-600" />
                  <span className="text-sm text-gray-300">Submit anonymously (your identity will be hidden from investigators)</span>
                </label>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {submitting ? 'Submitting...' : 'File Complaint'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}