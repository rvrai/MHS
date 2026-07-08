import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Search, Plus, ChevronLeft, ChevronRight, X, Scan, FileText, ChevronDown, ChevronUp } from 'lucide-react';

interface RadiologyOrder {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string } | string;
  imagingType: string;
  bodyPart: string;
  clinicalHistory?: string;
  orderingDoctor?: string;
  status: 'ordered' | 'in-progress' | 'completed' | 'reported';
  findings?: string;
  impression?: string;
  reportUrl?: string;
  technicianNotes?: string;
  orderedAt: string;
  completedAt?: string;
}

const IMAGING_TYPES = ['X-Ray', 'MRI', 'CT Scan', 'Ultrasound', 'Mammography', 'PET Scan', 'Bone Densitometry', 'Fluoroscopy', 'Angiography', 'Echocardiogram'];

const BODY_PARTS = ['Head', 'Neck', 'Chest', 'Abdomen', 'Pelvis', 'Spine', 'Upper Extremity', 'Lower Extremity', 'Full Body', 'Cardiac', 'Vascular'];

export default function RadiologyPage() {
  const [orders, setOrders] = useState<RadiologyOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    patientId: '', imagingType: 'X-Ray', bodyPart: '', clinicalHistory: '', orderingDoctor: '',
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const perPage = 20;

  const getPatientName = (pat: any) => {
    if (!pat) return '—';
    if (typeof pat === 'string') return pat;
    return `${pat.firstName || ''} ${pat.lastName || ''}`.trim() || '—';
  };

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      if (statusFilter !== 'all') params.status = statusFilter;
      const res = await apiClient.get('/radiology/orders', { params });
      if (res.data.success) {
        setOrders(res.data.data || []);
        setTotal(res.data.meta?.total || 0);
      }
    } catch (err: any) {
      setError('Failed to load radiology orders');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const handleAdd = async () => {
    setFormError(null);
    setFormSubmitting(true);
    try {
      await apiClient.post('/radiology/orders', {
        patientId: form.patientId,
        imagingType: form.imagingType,
        bodyPart: form.bodyPart,
        clinicalHistory: form.clinicalHistory || undefined,
        orderingDoctor: form.orderingDoctor || undefined,
      });
      setShowModal(false);
      setForm({ patientId: '', imagingType: 'X-Ray', bodyPart: '', clinicalHistory: '', orderingDoctor: '' });
      fetchOrders();
    } catch (err: any) {
      setFormError(err.response?.data?.error?.message || 'Failed to create order');
    } finally {
      setFormSubmitting(false);
    }
  };

  const toggleExpand = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const statusBadge = (status: string) => {
    const colors: Record<string, string> = {
      ordered: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
      'in-progress': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
      completed: 'bg-green-500/20 text-green-400 border-green-500/30',
      reported: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
    };
    return <span className={`px-2 py-0.5 text-xs rounded-full border ${colors[status]}`}>{status}</span>;
  };

  const statuses = ['all', 'ordered', 'in-progress', 'completed', 'reported'];
  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Radiology & Imaging</h1>
            <p className="text-gray-400 text-sm mt-1">{total} imaging orders</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> New Order
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by patient name or imaging type..." className="w-full bg-deep border border-glass-border rounded-lg pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
          </div>
          <div className="flex gap-2 overflow-x-auto">
            {statuses.map(s => (
              <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-3 py-2 text-sm rounded-lg capitalize whitespace-nowrap transition-colors ${statusFilter === s ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading radiology orders...</div>
        ) : error ? (
          <div className="text-red-400 text-center py-12">{error}</div>
        ) : orders.length === 0 ? (
          <div className="text-gray-400 text-center py-12">No imaging orders found</div>
        ) : (
          <>
            <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase w-8"></th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Patient</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Imaging Type</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Body Part</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Doctor</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Ordered</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {orders.map(order => (
                    <>
                      <tr key={order._id} className="hover:bg-white/5 transition-colors cursor-pointer" onClick={() => toggleExpand(order._id)}>
                        <td className="px-4 py-3">{expandedOrder === order._id ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}</td>
                        <td className="px-4 py-3 text-sm text-white">{getPatientName(order.patientId)}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{order.imagingType}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{order.bodyPart}</td>
                        <td className="px-4 py-3 text-sm text-gray-300">{order.orderingDoctor || '—'}</td>
                        <td className="px-4 py-3">{statusBadge(order.status)}</td>
                        <td className="px-4 py-3 text-sm text-gray-400">{new Date(order.orderedAt).toLocaleDateString()}</td>
                      </tr>
                      {expandedOrder === order._id && (
                        <tr key={`${order._id}-detail`}>
                          <td colSpan={7} className="bg-surface/50 px-8 py-4">
                            <div className="space-y-3">
                              {order.clinicalHistory && (
                                <div>
                                  <span className="text-xs text-gray-500">Clinical History:</span>
                                  <p className="text-sm text-gray-300 mt-1">{order.clinicalHistory}</p>
                                </div>
                              )}
                              {order.findings && (
                                <div>
                                  <span className="text-xs text-gray-500">Findings:</span>
                                  <p className="text-sm text-gray-300 mt-1">{order.findings}</p>
                                </div>
                              )}
                              {order.impression && (
                                <div>
                                  <span className="text-xs text-gray-500">Impression:</span>
                                  <p className="text-sm text-gray-300 mt-1">{order.impression}</p>
                                </div>
                              )}
                              {order.technicianNotes && (
                                <div>
                                  <span className="text-xs text-gray-500">Technician Notes:</span>
                                  <p className="text-sm text-gray-300 mt-1">{order.technicianNotes}</p>
                                </div>
                              )}
                              {order.reportUrl && (
                                <div className="flex items-center gap-2">
                                  <FileText className="w-4 h-4 text-blue-400" />
                                  <a href={order.reportUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:text-blue-300 underline">View Report</a>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-400">Page {page} of {totalPages || 1}</span>
              <div className="flex gap-2">
                <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30">
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-2 rounded-lg border border-glass-border text-gray-400 hover:text-white disabled:opacity-30">
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">New Imaging Order</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={(e) => { e.preventDefault(); handleAdd(); }} className="p-5 space-y-4">
                {formError && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{formError}</div>}
                <div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label>
                  <input value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})} required placeholder="Enter patient ID or name" className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Imaging Type</label>
                    <select value={form.imagingType} onChange={e => setForm({...form, imagingType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      {IMAGING_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Body Part</label>
                    <select value={form.bodyPart} onChange={e => setForm({...form, bodyPart: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      <option value="">Select...</option>
                      {BODY_PARTS.map(b => <option key={b} value={b}>{b}</option>)}
                    </select>
                  </div>
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Ordering Doctor</label>
                  <input value={form.orderingDoctor} onChange={e => setForm({...form, orderingDoctor: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>
                <div><label className="block text-xs text-gray-400 mb-1">Clinical History</label>
                  <textarea value={form.clinicalHistory} onChange={e => setForm({...form, clinicalHistory: e.target.value})} rows={2} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {formSubmitting ? 'Creating...' : 'Create Order'}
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