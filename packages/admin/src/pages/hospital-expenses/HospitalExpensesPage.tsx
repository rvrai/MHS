import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { DollarSign, Plus, CheckCircle } from 'lucide-react';

interface HospitalExpense {
  _id: string;
  expenseType: string;
  amount: number;
  description: string;
  expenseDate: string;
  vendor?: string;
  status: string;
  recordedBy?: { firstName: string; lastName: string };
}

interface ExpenseSummary {
  byType: Record<string, number>;
  grandTotal: number;
  count: number;
}

const TYPE_COLORS: Record<string, string> = {
  utility: 'bg-amber-500/20 text-amber-400',
  maintenance: 'bg-blue-500/20 text-blue-400',
  equipment: 'bg-purple-500/20 text-purple-400',
  supplies: 'bg-emerald-500/20 text-emerald-400',
  food: 'bg-orange-500/20 text-orange-400',
  cleaning: 'bg-cyan-500/20 text-cyan-400',
  security: 'bg-red-500/20 text-red-400',
  transport: 'bg-indigo-500/20 text-indigo-400',
  marketing: 'bg-pink-500/20 text-pink-400',
  insurance: 'bg-teal-500/20 text-teal-400',
  license: 'bg-gray-500/20 text-gray-400',
  training: 'bg-lime-500/20 text-lime-400',
  other: 'bg-gray-500/20 text-gray-400',
};

export default function HospitalExpensesPage() {
  const [expenses, setExpenses] = useState<HospitalExpense[]>([]);
  const [summary, setSummary] = useState<ExpenseSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ expenseType: 'utility', amount: '', description: '', expenseDate: new Date().toISOString().split('T')[0], vendor: '' });
  const types = ['utility', 'maintenance', 'equipment', 'supplies', 'food', 'cleaning', 'security', 'transport', 'marketing', 'insurance', 'license', 'training', 'other'];
  const perPage = 20;

  useEffect(() => {
    loadExpenses();
    loadSummary();
  }, [page]);

  const loadExpenses = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/hospital-expenses?page=${page}&limit=${perPage}`);
      if (data.success) {
        setExpenses(data.data);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load expenses:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      const { data } = await apiClient.get('/hospital-expenses/summary');
      if (data.success) setSummary(data.data);
    } catch (err) {
      console.error('Failed to load summary:', err);
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Hospital Expenses</h1>
            <p className="text-gray-400 text-sm mt-1">Track operational expenses by category</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">
            <Plus size={16} /> Record Expense
          </button>
        </div>

        {/* Summary */}
        {summary && (
          <div className="glass-light rounded-xl p-5 border border-glass-border">
            <h3 className="text-lg font-semibold text-white mb-3">Expense Summary</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(summary.byType).map(([type, amount]) => (
                <div key={type} className="flex justify-between items-center">
                  <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${TYPE_COLORS[type] || ''}`}>
                    {type}
                  </span>
                  <span className="text-white text-sm font-medium">₹{amount.toLocaleString()}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-glass-border flex justify-between">
              <span className="text-gray-400 text-sm">Grand Total ({summary.count} expenses)</span>
              <span className="text-white text-lg font-bold">₹{summary.grandTotal.toLocaleString()}</span>
            </div>
          </div>
        )}

        {/* Expenses Table */}
        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : expenses.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <DollarSign className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No expenses recorded yet</p>
          </div>
        ) : (
          <>
            <div className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Type</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Description</th>
                    <th className="text-right p-4 text-xs uppercase text-gray-400">Amount</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Vendor</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Date</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((e) => (
                    <tr key={e._id} className="border-b border-glass-border/50 hover:bg-white/5">
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${TYPE_COLORS[e.expenseType] || ''}`}>
                          {e.expenseType}
                        </span>
                      </td>
                      <td className="p-4 text-gray-300 text-sm max-w-xs truncate">{e.description}</td>
                      <td className="p-4 text-white text-sm text-right font-medium">₹{e.amount.toLocaleString()}</td>
                      <td className="p-4 text-gray-400 text-sm">{e.vendor || '—'}</td>
                      <td className="p-4 text-gray-400 text-sm">{new Date(e.expenseDate).toLocaleDateString()}</td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full ${
                          e.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' :
                          e.status === 'pending' ? 'bg-amber-500/20 text-amber-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {e.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold text-white">Record Expense</h2><button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-white">✕</button></div>
            <form onSubmit={async (e) => { e.preventDefault(); setSubmitting(true); try { await apiClient.post('/hospital-expenses', { ...form, amount: parseFloat(form.amount) }); setShowCreate(false); loadExpenses(); loadSummary(); } catch (err) { console.error(err); } finally { setSubmitting(false); } }} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs text-gray-400 mb-1">Type *</label><select required value={form.expenseType} onChange={e => setForm({...form, expenseType: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">{types.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                <div><label className="block text-xs text-gray-400 mb-1">Amount (₹) *</label><input required type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs text-gray-400 mb-1">Date *</label><input type="date" required value={form.expenseDate} onChange={e => setForm({...form, expenseDate: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
                <div><label className="block text-xs text-gray-400 mb-1">Vendor</label><input value={form.vendor} onChange={e => setForm({...form, vendor: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
              </div>
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowCreate(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{submitting ? 'Recording...' : 'Record'}</button></div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
