import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { CreditCard, TrendingUp, Plus } from 'lucide-react';

interface ConsultationPayment {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string };
  doctorId: { _id: string; firstName: string; lastName: string };
  cashAmount: number;
  chequeAmount: number;
  cardAmount: number;
  thirdPartyAmount: number;
  totalAmount: number;
  paymentDate: string;
  notes?: string;
}

interface DailySummary {
  totalCash: number;
  totalCheque: number;
  totalCard: number;
  totalThirdParty: number;
  grandTotal: number;
  paymentCount: number;
}

export default function ConsultationPaymentsPage() {
  const [payments, setPayments] = useState<ConsultationPayment[]>([]);
  const [summary, setSummary] = useState<DailySummary | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ patientId: '', doctorId: '', cashAmount: '0', chequeAmount: '0', cardAmount: '0', thirdPartyAmount: '0', paymentDate: new Date().toISOString().split('T')[0] });
  const calcTotal = () => [form.cashAmount, form.chequeAmount, form.cardAmount, form.thirdPartyAmount].reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 20;

  useEffect(() => {
    loadPayments();
    loadSummary();
  }, [page]);

  const loadPayments = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/consultation-payments?page=${page}&limit=${perPage}`);
      if (data.success) {
        setPayments(data.data);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load payments:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadSummary = async () => {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data } = await apiClient.get(`/consultation-payments/summary?date=${today}`);
      if (data.success) {
        setSummary(data.data);
      }
    } catch (err) {
      console.error('Failed to load summary:', err);
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white">Consultation Payments</h1><p className="text-gray-400 text-sm mt-1">Per-visit payment tracking</p></div><button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500"><Plus size={16} /> Record Payment</button></div>
        </div>

        {/* Daily Summary */}
        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {[
              { label: 'Cash', value: summary.totalCash, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
              { label: 'Cheque', value: summary.totalCheque, color: 'text-blue-400', bg: 'bg-blue-500/10' },
              { label: 'Card', value: summary.totalCard, color: 'text-purple-400', bg: 'bg-purple-500/10' },
              { label: 'Third Party', value: summary.totalThirdParty, color: 'text-amber-400', bg: 'bg-amber-500/10' },
              { label: 'Grand Total', value: summary.grandTotal, color: 'text-white', bg: 'bg-blue-600/20' },
            ].map(card => (
              <div key={card.label} className={`${card.bg} rounded-xl p-4 border border-glass-border`}>
                <p className="text-gray-400 text-xs">{card.label}</p>
                <p className={`text-xl font-bold mt-1 ${card.color}`}>₹{card.value.toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}

        {/* Payments Table */}
        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : payments.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <CreditCard className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No consultation payments recorded</p>
          </div>
        ) : (
          <>
            <div className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Patient</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Doctor</th>
                    <th className="text-right p-4 text-xs uppercase text-gray-400">Cash</th>
                    <th className="text-right p-4 text-xs uppercase text-gray-400">Cheque</th>
                    <th className="text-right p-4 text-xs uppercase text-gray-400">Card</th>
                    <th className="text-right p-4 text-xs uppercase text-gray-400">3rd Party</th>
                    <th className="text-right p-4 text-xs uppercase text-gray-400">Total</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p._id} className="border-b border-glass-border/50 hover:bg-white/5">
                      <td className="p-4 text-white text-sm">
                        {p.patientId?.firstName} {p.patientId?.lastName}
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        Dr. {p.doctorId?.firstName} {p.doctorId?.lastName}
                      </td>
                      <td className="p-4 text-emerald-400 text-sm text-right">₹{p.cashAmount.toLocaleString()}</td>
                      <td className="p-4 text-blue-400 text-sm text-right">₹{p.chequeAmount.toLocaleString()}</td>
                      <td className="p-4 text-purple-400 text-sm text-right">₹{p.cardAmount.toLocaleString()}</td>
                      <td className="p-4 text-amber-400 text-sm text-right">₹{p.thirdPartyAmount.toLocaleString()}</td>
                      <td className="p-4 text-white font-semibold text-sm text-right">₹{p.totalAmount.toLocaleString()}</td>
                      <td className="p-4 text-gray-400 text-sm">
                        {new Date(p.paymentDate).toLocaleDateString()}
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
      {showCreate && <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold text-white">Record Payment</h2><button onClick={()=>setShowCreate(false)} className="text-gray-400 hover:text-white">✕</button></div><form onSubmit={async(e)=>{e.preventDefault();setSubmitting(true);try{const total=calcTotal();await apiClient.post('/consultation-payments',{...form,cashAmount:parseFloat(form.cashAmount)||0,chequeAmount:parseFloat(form.chequeAmount)||0,cardAmount:parseFloat(form.cardAmount)||0,thirdPartyAmount:parseFloat(form.thirdPartyAmount)||0,totalAmount:total});setShowCreate(false);loadPayments();loadSummary()}catch(err){console.error(err)}finally{setSubmitting(false)}}} className="p-5 space-y-4"><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input required value={form.patientId} onChange={e=>setForm({...form,patientId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Doctor ID *</label><input required value={form.doctorId} onChange={e=>setForm({...form,doctorId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div><label className="block text-xs text-gray-400 mb-1">Date</label><input type="date" value={form.paymentDate} onChange={e=>setForm({...form,paymentDate:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Cash (₹)</label><input type="number" value={form.cashAmount} onChange={e=>setForm({...form,cashAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Cheque (₹)</label><input type="number" value={form.chequeAmount} onChange={e=>setForm({...form,chequeAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Card (₹)</label><input type="number" value={form.cardAmount} onChange={e=>setForm({...form,cardAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Third Party (₹)</label><input type="number" value={form.thirdPartyAmount} onChange={e=>setForm({...form,thirdPartyAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div className="text-right text-sm text-white">Total: <span className="font-bold text-lg">₹{calcTotal().toLocaleString()}</span></div><div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowCreate(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{submitting?'Recording...':'Record'}</button></div></form></div></div>}
    </DashboardShell>
  );
}
