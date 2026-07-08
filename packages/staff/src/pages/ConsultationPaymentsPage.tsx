import { useEffect, useState, useCallback } from 'react';
import apiClient from '../api/client';
import { Plus, X, CreditCard } from 'lucide-react';

interface ConsultationPayment {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string };
  doctorId: { _id: string; firstName: string; lastName: string };
  cashAmount: number; chequeAmount: number; cardAmount: number; thirdPartyAmount: number;
  totalAmount: number; paymentDate: string; notes?: string;
}

export default function ConsultationPaymentsPage() {
  const [payments, setPayments] = useState<ConsultationPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const perPage = 20;

  const [form, setForm] = useState({
    patientId: '', doctorId: '', cashAmount: '', chequeAmount: '',
    cardAmount: '', thirdPartyAmount: '', notes: '', paymentDate: new Date().toISOString().split('T')[0],
  });

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/consultation-payments?doctor=me&page=${page}&limit=${perPage}`);
      if (data.success) { setPayments(data.data || []); setTotal(data.meta?.total || 0); }
    } catch {} finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchPayments(); }, [fetchPayments]);

  const totalAmount = () => (parseFloat(form.cashAmount) || 0) + (parseFloat(form.chequeAmount) || 0) + (parseFloat(form.cardAmount) || 0) + (parseFloat(form.thirdPartyAmount) || 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true); setModalError(null);
    try {
      const { data } = await apiClient.post('/consultation-payments', {
        patientId: form.patientId, doctorId: form.doctorId,
        cashAmount: parseFloat(form.cashAmount) || 0, chequeAmount: parseFloat(form.chequeAmount) || 0,
        cardAmount: parseFloat(form.cardAmount) || 0, thirdPartyAmount: parseFloat(form.thirdPartyAmount) || 0,
        notes: form.notes || undefined, paymentDate: form.paymentDate,
      });
      if (data.success) {
        setShowModal(false);
        setForm({ patientId: '', doctorId: '', cashAmount: '', chequeAmount: '', cardAmount: '', thirdPartyAmount: '', notes: '', paymentDate: new Date().toISOString().split('T')[0] });
        fetchPayments();
      } else setModalError(data.message || 'Failed');
    } catch (err: any) { setModalError(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-3xl font-bold">Consultation Payments</h1><p className="text-gray-400 mt-1">{total} payments (My patients)</p></div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500"><Plus className="w-4 h-4" /> Record Payment</button>
        </div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : payments.length === 0 ? <div className="text-gray-400 text-center py-12">No payments recorded</div> : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"><table className="w-full"><thead><tr className="border-b border-gray-800"><th className="p-4 text-xs text-gray-400 text-left">Patient</th><th className="p-4 text-xs text-gray-400 text-left">Cash</th><th className="p-4 text-xs text-gray-400 text-left">Card</th><th className="p-4 text-xs text-gray-400 text-left">Cheque</th><th className="p-4 text-xs text-gray-400 text-left">3rd Party</th><th className="p-4 text-xs text-gray-400 text-left">Total</th><th className="p-4 text-xs text-gray-400 text-left">Date</th></tr></thead><tbody className="divide-y divide-gray-800">{payments.map(p => (<tr key={p._id} className="hover:bg-white/5"><td className="p-4 text-sm text-white">{p.patientId?.firstName} {p.patientId?.lastName}</td><td className="p-4 text-sm text-gray-300">₹{p.cashAmount}</td><td className="p-4 text-sm text-gray-300">₹{p.cardAmount}</td><td className="p-4 text-sm text-gray-300">₹{p.chequeAmount}</td><td className="p-4 text-sm text-gray-300">₹{p.thirdPartyAmount}</td><td className="p-4 text-sm text-white font-medium">₹{p.totalAmount}</td><td className="p-4 text-sm text-gray-400">{new Date(p.paymentDate).toLocaleDateString()}</td></tr>))}</tbody></table></div>
        )}
        {showModal && (<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold">Record Payment</h2><button onClick={()=>setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div><form onSubmit={handleSubmit} className="p-5 space-y-4">{modalError&&<div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{modalError}</div>}<div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input required value={form.patientId} onChange={e=>setForm({...form,patientId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Doctor ID *</label><input required value={form.doctorId} onChange={e=>setForm({...form,doctorId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div><label className="block text-xs text-gray-400 mb-1">Payment Date</label><input type="date" value={form.paymentDate} onChange={e=>setForm({...form,paymentDate:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Cash (₹)</label><input type="number" min="0" value={form.cashAmount} onChange={e=>setForm({...form,cashAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Card (₹)</label><input type="number" min="0" value={form.cardAmount} onChange={e=>setForm({...form,cardAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Cheque (₹)</label><input type="number" min="0" value={form.chequeAmount} onChange={e=>setForm({...form,chequeAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">3rd Party (₹)</label><input type="number" min="0" value={form.thirdPartyAmount} onChange={e=>setForm({...form,thirdPartyAmount:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div className="bg-gray-800 rounded-lg p-3 text-right"><span className="text-xs text-gray-400">Total: </span><span className="text-white font-bold">₹{totalAmount()}</span></div><div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowModal(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 disabled:opacity-50">{submitting?'Recording...':'Record Payment'}</button></div></form></div></div>)}
      </div>
    </div>
  );
}