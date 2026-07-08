import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Plus, Search, Edit, X, ChevronDown, ChevronUp, FileText } from 'lucide-react';

interface POLineItem {
  itemName: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

interface PurchaseOrder {
  _id: string;
  poNumber: string;
  supplier: { _id: string; name: string };
  status: 'draft' | 'submitted' | 'approved' | 'ordered' | 'partially_received' | 'received' | 'closed';
  items: POLineItem[];
  totalAmount: number;
  requestedBy?: { firstName: string; lastName: string };
  createdAt: string;
  notes?: string;
}

const STATUS_COLORS: Record<string, string> = {
  draft: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  submitted: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  approved: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  ordered: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
  partially_received: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  received: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  closed: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};

const STATUS_LABELS: Record<string, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  approved: 'Approved',
  ordered: 'Ordered',
  partially_received: 'Partially Received',
  received: 'Received',
  closed: 'Closed',
};

export default function PurchaseOrdersPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const perPage = 20;

  const [form, setForm] = useState({
    supplierId: '',
    notes: '',
    items: [{ itemName: '', description: '', quantity: '1', unitPrice: '0' }] as { itemName: string; description: string; quantity: string; unitPrice: string }[],
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const { data } = await apiClient.get('/purchase-orders', { params });
      if (data.success) {
        setOrders(data.data || []);
        setTotal(data.meta?.total || 0);
      }
    } catch { setError('Failed to load purchase orders'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    try {
      const payload = {
        supplierId: form.supplierId,
        notes: form.notes || undefined,
        items: form.items.map(i => ({
          itemName: i.itemName,
          description: i.description || undefined,
          quantity: parseInt(i.quantity) || 1,
          unitPrice: parseFloat(i.unitPrice) || 0,
        })),
      };
      const { data } = await apiClient.post('/purchase-orders', payload);
      if (data.success) {
        setShowModal(false);
        setForm({ supplierId: '', notes: '', items: [{ itemName: '', description: '', quantity: '1', unitPrice: '0' }] });
        fetchOrders();
      } else {
        setModalError(data.message || 'Failed to create PO');
      }
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Failed to create PO');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (orderId: string, action: string) => {
    try {
      const { data } = await apiClient.patch(`/purchase-orders/${orderId}/${action}`);
      if (data.success) fetchOrders();
      else alert(data.message || 'Action failed');
    } catch { alert('Failed to update order'); }
  };

  const addLineItem = () => setForm(f => ({ ...f, items: [...f.items, { itemName: '', description: '', quantity: '1', unitPrice: '0' }] }));
  const removeLineItem = (idx: number) => setForm(f => ({ ...f, items: f.items.filter((_, i) => i !== idx) }));
  const updateLineItem = (idx: number, field: string, value: string) => {
    setForm(f => {
      const items = [...f.items];
      items[idx] = { ...items[idx], [field]: value };
      return { ...f, items };
    });
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Purchase Orders</h1>
            <p className="text-gray-400 text-sm mt-1">{total} orders</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> Create PO
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by PO number or supplier..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading purchase orders...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : orders.length === 0 ? <div className="text-gray-400 text-center py-12">No purchase orders found</div>
        : (
          <>
            <div className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium w-8"></th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">PO #</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Supplier</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Items</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Total</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Status</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Created</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map(o => (
                    <>
                      <tr key={o._id} className="border-b border-glass-border/50 hover:bg-white/5">
                        <td className="p-4 cursor-pointer" onClick={() => setExpandedOrder(expandedOrder === o._id ? null : o._id)}>
                          {expandedOrder === o._id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                        </td>
                        <td className="p-4 text-white text-sm font-medium">{o.poNumber}</td>
                        <td className="p-4 text-gray-300 text-sm">{o.supplier?.name || '—'}</td>
                        <td className="p-4 text-gray-300 text-sm">{o.items?.length || 0} items</td>
                        <td className="p-4 text-white text-sm font-medium">₹{o.totalAmount?.toLocaleString()}</td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-xs rounded-full border ${STATUS_COLORS[o.status] || STATUS_COLORS.draft}`}>
                            {STATUS_LABELS[o.status] || o.status}
                          </span>
                        </td>
                        <td className="p-4 text-gray-400 text-sm">{new Date(o.createdAt).toLocaleDateString()}</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            {o.status === 'draft' && (
                              <button onClick={() => handleStatusChange(o._id, 'submit')} className="text-xs text-blue-400 hover:text-blue-300">Submit</button>
                            )}
                            {o.status === 'submitted' && (
                              <button onClick={() => handleStatusChange(o._id, 'approve')} className="text-xs text-purple-400 hover:text-purple-300">Approve</button>
                            )}
                            {o.status === 'approved' && (
                              <button onClick={() => handleStatusChange(o._id, 'order')} className="text-xs text-cyan-400 hover:text-cyan-300">Order</button>
                            )}
                            {(o.status === 'ordered' || o.status === 'partially_received') && (
                              <button onClick={() => handleStatusChange(o._id, 'receive')} className="text-xs text-emerald-400 hover:text-emerald-300">Receive</button>
                            )}
                            {o.status === 'received' && (
                              <button onClick={() => handleStatusChange(o._id, 'close')} className="text-xs text-gray-400 hover:text-gray-300">Close</button>
                            )}
                          </div>
                        </td>
                      </tr>
                      {expandedOrder === o._id && (
                        <tr key={`${o._id}-items`}>
                          <td colSpan={8} className="bg-surface/50 px-8 py-4">
                            <h4 className="text-sm font-medium text-gray-300 mb-3">Line Items</h4>
                            <table className="w-full text-sm">
                              <thead>
                                <tr className="text-gray-500 text-xs">
                                  <th className="text-left pb-2">Item</th>
                                  <th className="text-left pb-2">Description</th>
                                  <th className="text-right pb-2">Qty</th>
                                  <th className="text-right pb-2">Unit Price</th>
                                  <th className="text-right pb-2">Total</th>
                                </tr>
                              </thead>
                              <tbody>
                                {o.items?.map((item, i) => (
                                  <tr key={i} className="border-t border-glass-border/30">
                                    <td className="py-2 text-white">{item.itemName}</td>
                                    <td className="py-2 text-gray-400">{item.description || '—'}</td>
                                    <td className="py-2 text-gray-300 text-right">{item.quantity}</td>
                                    <td className="py-2 text-gray-300 text-right">₹{item.unitPrice?.toLocaleString()}</td>
                                    <td className="py-2 text-white text-right font-medium">₹{item.total?.toLocaleString()}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>Page {page} of {totalPages} ({total} total)</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40">Previous</button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Create PO Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-surface border border-glass-border rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">Create Purchase Order</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {modalError && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{modalError}</div>}

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Supplier ID *</label>
                  <input required value={form.supplierId} onChange={e => setForm({...form, supplierId: e.target.value})}
                    placeholder="Enter supplier ID" className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs text-gray-400">Line Items</label>
                    <button type="button" onClick={addLineItem} className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"><Plus className="w-3 h-3" /> Add Item</button>
                  </div>
                  <div className="space-y-3">
                    {form.items.map((item, idx) => (
                      <div key={idx} className="grid grid-cols-12 gap-2 bg-deep border border-glass-border rounded-lg p-3">
                        <div className="col-span-3">
                          <input value={item.itemName} onChange={e => updateLineItem(idx, 'itemName', e.target.value)} placeholder="Item name *" required
                            className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-blue-500/50" />
                        </div>
                        <div className="col-span-3">
                          <input value={item.description} onChange={e => updateLineItem(idx, 'description', e.target.value)} placeholder="Description"
                            className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-blue-500/50" />
                        </div>
                        <div className="col-span-2">
                          <input type="number" value={item.quantity} onChange={e => updateLineItem(idx, 'quantity', e.target.value)} placeholder="Qty"
                            className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-blue-500/50" />
                        </div>
                        <div className="col-span-2">
                          <input type="number" value={item.unitPrice} onChange={e => updateLineItem(idx, 'unitPrice', e.target.value)} placeholder="Price"
                            className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs focus:outline-none focus:border-blue-500/50" />
                        </div>
                        <div className="col-span-1 flex items-center justify-center">
                          <span className="text-xs text-gray-400">₹{(parseInt(item.quantity) || 0) * (parseFloat(item.unitPrice) || 0)}</span>
                        </div>
                        <div className="col-span-1 flex items-center justify-center">
                          {form.items.length > 1 && (
                            <button type="button" onClick={() => removeLineItem(idx)} className="text-gray-500 hover:text-red-400"><X className="w-3.5 h-3.5" /></button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} rows={2}
                    placeholder="Any special instructions..." className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 resize-none" />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 text-sm hover:bg-white/5">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 disabled:opacity-50">
                    {submitting ? 'Creating...' : 'Create PO'}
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