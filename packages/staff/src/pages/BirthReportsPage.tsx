import { useEffect, useState, useCallback } from 'react';
import apiClient from '../api/client';
import { Plus, Search, X, Baby, Printer } from 'lucide-react';

interface BirthReport {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string };
  doctorId: { _id: string; firstName: string; lastName: string };
  babyGender: string;
  dateOfBirth: string;
  timeOfBirth?: string;
  birthWeight?: number;
  deliveryType?: string;
  apgarScore?: number;
  createdAt: string;
}

export default function BirthReportsPage() {
  const [reports, setReports] = useState<BirthReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const perPage = 20;

  const [form, setForm] = useState({
    patientId: '', doctorId: '', babyGender: '', dateOfBirth: '',
    timeOfBirth: '', birthWeight: '', deliveryType: 'normal', apgarScore: '', description: '',
  });

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/birth-reports?page=${page}&limit=${perPage}`);
      if (data.success) { setReports(data.data || []); setTotal(data.meta?.total || 0); }
    } catch {} finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setModalError(null);
    try {
      const { data } = await apiClient.post('/birth-reports', {
        patientId: form.patientId, doctorId: form.doctorId, babyGender: form.babyGender,
        dateOfBirth: form.dateOfBirth, timeOfBirth: form.timeOfBirth || undefined,
        birthWeight: form.birthWeight ? parseInt(form.birthWeight) : undefined,
        deliveryType: form.deliveryType,
        apgarScore: form.apgarScore ? parseInt(form.apgarScore) : undefined,
        description: form.description || undefined,
      });
      if (data.success) {
        setShowModal(false);
        setForm({ patientId: '', doctorId: '', babyGender: '', dateOfBirth: '', timeOfBirth: '', birthWeight: '', deliveryType: 'normal', apgarScore: '', description: '' });
        fetchReports();
      } else setModalError(data.message || 'Failed');
    } catch (err: any) { setModalError(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-3xl font-bold">Birth Reports</h1><p className="text-gray-400 mt-1">{total} reports</p></div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500"><Plus className="w-4 h-4"/> Record Birth</button>
        </div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : reports.length === 0 ? <div className="text-gray-400 text-center py-12">No birth reports</div> : (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"><table className="w-full"><thead><tr className="border-b border-gray-800"><th className="p-4 text-xs text-gray-400 text-left">Patient</th><th className="p-4 text-xs text-gray-400 text-left">Doctor</th><th className="p-4 text-xs text-gray-400 text-left">Gender</th><th className="p-4 text-xs text-gray-400 text-left">Date</th><th className="p-4 text-xs text-gray-400 text-left">Weight</th><th className="p-4 text-xs text-gray-400 text-left">APGAR</th><th className="p-4 text-xs text-gray-400 text-left">Actions</th></tr></thead><tbody className="divide-y divide-gray-800">{reports.map(r => (<tr key={r._id} className="hover:bg-white/5"><td className="p-4 text-sm text-white">{r.patientId?.firstName} {r.patientId?.lastName}</td><td className="p-4 text-sm text-gray-300">{r.doctorId?.firstName} {r.doctorId?.lastName}</td><td className="p-4 text-sm text-gray-300 capitalize">{r.babyGender}</td><td className="p-4 text-sm text-gray-300">{new Date(r.dateOfBirth).toLocaleDateString()}</td><td className="p-4 text-sm text-gray-300">{r.birthWeight ? `${r.birthWeight}g` : '—'}</td><td className="p-4 text-sm text-gray-300">{r.apgarScore ?? '—'}</td><td className="p-4"><button onClick={() => window.open(`/api/observations/${r._id}/print`, '_blank')} className="flex items-center gap-1 px-2 py-1 bg-purple-600/20 text-purple-400 rounded text-xs hover:bg-purple-600/30"><Printer size={12} /> Print</button></td></tr>))}</tbody></table></div>
        )}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold">Record Birth</h2><button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div>
          <form onSubmit={handleSubmit} className="p-5 space-y-4">{modalError && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{modalError}</div>}
            <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input required value={form.patientId} onChange={e=>setForm({...form,patientId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Doctor ID *</label><input required value={form.doctorId} onChange={e=>setForm({...form,doctorId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div>
            <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Date of Birth *</label><input required type="date" value={form.dateOfBirth} onChange={e=>setForm({...form,dateOfBirth:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Time</label><input type="time" value={form.timeOfBirth} onChange={e=>setForm({...form,timeOfBirth:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div>
            <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Gender *</label><select required value={form.babyGender} onChange={e=>setForm({...form,babyGender:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"><option value="">Select...</option><option value="male">Male</option><option value="female">Female</option></select></div><div><label className="block text-xs text-gray-400 mb-1">Weight (g)</label><input type="number" value={form.birthWeight} onChange={e=>setForm({...form,birthWeight:e.target.value})} placeholder="3200" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div>
            <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Delivery</label><select value={form.deliveryType} onChange={e=>setForm({...form,deliveryType:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"><option value="normal">Normal</option><option value="c-section">C-Section</option></select></div><div><label className="block text-xs text-gray-400 mb-1">APGAR (0-10)</label><input type="number" min="0" max="10" value={form.apgarScore} onChange={e=>setForm({...form,apgarScore:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div>
            <div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowModal(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 disabled:opacity-50">{submitting?'Recording...':'Record Birth'}</button></div>
          </form></div></div>
        )}
      </div>
    </div>
  );
}