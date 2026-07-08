import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Warehouse, Plus, CheckCircle, XCircle, Truck } from 'lucide-react';

interface WardRequisition {
  _id: string;
  wardName: string;
  items: { inventoryItemId: string; itemName: string; requestedQuantity: number; unit?: string }[];
  priority: string;
  status: string;
  requestedBy?: { firstName: string; lastName: string };
  notes?: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-amber-500/20 text-amber-400',
  approved: 'bg-blue-500/20 text-blue-400',
  rejected: 'bg-red-500/20 text-red-400',
  dispatched: 'bg-emerald-500/20 text-emerald-400',
  cancelled: 'bg-gray-500/20 text-gray-400',
};

const PRIORITY_COLORS: Record<string, string> = {
  low: 'bg-gray-500/20 text-gray-400',
  normal: 'bg-blue-500/20 text-blue-400',
  high: 'bg-amber-500/20 text-amber-400',
  emergency: 'bg-red-500/20 text-red-400',
};

export default function WardSupplyPage() {
  const [requisitions, setRequisitions] = useState<WardRequisition[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ wardName: '', priority: 'normal', notes: '', items: [{ itemName: '', requestedQuantity: '1', unit: 'units' }] });
  const perPage = 20;

  useEffect(() => {
    loadRequisitions();
  }, [page, statusFilter]);

  const loadRequisitions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(perPage) });
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await apiClient.get(`/ward-supply/requisitions?${params}`);
      if (data.success) {
        setRequisitions(data.data);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load requisitions:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    try {
      await apiClient.patch(`/ward-supply/requisitions/${id}/approve`);
      loadRequisitions();
    } catch (err) { console.error(err); }
  };

  const handleDispatch = async (id: string) => {
    try {
      await apiClient.patch(`/ward-supply/requisitions/${id}/dispatch`);
      loadRequisitions();
    } catch (err) { console.error(err); }
  };

  const handleReject = async (id: string) => {
    try {
      await apiClient.patch(`/ward-supply/requisitions/${id}/reject`, { reason: 'Rejected by admin' });
      loadRequisitions();
    } catch (err) { console.error(err); }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Ward Supply</h1>
            <p className="text-gray-400 text-sm mt-1">Manage ward inventory requisitions and dispatches</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">
            <Plus size={16} /> New Requisition
          </button>
        </div>

        {/* Status Filters */}
        <div className="flex gap-3">
          {['', 'pending', 'approved', 'dispatched', 'rejected'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${
                statusFilter === s
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-gray-400 border border-glass-border hover:text-white'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : requisitions.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <Warehouse className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No ward requisitions found</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {requisitions.map((r) => (
                <div key={r._id} className="glass-light rounded-xl p-5 border border-glass-border">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-white font-semibold">{r.wardName}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${PRIORITY_COLORS[r.priority]}`}>
                          {r.priority}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[r.status]}`}>
                          {r.status}
                        </span>
                      </div>
                      <p className="text-gray-500 text-xs mt-1">
                        Requested by {r.requestedBy?.firstName} {r.requestedBy?.lastName} · {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    {r.status === 'pending' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleApprove(r._id)} className="flex items-center gap-1 px-3 py-1.5 bg-emerald-600/20 text-emerald-400 rounded-lg text-xs hover:bg-emerald-600/30">
                          <CheckCircle size={14} /> Approve
                        </button>
                        <button onClick={() => handleReject(r._id)} className="flex items-center gap-1 px-3 py-1.5 bg-red-600/20 text-red-400 rounded-lg text-xs hover:bg-red-600/30">
                          <XCircle size={14} /> Reject
                        </button>
                      </div>
                    )}
                    {r.status === 'approved' && (
                      <button onClick={() => handleDispatch(r._id)} className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 text-blue-400 rounded-lg text-xs hover:bg-blue-600/30">
                        <Truck size={14} /> Dispatch
                      </button>
                    )}
                  </div>

                  {/* Items */}
                  <div className="space-y-2 mt-3">
                    {r.items.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between bg-deep/50 rounded-lg px-3 py-2">
                        <span className="text-gray-300 text-sm">{item.itemName}</span>
                        <span className="text-white text-sm font-medium">
                          {item.requestedQuantity} {item.unit || 'units'}
                        </span>
                      </div>
                    ))}
                  </div>

                  {r.notes && (
                    <p className="text-gray-500 text-xs mt-3 italic">"{r.notes}"</p>
                  )}
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40">Previous</button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg max-h-[85vh] overflow-y-auto"><div className="flex items-center justify-between p-5 border-b border-gray-800 sticky top-0 bg-gray-900"><h2 className="text-lg font-semibold text-white">New Ward Requisition</h2><button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-white">✕</button></div>
            <form onSubmit={async (e) => { e.preventDefault(); setSubmitting(true); try { await apiClient.post('/ward-supply/requisitions', form); setShowCreate(false); loadRequisitions(); } catch (err) { console.error(err); } finally { setSubmitting(false); } }} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs text-gray-400 mb-1">Ward/Department *</label><input required value={form.wardName} onChange={e => setForm({...form, wardName: e.target.value})} placeholder="e.g. ICU, General Ward" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
                <div><label className="block text-xs text-gray-400 mb-1">Priority</label><select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"><option value="low">Low</option><option value="normal">Normal</option><option value="high">High</option><option value="emergency">Emergency</option></select></div>
              </div>
              <div>
                <div className="flex items-center justify-between mb-2"><label className="text-xs text-gray-400">Items</label><button type="button" onClick={() => setForm({...form, items: [...form.items, { itemName: '', requestedQuantity: '1', unit: 'units' }]})} className="text-xs text-blue-400 hover:text-blue-300">+ Add Item</button></div>
                {form.items.map((item, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 mb-2">
                    <input value={item.itemName} onChange={e => { const items = [...form.items]; items[idx] = {...items[idx], itemName: e.target.value}; setForm({...form, items}); }} placeholder="Item name" className="col-span-5 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
                    <input type="number" value={item.requestedQuantity} onChange={e => { const items = [...form.items]; items[idx] = {...items[idx], requestedQuantity: e.target.value}; setForm({...form, items}); }} className="col-span-3 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
                    <input value={item.unit} onChange={e => { const items = [...form.items]; items[idx] = {...items[idx], unit: e.target.value}; setForm({...form, items}); }} placeholder="unit" className="col-span-3 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
                    {form.items.length > 1 && <button type="button" onClick={() => { const items = form.items.filter((_, i) => i !== idx); setForm({...form, items}); }} className="col-span-1 text-red-400 hover:text-red-300 text-xs">✕</button>}
                  </div>
                ))}
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Notes</label><textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none" /></div>
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowCreate(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{submitting ? 'Creating...' : 'Create'}</button></div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
