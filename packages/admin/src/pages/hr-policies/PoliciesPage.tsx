import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, FileText, Check, Eye, AlertTriangle } from 'lucide-react';

interface PolicyVersion {
  version: number;
  title: string;
  content: string;
  publishedAt: string;
  publishedBy: string;
}

interface Policy {
  _id: string;
  title: string;
  category: string;
  currentVersion: number;
  versions: PolicyVersion[];
  targetDepartments: string[];
  isPublished: boolean;
  acknowledgments: { employeeId: string; employeeName: string; acknowledgedAt: string }[];
  unacknowledgedCount: number;
  createdAt: string;
}

const POLICY_CATEGORIES = ['code-of-conduct', 'anti-harassment', 'safety', 'leave-policy', 'attendance', 'it-policy', 'expense-policy', 'other'];

export default function PoliciesPage() {
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [expandedPolicy, setExpandedPolicy] = useState<string | null>(null);
  const [acknowledgmentsMap, setAcknowledgmentsMap] = useState<Record<string, { employeeName: string; acknowledgedAt: string }[]>>({});
  const perPage = 20;

  const [form, setForm] = useState({
    title: '',
    category: 'code-of-conduct',
    content: '',
    targetDepartments: [] as string[],
  });

  const fetchPolicies = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const { data } = await apiClient.get('/hr/policies', { params });
      if (data.success) {
        setPolicies(data.data || []);
        setTotal(data.meta?.total || 0);
      }
    } catch { setError('Failed to load policies'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchPolicies(); }, [fetchPolicies]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    try {
      const { data } = await apiClient.post('/hr/policies', {
        title: form.title,
        category: form.category,
        content: form.content,
        targetDepartments: form.targetDepartments.length > 0 ? form.targetDepartments : undefined,
      });
      if (data.success) {
        setShowModal(false);
        setForm({ title: '', category: 'code-of-conduct', content: '', targetDepartments: [] });
        fetchPolicies();
      } else {
        setModalError(data.message || 'Failed to create policy');
      }
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Failed to create policy');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublish = async (id: string) => {
    try {
      const { data } = await apiClient.post(`/hr/policies/${id}/publish`);
      if (data.success) fetchPolicies();
      else alert(data.message || 'Publish failed');
    } catch { alert('Failed to publish policy'); }
  };

  const toggleExpand = async (policyId: string) => {
    if (expandedPolicy === policyId) { setExpandedPolicy(null); return; }
    setExpandedPolicy(policyId);
    if (!acknowledgmentsMap[policyId]) {
      try {
        const res = await apiClient.get(`/hr/policies/${policyId}/acknowledgments`);
        if (res.data.success) setAcknowledgmentsMap(prev => ({ ...prev, [policyId]: res.data.data || [] }));
      } catch { /* silent */ }
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">HR Policies</h1>
            <p className="text-gray-400 text-sm mt-1">{total} policies</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> Create Policy
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search policies by title..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading policies...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : policies.length === 0 ? <div className="text-gray-400 text-center py-12">No policies found</div>
        : (
          <>
            <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Title</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Category</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Version</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Acknowledged</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Created</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {policies.map(p => (
                    <tr key={p._id} className="hover:bg-white/5 transition-colors cursor-pointer" onClick={() => toggleExpand(p._id)}>
                      <td className="px-4 py-3 text-sm text-white font-medium">{p.title}</td>
                      <td className="px-4 py-3 text-sm text-gray-300 capitalize">{p.category.replace(/-/g, ' ')}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">v{p.currentVersion}</td>
                      <td className="px-4 py-3">
                        {p.isPublished ? (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-green-500/20 text-green-400 border border-green-500/30">Published</span>
                        ) : (
                          <span className="px-2 py-0.5 text-xs rounded-full bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">Draft</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-300">
                        {p.isPublished ? (
                          p.unacknowledgedCount > 0 ? (
                            <span className="flex items-center gap-1 text-yellow-400"><AlertTriangle className="w-3.5 h-3.5" /> {p.unacknowledgedCount} pending</span>
                          ) : (
                            <span className="flex items-center gap-1 text-green-400"><Check className="w-3.5 h-3.5" /> All done</span>
                          )
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          {!p.isPublished && (
                            <button onClick={(e) => { e.stopPropagation(); handlePublish(p._id); }} className="text-xs text-green-400 hover:text-green-300">Publish</button>
                          )}
                          <button onClick={(e) => { e.stopPropagation(); toggleExpand(p._id); }} className="text-xs text-blue-400 hover:text-blue-300"><Eye className="w-3.5 h-3.5" /></button>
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
                <h2 className="text-lg font-semibold text-white">Create Policy</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {modalError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{modalError}</div>}
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Title *</label>
                  <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required
                    placeholder="e.g. Code of Conduct" className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Category *</label>
                  <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                    {POLICY_CATEGORIES.map(c => <option key={c} value={c}>{c.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Content *</label>
                  <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} required rows={6}
                    placeholder="Write the policy content here..." className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {submitting ? 'Creating...' : 'Create Policy'}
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