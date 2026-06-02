import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Plus, X, Receipt, DollarSign, CreditCard, Search } from 'lucide-react';

interface Invoice {
  _id: string;
  invoiceNumber: string;
  patientId: string;
  invoiceDate: string;
  grandTotal: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: string;
  visitType: string;
}

interface OutstandingData {
  invoices: Invoice[];
  totalOutstanding: number;
  count: number;
}

export default function BillingPage() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [outstanding, setOutstanding] = useState<OutstandingData | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState<string | null>(null);
  const [paymentForm, setPaymentForm] = useState({ amount: 0, method: 'cash', reference: '' });
  const [invoiceForm, setInvoiceForm] = useState({
    patientId: '', visitType: 'op',
    items: [{ description: '', category: 'consultation', unitPrice: 0, quantity: 1, taxRate: 0 }],
  });
  const [formSubmitting, setFormSubmitting] = useState(false);

  const perPage = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (statusFilter) params.paymentStatus = statusFilter;
      const [invRes, outRes] = await Promise.all([
        apiClient.get('/billing/invoices', { params }),
        apiClient.get('/billing/outstanding'),
      ]);
      if (invRes.data.success) { setInvoices(invRes.data.data); setTotal(invRes.data.meta?.total || 0); }
      if (outRes.data.success) setOutstanding(outRes.data.data);
    } catch {
      setTotal(0);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCreateInvoice = async () => {
    setFormSubmitting(true);
    try {
      await apiClient.post('/billing/invoices', invoiceForm);
      setShowInvoiceModal(false);
      setInvoiceForm({ patientId: '', visitType: 'op', items: [{ description: '', category: 'consultation', unitPrice: 0, quantity: 1, taxRate: 0 }] });
      fetchData();
    } catch (err: any) { alert(err.response?.data?.error?.message || 'Failed'); }
    finally { setFormSubmitting(false); }
  };

  const handlePayment = async () => {
    if (!showPaymentModal) return;
    try {
      await apiClient.post(`/billing/invoices/${showPaymentModal}/payment`, paymentForm);
      setShowPaymentModal(null);
      fetchData();
    } catch (err: any) { alert(err.response?.data?.error?.message || 'Failed'); }
  };

  const addItem = () => setInvoiceForm(f => ({
    ...f, items: [...f.items, { description: '', category: 'consultation', unitPrice: 0, quantity: 1, taxRate: 0 }]
  }));

  const removeItem = (i: number) => {
    if (invoiceForm.items.length <= 1) return;
    setInvoiceForm(f => ({ ...f, items: f.items.filter((_, idx) => idx !== i) }));
  };

  const statusBadge = (s: string) => {
    const c: Record<string, string> = { paid: 'bg-emerald-500/20 text-emerald-400', partial: 'bg-amber-500/20 text-amber-400', unpaid: 'bg-red-500/20 text-red-400', refunded: 'bg-gray-500/20 text-gray-400' };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c[s] || ''}`}>{s}</span>;
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Billing</h1>
            <p className="text-gray-400 text-sm mt-1">{total} invoices</p>
          </div>
          <button onClick={() => setShowInvoiceModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500">
            <Plus className="w-4 h-4" /> New Invoice
          </button>
        </div>

        {/* Outstanding Card */}
        {outstanding && (
          <div className="glass-light rounded-xl p-4 border border-glass-border flex items-center gap-6">
            <div className="bg-red-500/10 p-3 rounded-lg"><Receipt className="w-5 h-5 text-red-400" /></div>
            <div><p className="text-xs text-gray-400 uppercase">Outstanding</p><p className="text-xl font-bold text-white">₹{outstanding.totalOutstanding.toLocaleString()}</p></div>
            <div className="w-px h-10 bg-glass-border" />
            <div><p className="text-xs text-gray-400">Invoices</p><p className="text-lg font-semibold text-white">{outstanding.count}</p></div>
          </div>
        )}

        {/* Filter */}
        <div className="flex gap-3">
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
            <option value="">All Status</option>
            <option value="paid">Paid</option><option value="partial">Partial</option><option value="unpaid">Unpaid</option>
          </select>
        </div>

        {/* Table */}
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div>
        : invoices.length === 0 ? <div className="text-gray-400 text-center py-12">No invoices</div>
        : (
          <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
            <table className="w-full">
              <thead><tr className="border-b border-glass-border text-left">
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Invoice #</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Date</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Total</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Paid</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Balance</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Status</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Action</th>
              </tr></thead>
              <tbody className="divide-y divide-glass-border">
                {invoices.map(inv => (
                  <tr key={inv._id} className="hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-blue-400 font-mono">{inv.invoiceNumber}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{new Date(inv.invoiceDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3 text-sm text-white">₹{inv.grandTotal.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-emerald-400">₹{inv.paidAmount.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-red-400">₹{inv.balanceAmount.toLocaleString()}</td>
                    <td className="px-4 py-3">{statusBadge(inv.paymentStatus)}</td>
                    <td className="px-4 py-3">
                      {inv.paymentStatus !== 'paid' && (
                        <button onClick={() => { setShowPaymentModal(inv._id); setPaymentForm({ amount: inv.balanceAmount, method: 'cash', reference: '' }); }}
                          className="text-xs px-3 py-1 bg-emerald-500/10 text-emerald-400 rounded-lg hover:bg-emerald-500/20">
                          <CreditCard className="w-3 h-3 inline mr-1" />Pay
                        </button>
                      )}
                    </td>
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

        {/* New Invoice Modal */}
        {showInvoiceModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">New Invoice</h2>
                <button onClick={() => setShowInvoiceModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label>
                    <input value={invoiceForm.patientId} onChange={e => setInvoiceForm({...invoiceForm, patientId: e.target.value})} required
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" />
                  </div>
                  <div><label className="block text-xs text-gray-400 mb-1">Visit Type</label>
                    <select value={invoiceForm.visitType} onChange={e => setInvoiceForm({...invoiceForm, visitType: e.target.value})}
                      className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                      <option value="op">OP</option><option value="ip">IP</option><option value="emergency">Emergency</option>
                    </select>
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2"><span className="text-xs text-gray-400">Line Items</span>
                    <button onClick={addItem} className="text-xs text-blue-400 hover:text-blue-300">+ Add Item</button>
                  </div>
                  {invoiceForm.items.map((item, i) => (
                    <div key={i} className="grid grid-cols-12 gap-2 mb-2 items-end">
                      <div className="col-span-3"><input value={item.description} onChange={e => { const items = [...invoiceForm.items]; items[i].description = e.target.value; setInvoiceForm({...invoiceForm, items}); }}
                        className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" placeholder="Description" /></div>
                      <div className="col-span-2"><select value={item.category} onChange={e => { const items = [...invoiceForm.items]; items[i].category = e.target.value; setInvoiceForm({...invoiceForm, items}); }}
                        className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs">
                        <option value="consultation">Consult</option><option value="lab">Lab</option><option value="pharmacy">Pharmacy</option>
                        <option value="radiology">Radiology</option><option value="room">Room</option><option value="procedure">Procedure</option><option value="misc">Misc</option></select></div>
                      <div className="col-span-2"><input type="number" value={item.unitPrice} onChange={e => { const items = [...invoiceForm.items]; items[i].unitPrice = +e.target.value; setInvoiceForm({...invoiceForm, items}); }}
                        className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" placeholder="Price" /></div>
                      <div className="col-span-1"><input type="number" value={item.quantity} onChange={e => { const items = [...invoiceForm.items]; items[i].quantity = +e.target.value; setInvoiceForm({...invoiceForm, items}); }}
                        className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" /></div>
                      <div className="col-span-2"><input type="number" value={item.taxRate} onChange={e => { const items = [...invoiceForm.items]; items[i].taxRate = +e.target.value; setInvoiceForm({...invoiceForm, items}); }}
                        className="w-full bg-surface border border-glass-border rounded px-2 py-1.5 text-white text-xs" placeholder="Tax%" /></div>
                      <div className="col-span-1"><span className="text-xs text-gray-300">₹{(item.unitPrice * item.quantity * (1 + item.taxRate/100)).toFixed(0)}</span></div>
                      <div className="col-span-1"><button onClick={() => removeItem(i)} className="text-red-400 text-xs">×</button></div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between text-sm text-white pt-2 border-t border-glass-border">
                  <span>Total: ₹{invoiceForm.items.reduce((s, i) => s + i.unitPrice * i.quantity * (1 + i.taxRate/100), 0).toFixed(2)}</span>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setShowInvoiceModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 text-sm">Cancel</button>
                  <button onClick={handleCreateInvoice} disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm disabled:opacity-50">
                    {formSubmitting ? 'Creating...' : 'Create Invoice'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Payment Modal */}
        {showPaymentModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-sm p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">Record Payment</h2>
                <button onClick={() => setShowPaymentModal(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Amount *</label>
                <input type="number" value={paymentForm.amount} onChange={e => setPaymentForm({...paymentForm, amount: +e.target.value})}
                  className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" />
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Method</label>
                <select value={paymentForm.method} onChange={e => setPaymentForm({...paymentForm, method: e.target.value})}
                  className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                  <option value="cash">Cash</option><option value="card">Card</option><option value="upi">UPI</option><option value="insurance">Insurance</option>
                </select>
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Reference</label>
                <input value={paymentForm.reference} onChange={e => setPaymentForm({...paymentForm, reference: e.target.value})}
                  className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" />
              </div>
              <button onClick={handlePayment} className="w-full py-2.5 bg-emerald-600 text-white rounded-lg font-medium hover:bg-emerald-500">
                Record Payment
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}