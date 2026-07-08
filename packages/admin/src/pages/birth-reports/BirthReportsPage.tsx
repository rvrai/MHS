import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Baby, Plus, Search, Edit, X } from 'lucide-react';

interface BirthReport {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string; patientId: string };
  doctorId: { _id: string; firstName: string; lastName: string };
  babyGender: string;
  dateOfBirth: string;
  timeOfBirth?: string;
  birthWeight?: number;
  description?: string;
  createdAt: string;
}

export default function BirthReportsPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<BirthReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const perPage = 20;

  const [form, setForm] = useState({
    patientId: '',
    doctorId: '',
    babyGender: '',
    dateOfBirth: '',
    timeOfBirth: '',
    birthWeight: '',
    deliveryType: 'normal',
    apgarScore: '',
    description: '',
  });

  useEffect(() => {
    loadReports();
  }, [page]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/birth-reports?page=${page}&limit=${perPage}`);
      if (data.success) {
        setReports(data.data);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load birth reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setModalError(null);
    try {
      const payload: any = {
        patientId: form.patientId,
        doctorId: form.doctorId,
        babyGender: form.babyGender,
        dateOfBirth: form.dateOfBirth,
        timeOfBirth: form.timeOfBirth || undefined,
        birthWeight: form.birthWeight ? parseInt(form.birthWeight) : undefined,
        deliveryType: form.deliveryType,
        apgarScore: form.apgarScore ? parseInt(form.apgarScore) : undefined,
        description: form.description || undefined,
      };
      const { data } = await apiClient.post('/birth-reports', payload);
      if (data.success) {
        setShowModal(false);
        setForm({ patientId: '', doctorId: '', babyGender: '', dateOfBirth: '', timeOfBirth: '', birthWeight: '', deliveryType: 'normal', apgarScore: '', description: '' });
        loadReports();
      } else {
        setModalError(data.message || 'Failed to record birth');
      }
    } catch (err: any) {
      setModalError(err.response?.data?.message || 'Failed to record birth');
    } finally {
      setSubmitting(false);
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Birth Reports</h1>
            <p className="text-gray-400 text-sm mt-1">Record and manage birth events</p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors"
          >
            <Plus size={16} /> Record Birth
          </button>
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : reports.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <Baby className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No birth reports recorded yet</p>
          </div>
        ) : (
          <>
            <div className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Patient</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Doctor</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Baby Gender</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Date of Birth</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Weight (g)</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r._id} className="border-b border-glass-border/50 hover:bg-white/5">
                      <td className="p-4 text-white text-sm">
                        {r.patientId?.firstName} {r.patientId?.lastName}
                        <span className="text-gray-500 text-xs ml-2">({r.patientId?.patientId})</span>
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        {r.doctorId?.firstName} {r.doctorId?.lastName}
                      </td>
                      <td className="p-4">
                        <span className={`text-sm px-2 py-0.5 rounded-full ${
                          r.babyGender === 'male' ? 'bg-blue-500/20 text-blue-400' :
                          r.babyGender === 'female' ? 'bg-pink-500/20 text-pink-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {r.babyGender}
                        </span>
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        {new Date(r.dateOfBirth).toLocaleDateString()}
                        {r.timeOfBirth && <span className="text-gray-500 ml-1">{r.timeOfBirth}</span>}
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        {r.birthWeight ? `${r.birthWeight}g` : '—'}
                      </td>
                      <td className="p-4">
                        <button className="text-blue-400 hover:text-blue-300 text-sm">
                          <Edit size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>Page {page} of {totalPages} ({total} total)</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {/* Create Birth Report Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-surface border border-glass-border rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between p-5 border-b border-glass-border">
                <h2 className="text-lg font-semibold text-white">Record Birth</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={handleSubmit} className="p-5 space-y-4">
                {modalError && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{modalError}</div>}

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Patient ID *</label>
                  <input required value={form.patientId} onChange={e => setForm({...form, patientId: e.target.value})}
                    placeholder="Enter patient ID" className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Doctor ID *</label>
                  <input required value={form.doctorId} onChange={e => setForm({...form, doctorId: e.target.value})}
                    placeholder="Enter doctor ID" className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Date of Birth *</label>
                    <input required type="date" value={form.dateOfBirth} onChange={e => setForm({...form, dateOfBirth: e.target.value})}
                      className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Time of Birth</label>
                    <input type="time" value={form.timeOfBirth} onChange={e => setForm({...form, timeOfBirth: e.target.value})}
                      className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Baby Gender *</label>
                    <select required value={form.babyGender} onChange={e => setForm({...form, babyGender: e.target.value})}
                      className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      <option value="">Select...</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Birth Weight (g)</label>
                    <input type="number" value={form.birthWeight} onChange={e => setForm({...form, birthWeight: e.target.value})}
                      placeholder="e.g. 3200" className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">Delivery Type</label>
                    <select value={form.deliveryType} onChange={e => setForm({...form, deliveryType: e.target.value})}
                      className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50">
                      <option value="normal">Normal</option>
                      <option value="c-section">C-Section</option>
                      <option value="assisted">Assisted</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1">APGAR Score</label>
                    <input type="number" min="0" max="10" value={form.apgarScore} onChange={e => setForm({...form, apgarScore: e.target.value})}
                      placeholder="0-10" className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1">Notes</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2}
                    placeholder="Any additional notes..." className="w-full bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-blue-500/50 resize-none" />
                </div>

                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)}
                    className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 text-sm hover:bg-white/5">Cancel</button>
                  <button type="submit" disabled={submitting}
                    className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 disabled:opacity-50">
                    {submitting ? 'Recording...' : 'Record Birth'}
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
