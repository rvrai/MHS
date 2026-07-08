import { useEffect, useState, useCallback } from 'react';
import apiClient from '../api/client';
import { Plus, X, Activity, ChevronLeft, ChevronRight } from 'lucide-react';

interface OperationReport {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string };
  surgeonId: { _id: string; firstName: string; lastName: string };
  anesthetistId?: { _id: string; firstName: string; lastName: string };
  procedureName: string;
  operationDate: string;
  operationTheater?: string;
  preOpDiagnosis: string;
  postOpDiagnosis?: string;
  findings?: string;
  complications?: string;
  status: 'scheduled' | 'in_progress' | 'completed' | 'report_pending' | 'closed';
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  scheduled: 'bg-blue-500/20 text-blue-400', in_progress: 'bg-yellow-500/20 text-yellow-400',
  completed: 'bg-green-500/20 text-green-400', report_pending: 'bg-purple-500/20 text-purple-400',
  closed: 'bg-gray-500/20 text-gray-400',
};

export default function OperationReportsPage() {
  const [reports, setReports] = useState<OperationReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const perPage = 20;

  const [form, setForm] = useState({
    patientId: '', surgeonId: '', anesthetistId: '', procedureName: '',
    operationDate: '', operationTheater: '', preOpDiagnosis: '', postOpDiagnosis: '',
    findings: '', complications: '',
  });

  const fetchReports = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/operation-reports?page=${page}&limit=${perPage}`);
      if (data.success) { setReports(data.data || []); setTotal(data.meta?.total || 0); }
    } catch {} finally { setLoading(false); }
  }, [page]);

  useEffect(() => { fetchReports(); }, [fetchReports]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setModalError(null);
    try {
      const payload: any = {
        patientId: form.patientId, surgeonId: form.surgeonId,
        anesthetistId: form.anesthetistId || undefined,
        procedureName: form.procedureName, operationDate: form.operationDate,
        operationTheater: form.operationTheater || undefined,
        preOpDiagnosis: form.preOpDiagnosis,
        postOpDiagnosis: form.postOpDiagnosis || undefined,
        findings: form.findings || undefined,
        complications: form.complications || undefined,
      };
      const { data } = await apiClient.post('/operation-reports', payload);
      if (data.success) {
        setShowModal(false);
        setForm({ patientId: '', surgeonId: '', anesthetistId: '', procedureName: '', operationDate: '', operationTheater: '', preOpDiagnosis: '', postOpDiagnosis: '', findings: '', complications: '' });
        fetchReports();
      } else setModalError(data.message || 'Failed');
    } catch (err: any) { setModalError(err.response?.data?.message || 'Failed'); }
    finally { setSubmitting(false); }
  };

  const handleStatusUpdate = async (id: string, status: string) => {
    try {
      const { data } = await apiClient.put(`/operation-reports/${id}/status`, { status });
      if (data.success) fetchReports();
      else alert(data.message || 'Update failed');
    } catch { alert('Failed'); }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-3xl font-bold">Operation Reports</h1><p className="text-gray-400 mt-1">{total} reports</p></div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500"><Plus className="w-4 h-4"/> Schedule Operation</button>
        </div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : reports.length === 0 ? <div className="text-gray-400 text-center py-12">No operation reports</div> : (
          <>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden"><table className="w-full"><thead><tr className="border-b border-gray-800"><th className="p-4 text-xs text-gray-400 text-left">Patient</th><th className="p-4 text-xs text-gray-400 text-left">Procedure</th><th className="p-4 text-xs text-gray-400 text-left">Surgeon</th><th className="p-4 text-xs text-gray-400 text-left">Date</th><th className="p-4 text-xs text-gray-400 text-left">OT</th><th className="p-4 text-xs text-gray-400 text-left">Status</th><th className="p-4 text-xs text-gray-400 text-left">Actions</th></tr></thead><tbody className="divide-y divide-gray-800">{reports.map(r => (<tr key={r._id} className="hover:bg-white/5"><td className="p-4 text-sm text-white">{r.patientId?.firstName} {r.patientId?.lastName}</td><td className="p-4 text-sm text-gray-300">{r.procedureName}</td><td className="p-4 text-sm text-gray-300">{r.surgeonId?.firstName} {r.surgeonId?.lastName}</td><td className="p-4 text-sm text-gray-300">{new Date(r.operationDate).toLocaleDateString()}</td><td className="p-4 text-sm text-gray-300">{r.operationTheater || '—'}</td><td className="p-4"><span className={`px-2 py-0.5 text-xs rounded-full ${STATUS_COLORS[r.status] || STATUS_COLORS.scheduled}`}>{r.status.replace('_',' ')}</span></td><td className="p-4"><div className="flex gap-2">{r.status === 'scheduled' && <button onClick={()=>handleStatusUpdate(r._id,'in_progress')} className="text-xs text-yellow-400 hover:text-yellow-300">Start</button>}{r.status === 'in_progress' && <button onClick={()=>handleStatusUpdate(r._id,'completed')} className="text-xs text-green-400 hover:text-green-300">Complete</button>}{r.status === 'completed' && <button onClick={()=>handleStatusUpdate(r._id,'report_pending')} className="text-xs text-purple-400 hover:text-purple-300">Report</button>}{r.status === 'report_pending' && <button onClick={()=>handleStatusUpdate(r._id,'closed')} className="text-xs text-gray-400 hover:text-gray-300">Close</button>}</div></td></tr>))}</tbody></table></div>
            {totalPages > 1 && <div className="flex items-center justify-between text-sm text-gray-400"><span>Page {page} of {totalPages}</span><div className="flex gap-2"><button onClick={()=>setPage(p=>Math.max(1,p-1))} disabled={page===1} className="p-2 rounded-lg border border-gray-800 disabled:opacity-30"><ChevronLeft className="w-4 h-4"/></button><button onClick={()=>setPage(p=>Math.min(totalPages,p+1))} disabled={page>=totalPages} className="p-2 rounded-lg border border-gray-800 disabled:opacity-30"><ChevronRight className="w-4 h-4"/></button></div></div>}
          </>
        )}
        {showModal && (<div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold">Schedule Operation</h2><button onClick={()=>setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5"/></button></div><form onSubmit={handleSubmit} className="p-5 space-y-4">{modalError&&<div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{modalError}</div>}<div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input required value={form.patientId} onChange={e=>setForm({...form,patientId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Surgeon ID *</label><input required value={form.surgeonId} onChange={e=>setForm({...form,surgeonId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Anesthetist ID</label><input value={form.anesthetistId} onChange={e=>setForm({...form,anesthetistId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">Procedure *</label><input required value={form.procedureName} onChange={e=>setForm({...form,procedureName:e.target.value})} placeholder="e.g. Appendectomy" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Date *</label><input required type="date" value={form.operationDate} onChange={e=>setForm({...form,operationDate:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div><label className="block text-xs text-gray-400 mb-1">OT</label><input value={form.operationTheater} onChange={e=>setForm({...form,operationTheater:e.target.value})} placeholder="OT-1" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div><label className="block text-xs text-gray-400 mb-1">Pre-Op Diagnosis *</label><textarea required value={form.preOpDiagnosis} onChange={e=>setForm({...form,preOpDiagnosis:e.target.value})} rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none"/></div><div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowModal(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 disabled:opacity-50">{submitting?'Scheduling...':'Schedule'}</button></div></form></div></div>)}
      </div>
    </div>
  );
}