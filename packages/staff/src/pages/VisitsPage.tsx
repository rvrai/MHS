import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Plus, Search, ChevronLeft, ChevronRight, X, Stethoscope, Heart, Activity, Calendar, Search as SearchIcon } from 'lucide-react';

interface Visit {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string };
  visitType: string;
  department: string;
  doctorName: string;
  chiefComplaint: string;
  hdm?: string;
  vitals?: {
    bp?: string; pulse?: number; temperature?: number; spo2?: number;
    weight?: number; height?: number; bmi?: number;
  };
  status: 'in_progress' | 'completed';
  date: string;
  createdAt: string;
}

interface PreviousVisit {
  _id: string;
  date: string;
  vitals?: Record<string, any>;
  chiefComplaint: string;
}

const VISIT_TYPES = ['OPD', 'IPD', 'Emergency', 'Follow-up'];
const DEPARTMENTS = ['General Medicine', 'Pediatrics', 'Cardiology', 'Orthopedics', 'Gynecology', 'Neurology', 'Dermatology', 'ENT', 'Ophthalmology', 'Psychiatry'];

export default function VisitsPage() {
  const navigate = useNavigate();
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const perPage = 20;

  const [form, setForm] = useState({
    patientId: '',
    visitType: 'OPD',
    department: 'General Medicine',
    doctorName: '',
    chiefComplaint: '',
    hdm: '',
    diagnosis: '',
    bp: '', pulse: '', temperature: '', spo2: '', respRate: '',
    weight: '', height: '',
  });

  // ICD-10 diagnosis auto-suggest
  const [diagnosisSuggestions, setDiagnosisSuggestions] = useState<any[]>([]);
  const [diagnosisLoading, setDiagnosisLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const fetchVisits = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (search) params.search = search;
      const { data } = await apiClient.get('/visits', { params });
      if (data.success) {
        setVisits(data.data || []);
        setTotal(data.meta?.total || 0);
      }
    } catch { setError('Failed to load visits'); }
    finally { setLoading(false); }
  }, [page, search]);

  useEffect(() => { fetchVisits(); }, [fetchVisits]);

  const searchDiagnosis = async (query: string) => {
    if (query.length < 2) { setDiagnosisSuggestions([]); setShowSuggestions(false); return; }
    setDiagnosisLoading(true);
    try {
      const { data } = await apiClient.get(`/dictionaries/search?q=${encodeURIComponent(query)}&type=diagnosis`);
      if (data.success) {
        setDiagnosisSuggestions((data.data || []).slice(0, 8));
        setShowSuggestions(true);
      }
    } catch { setDiagnosisSuggestions([]); }
    finally { setDiagnosisLoading(false); }
  };

  const selectDiagnosis = (item: any) => {
    setForm({ ...form, diagnosis: `${item.code} — ${item.label}` });
    setShowSuggestions(false);
  };

  const calcBMI = () => {
    const w = parseFloat(form.weight);
    const h = parseFloat(form.height) / 100;
    if (w > 0 && h > 0) return (w / (h * h)).toFixed(1);
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    try {
      const bmi = calcBMI();
      const { data } = await apiClient.post('/visits', {
        patientId: form.patientId,
        visitType: form.visitType,
        department: form.department,
        doctorName: form.doctorName || undefined,
        chiefComplaint: form.chiefComplaint,
        hdm: form.hdm || undefined,
        diagnosis: form.diagnosis || undefined,
        vitals: {
          bp: form.bp || undefined,
          pulse: form.pulse ? parseInt(form.pulse) : undefined,
          temperature: form.temperature ? parseFloat(form.temperature) : undefined,
          spo2: form.spo2 ? parseInt(form.spo2) : undefined,
          respRate: form.respRate ? parseInt(form.respRate) : undefined,
          weight: form.weight ? parseFloat(form.weight) : undefined,
          height: form.height ? parseFloat(form.height) : undefined,
          bmi: bmi ? parseFloat(bmi) : undefined,
        },
      });
      if (data.success) {
        setShowModal(false);
        setForm({ patientId: '', visitType: 'OPD', department: 'General Medicine', doctorName: '', chiefComplaint: '', hdm: '', diagnosis: '', bp: '', pulse: '', temperature: '', spo2: '', respRate: '', weight: '', height: '' });
        fetchVisits();
      } else {
        setModalError(data.message || 'Failed to create visit');
      }
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Failed to create visit');
    } finally {
      setSubmitting(false);
    }
  };

  const getPatientName = (p: any) => {
    if (!p) return '—';
    if (typeof p === 'string') return p;
    return `${p.firstName || ''} ${p.lastName || ''}`.trim() || '—';
  };

  const totalPages = Math.ceil(total / perPage);
  const bmi = calcBMI();

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Visit Management</h1>
            <p className="text-gray-400 mt-1">{total} visits</p>
          </div>
          <button onClick={() => setShowModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors">
            <Plus className="w-4 h-4" /> New Visit
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search by patient name or complaint..." className="w-full bg-gray-900 border border-gray-800 rounded-2xl pl-10 pr-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500/50" />
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading visits...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : visits.length === 0 ? <div className="text-gray-400 text-center py-12">No visits found</div>
        : (
          <>
            <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800 text-left">
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Patient</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Type</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Dept</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Doctor</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Complaint</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Date</th>
                    <th className="px-4 py-3 text-xs font-medium text-gray-400 uppercase">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {visits.map(v => (
                    <tr key={v._id} className="hover:bg-white/5 transition-colors cursor-pointer">
                      <td className="px-4 py-3 text-sm text-white">{getPatientName(v.patientId)}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{v.visitType}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{v.department}</td>
                      <td className="px-4 py-3 text-sm text-gray-300">{v.doctorName || '—'}</td>
                      <td className="px-4 py-3 text-sm text-gray-300 max-w-xs truncate">{v.chiefComplaint}</td>
                      <td className="px-4 py-3 text-sm text-gray-400">{new Date(v.date || v.createdAt).toLocaleDateString()}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2 py-0.5 text-xs rounded-full border ${v.status === 'completed' ? 'bg-green-500/20 text-green-400 border-green-500/30' : 'bg-blue-500/20 text-blue-400 border-blue-500/30'}`}>
                          {v.status === 'completed' ? 'Completed' : 'In Progress'}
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
                  <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page===1} className="p-2 rounded-lg border border-gray-800 disabled:opacity-30"><ChevronLeft className="w-4 h-4" /></button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page>=totalPages} className="p-2 rounded-lg border border-gray-800 disabled:opacity-30"><ChevronRight className="w-4 h-4" /></button>
                </div>
              </div>
            )}
          </>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-gray-800">
                <h2 className="text-lg font-semibold text-white">New Visit</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {modalError && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{modalError}</div>}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Patient ID *</label>
                    <input required value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})}
                      placeholder="Enter patient ID" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Visit Type *</label>
                    <select required value={form.visitType} onChange={e => setForm({...form, visitType: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                      {VISIT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Department</label>
                    <select value={form.department} onChange={e => setForm({...form, department: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                      {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Doctor</label>
                    <input value={form.doctorName} onChange={e => setForm({...form, doctorName: e.target.value})}
                      placeholder="Doctor name" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Chief Complaint *</label>
                  <input required value={form.chiefComplaint} onChange={e => setForm({...form, chiefComplaint: e.target.value})}
                    placeholder="Primary reason for visit" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">HDM (History of Present Illness)</label>
                  <textarea value={form.hdm} onChange={e => setForm({...form, hdm: e.target.value})} rows={2}
                    placeholder="Detailed history..." className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 resize-none" />
                </div>

                <div className="relative">
                  <label className="block text-xs text-gray-400 mb-1">ICD-10 Diagnosis</label>
                  <div className="relative">
                    <input value={form.diagnosis} onChange={e => { setForm({...form, diagnosis: e.target.value}); searchDiagnosis(e.target.value); }}
                      onFocus={() => { if (diagnosisSuggestions.length > 0) setShowSuggestions(true); }}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                      placeholder="Type to search ICD-10 codes..." className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-8 pr-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                    <SearchIcon className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-500" />
                    {diagnosisLoading && <div className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-blue-500/30 border-t-blue-500 rounded-full animate-spin" />}
                  </div>
                  {showSuggestions && diagnosisSuggestions.length > 0 && (
                    <div className="absolute z-50 w-full mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                      {diagnosisSuggestions.map((item: any, i: number) => (
                        <button key={i} type="button" onClick={() => selectDiagnosis(item)}
                          className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white transition-colors border-b border-gray-700/50 last:border-0">
                          <span className="text-blue-400 font-mono text-xs mr-2">{item.code || item._id}</span>
                          <span>{item.label || item.name}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t border-gray-800 pt-4">
                  <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2 mb-3"><Heart className="w-4 h-4 text-red-400" /> Vitals</h3>
                  <div className="grid grid-cols-4 gap-3">
                    <div><label className="block text-xs text-gray-500 mb-1">BP</label><input value={form.bp} onChange={e => setForm({...form, bp: e.target.value})} placeholder="120/80" className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs" /></div>
                    <div><label className="block text-xs text-gray-500 mb-1">Pulse (bpm)</label><input type="number" value={form.pulse} onChange={e => setForm({...form, pulse: e.target.value})} placeholder="72" className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs" /></div>
                    <div><label className="block text-xs text-gray-500 mb-1">Temp (°C)</label><input type="number" step="0.1" value={form.temperature} onChange={e => setForm({...form, temperature: e.target.value})} placeholder="37.0" className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs" /></div>
                    <div><label className="block text-xs text-gray-500 mb-1">SpO2 (%)</label><input type="number" value={form.spo2} onChange={e => setForm({...form, spo2: e.target.value})} placeholder="98" className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs" /></div>
                    <div><label className="block text-xs text-gray-500 mb-1">Resp Rate</label><input type="number" value={form.respRate} onChange={e => setForm({...form, respRate: e.target.value})} placeholder="16" className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs" /></div>
                    <div><label className="block text-xs text-gray-500 mb-1">Weight (kg)</label><input type="number" step="0.1" value={form.weight} onChange={e => setForm({...form, weight: e.target.value})} placeholder="70" className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs" /></div>
                    <div><label className="block text-xs text-gray-500 mb-1">Height (cm)</label><input type="number" value={form.height} onChange={e => setForm({...form, height: e.target.value})} placeholder="170" className="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-white text-xs" /></div>
                    {bmi && <div className="flex items-center"><div className="w-full"><label className="block text-xs text-gray-500 mb-1">BMI</label><span className="text-sm text-white font-medium">{bmi} kg/m²</span></div></div>}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 hover:text-white text-sm">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 text-sm disabled:opacity-50">
                    {submitting ? 'Creating...' : 'Create Visit'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}