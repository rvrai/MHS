import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Plus, X, FlaskConical, AlertCircle, Clock } from 'lucide-react';

interface LabTest {
  _id: string;
  patientId: string;
  testName: string;
  category: string;
  urgency: string;
  status: string;
  testDate: string;
  results?: any;
  resultNotes?: string;
  referenceRange?: string;
  isAbnormal?: boolean;
}

export default function LabPage() {
  const [tests, setTests] = useState<LabTest[]>([]);
  const [pendingTests, setPendingTests] = useState<LabTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showResultModal, setShowResultModal] = useState<string | null>(null);
  const [form, setForm] = useState({ patientId: '', testName: '', category: 'hematology', specimenType: '', urgency: 'routine' });
  const [resultForm, setResultForm] = useState({ results: '', resultNotes: '', referenceRange: '', isAbnormal: false });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const perPage = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (statusFilter) params.status = statusFilter;
      const [testsRes, pendingRes] = await Promise.all([
        apiClient.get('/lab/tests', { params }),
        apiClient.get('/lab/tests/pending'),
      ]);
      if (testsRes.data.success) { setTests(testsRes.data.data); setTotal(testsRes.data.meta?.total || 0); }
      if (pendingRes.data.success) setPendingTests(pendingRes.data.data);
    } catch { setTotal(0); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreate = async () => {
    setFormSubmitting(true);
    try {
      await apiClient.post('/lab/tests', form);
      setShowNewModal(false); setForm({ patientId: '', testName: '', category: 'hematology', specimenType: '', urgency: 'routine' });
      fetchData();
    } catch (err: any) { alert(err.response?.data?.error?.message || 'Failed'); }
    finally { setFormSubmitting(false); }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try { await apiClient.patch(`/lab/tests/${id}/status`, { status }); fetchData(); }
    catch { alert('Failed'); }
  };

  const handleRecordResults = async () => {
    if (!showResultModal) return;
    try {
      await apiClient.put(`/lab/tests/${showResultModal}/results`, resultForm);
      setShowResultModal(null); fetchData();
    } catch (err: any) { alert(err.response?.data?.error?.message || 'Failed'); }
  };

  const urgencyBadge = (u: string) => {
    const c: Record<string, string> = { routine: 'bg-blue-500/20 text-blue-400', urgent: 'bg-amber-500/20 text-amber-400', stat: 'bg-red-500/20 text-red-400' };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c[u]||''}`}>{u}</span>;
  };

  const statusBadge = (s: string) => {
    const c: Record<string, string> = { ordered: 'bg-gray-500/20 text-gray-400', collected: 'bg-blue-500/20 text-blue-400', inProgress: 'bg-purple-500/20 text-purple-400', completed: 'bg-emerald-500/20 text-emerald-400', cancelled: 'bg-red-500/20 text-red-400' };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c[s]||''}`}>{s}</span>;
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Laboratory</h1><p className="text-gray-400 text-sm mt-1">{total} tests</p></div>
          <button onClick={() => setShowNewModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500">
            <Plus className="w-4 h-4" /> New Lab Test
          </button>
        </div>

        {/* Pending Tests */}
        {pendingTests.length > 0 && (
          <div className="glass-light rounded-xl p-4 border border-glass-border">
            <h2 className="text-white font-semibold mb-3 flex items-center gap-2"><AlertCircle className="w-4 h-4 text-amber-400" /> Pending Tests ({pendingTests.length})</h2>
            <div className="space-y-2">
              {pendingTests.slice(0, 5).map(t => (
                <div key={t._id} className="flex items-center justify-between py-2 px-3 bg-surface rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-white text-sm">{t.testName}</span>
                    {urgencyBadge(t.urgency)}
                    <span className="text-gray-500 text-xs">{new Date(t.testDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-2">
                    {t.status === 'ordered' && <button onClick={() => handleStatusUpdate(t._id, 'collected')} className="text-xs px-2 py-1 bg-blue-500/10 text-blue-400 rounded">Collected</button>}
                    {t.status === 'collected' && <button onClick={() => handleStatusUpdate(t._id, 'inProgress')} className="text-xs px-2 py-1 bg-purple-500/10 text-purple-400 rounded">In Progress</button>}
                    <button onClick={() => { setShowResultModal(t._id); setResultForm({ results: '', resultNotes: '', referenceRange: '', isAbnormal: false }); }}
                      className="text-xs px-2 py-1 bg-emerald-500/10 text-emerald-400 rounded">Results</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-3">
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
            <option value="">All Status</option>
            <option value="ordered">Ordered</option><option value="collected">Collected</option>
            <option value="inProgress">In Progress</option><option value="completed">Completed</option>
          </select>
        </div>

        {/* Table */}
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div>
        : tests.length === 0 ? <div className="text-gray-400 text-center py-12">No tests found</div>
        : (
          <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
            <table className="w-full">
              <thead><tr className="border-b border-glass-border text-left">
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Test</th><th className="px-4 py-3 text-xs font-medium text-gray-400">Category</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Urgency</th><th className="px-4 py-3 text-xs font-medium text-gray-400">Status</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Date</th>
              </tr></thead>
              <tbody className="divide-y divide-glass-border">
                {tests.map(t => (
                  <tr key={t._id} className="hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-white">{t.testName}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{t.category}</td>
                    <td className="px-4 py-3">{urgencyBadge(t.urgency)}</td>
                    <td className="px-4 py-3">{statusBadge(t.status)}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">{new Date(t.testDate).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="flex justify-between px-4 py-3">
              <span className="text-sm text-gray-400">Page {page} of {totalPages || 1}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="px-3 py-1 rounded border border-glass-border text-gray-400 text-sm disabled:opacity-30">Prev</button>
                <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page>=totalPages} className="px-3 py-1 rounded border border-glass-border text-gray-400 text-sm disabled:opacity-30">Next</button>
              </div>
            </div>
          </div>
        )}

        {/* New Test Modal */}
        {showNewModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md p-5 space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-lg font-semibold text-white">New Lab Test</h2><button onClick={() => setShowNewModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div>
              <div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Test Name *</label><input value={form.testName} onChange={e => setForm({...form, testName: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                  <option value="hematology">Hematology</option><option value="biochemistry">Biochemistry</option><option value="microbiology">Microbiology</option>
                  <option value="immunology">Immunology</option><option value="urinalysis">Urinalysis</option><option value="other">Other</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs text-gray-400 mb-1">Specimen</label>
                  <select value={form.specimenType} onChange={e => setForm({...form, specimenType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                    <option value="">Select</option><option value="blood">Blood</option><option value="urine">Urine</option><option value="stool">Stool</option><option value="swab">Swab</option></select>
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Urgency</label>
                  <select value={form.urgency} onChange={e => setForm({...form, urgency: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                    <option value="routine">Routine</option><option value="urgent">Urgent</option><option value="stat">STAT</option></select>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowNewModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 text-sm">Cancel</button>
                <button onClick={handleCreate} disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm disabled:opacity-50">{formSubmitting ? 'Creating...' : 'Create Test'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Results Modal */}
        {showResultModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md p-5 space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-lg font-semibold text-white">Record Results</h2><button onClick={() => setShowResultModal(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div>
              <div><label className="block text-xs text-gray-400 mb-1">Results</label>
                <textarea value={resultForm.results} onChange={e => setResultForm({...resultForm, results: e.target.value})} rows={3}
                  className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" />
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Reference Range</label>
                <input value={resultForm.referenceRange} onChange={e => setResultForm({...resultForm, referenceRange: e.target.value})}
                  className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" />
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Notes</label>
                <input value={resultForm.resultNotes} onChange={e => setResultForm({...resultForm, resultNotes: e.target.value})}
                  className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" />
              </div>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={resultForm.isAbnormal} onChange={e => setResultForm({...resultForm, isAbnormal: e.target.checked})} className="rounded" />
                <span className="text-sm text-gray-300">Mark as Abnormal</span>
              </label>
              <button onClick={handleRecordResults} className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-500">
                Save Results
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}