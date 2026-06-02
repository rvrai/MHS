import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Plus, X, BedDouble, ArrowRight, LogOut } from 'lucide-react';

interface Admission {
  _id: string;
  patientId: string;
  roomNumber?: string;
  bedNumber?: string;
  wardType?: string;
  admissionDate: string;
  status: string;
  admissionType?: string;
  admittingDiagnosis?: string;
  dischargeDate?: string;
}

interface BedOccupancy {
  totalBeds: number;
  occupiedBeds: number;
  availableBeds: number;
  byType: Record<string, { total: number; occupied: number }>;
}

export default function AdmissionsPage() {
  const [admissions, setAdmissions] = useState<Admission[]>([]);
  const [occupancy, setOccupancy] = useState<BedOccupancy | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [showAdmitModal, setShowAdmitModal] = useState(false);
  const [showTransferModal, setShowTransferModal] = useState<string | null>(null);
  const [showDischargeModal, setShowDischargeModal] = useState<string | null>(null);
  const [admitForm, setAdmitForm] = useState({ patientId: '', admissionDate: '', admissionType: 'elective', wardType: 'general', roomId: '', bedNumber: '', admittingDiagnosis: '' });
  const [transferForm, setTransferForm] = useState({ toRoomId: '', toBedNumber: '', toWardType: '', reason: '' });
  const [dischargeForm, setDischargeForm] = useState({ dischargeSummary: '', dischargeType: 'improved', dischargeDiagnosis: '' });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const perPage = 20;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: perPage };
      if (statusFilter) params.status = statusFilter;
      const [admRes, occRes] = await Promise.all([
        apiClient.get('/admissions', { params }),
        apiClient.get('/admissions/bed-occupancy'),
      ]);
      if (admRes.data.success) { setAdmissions(admRes.data.data); setTotal(admRes.data.meta?.total || 0); }
      if (occRes.data.success) setOccupancy(occRes.data.data);
    } catch { setTotal(0); }
    finally { setLoading(false); }
  }, [page, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleAdmit = async () => {
    setFormSubmitting(true);
    try { await apiClient.post('/admissions', admitForm); setShowAdmitModal(false); fetchData(); }
    catch (err: any) { alert(err.response?.data?.error?.message || 'Failed'); }
    finally { setFormSubmitting(false); }
  };

  const handleTransfer = async () => {
    if (!showTransferModal) return;
    try { await apiClient.patch(`/admissions/${showTransferModal}/transfer`, transferForm); setShowTransferModal(null); fetchData(); }
    catch (err: any) { alert(err.response?.data?.error?.message || 'Failed'); }
  };

  const handleDischarge = async () => {
    if (!showDischargeModal) return;
    try { await apiClient.patch(`/admissions/${showDischargeModal}/discharge`, dischargeForm); setShowDischargeModal(null); fetchData(); }
    catch (err: any) { alert(err.response?.data?.error?.message || 'Failed'); }
  };

  const statusBadge = (s: string) => {
    const c: Record<string, string> = { admitted: 'bg-emerald-500/20 text-emerald-400', discharged: 'bg-gray-500/20 text-gray-400', transferred: 'bg-amber-500/20 text-amber-400' };
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${c[s]||''}`}>{s}</span>;
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div><h1 className="text-2xl font-bold text-white">Admissions</h1><p className="text-gray-400 text-sm mt-1">{total} admissions</p></div>
          <button onClick={() => setShowAdmitModal(true)} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500">
            <Plus className="w-4 h-4" /> Admit Patient
          </button>
        </div>

        {/* Bed Occupancy */}
        {occupancy && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            <div className="glass-light rounded-xl p-3 border border-glass-border text-center">
              <div className="text-xs text-gray-400">Total Beds</div><div className="text-xl font-bold text-white">{occupancy.totalBeds}</div>
            </div>
            <div className="glass-light rounded-xl p-3 border border-glass-border text-center">
              <div className="text-xs text-gray-400">Occupied</div><div className="text-xl font-bold text-amber-400">{occupancy.occupiedBeds}</div>
            </div>
            <div className="glass-light rounded-xl p-3 border border-glass-border text-center">
              <div className="text-xs text-gray-400">Available</div><div className="text-xl font-bold text-emerald-400">{occupancy.availableBeds}</div>
            </div>
            {Object.entries(occupancy.byType).slice(0, 2).map(([type, data]) => (
              <div key={type} className="glass-light rounded-xl p-3 border border-glass-border text-center">
                <div className="text-xs text-gray-400 capitalize">{type}</div>
                <div className="text-lg font-bold text-white">{data.occupied}/{data.total}</div>
              </div>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="flex gap-3">
          <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
            className="bg-deep border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
            <option value="">All Status</option>
            <option value="admitted">Admitted</option><option value="discharged">Discharged</option><option value="transferred">Transferred</option>
          </select>
        </div>

        {/* Admissions list with action buttons */}
        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div>
        : admissions.length === 0 ? <div className="text-gray-400 text-center py-12">No admissions</div>
        : (
          <div className="glass-light rounded-xl overflow-hidden border border-glass-border">
            <table className="w-full">
              <thead><tr className="border-b border-glass-border text-left">
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Patient</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Ward</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Room/Bed</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Admitted</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Status</th>
                <th className="px-4 py-3 text-xs font-medium text-gray-400">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-glass-border">
                {admissions.map(a => (
                  <tr key={a._id} className="hover:bg-white/5">
                    <td className="px-4 py-3 text-sm text-white">#{a.patientId?.toString().slice(-6)}</td>
                    <td className="px-4 py-3 text-sm text-gray-300 capitalize">{a.wardType || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-300">{a.roomNumber || '—'} / {a.bedNumber || '—'}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">{new Date(a.admissionDate).toLocaleDateString()}</td>
                    <td className="px-4 py-3">{statusBadge(a.status)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {a.status === 'admitted' && (
                          <>
                            <button onClick={() => { setShowTransferModal(a._id); setTransferForm({ toRoomId: '', toBedNumber: '', toWardType: '', reason: '' }); }}
                              className="text-xs px-2 py-1 bg-amber-500/10 text-amber-400 rounded hover:bg-amber-500/20 flex items-center gap-1">
                              <ArrowRight className="w-3 h-3" /> Transfer
                            </button>
                            <button onClick={() => { setShowDischargeModal(a._id); setDischargeForm({ dischargeSummary: '', dischargeType: 'improved', dischargeDiagnosis: '' }); }}
                              className="text-xs px-2 py-1 bg-red-500/10 text-red-400 rounded hover:bg-red-500/20 flex items-center gap-1">
                              <LogOut className="w-3 h-3" /> Discharge
                            </button>
                          </>
                        )}
                      </div>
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

        {/* Admit Modal */}
        {showAdmitModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-md p-5 space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-lg font-semibold text-white">Admit Patient</h2><button onClick={() => setShowAdmitModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div>
              <div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input value={admitForm.patientId} onChange={e => setAdmitForm({...admitForm, patientId: e.target.value})} required className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div><label className="block text-xs text-gray-400 mb-1">Admission Date</label><input type="date" value={admitForm.admissionDate} onChange={e => setAdmitForm({...admitForm, admissionDate: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs text-gray-400 mb-1">Type</label>
                  <select value={admitForm.admissionType} onChange={e => setAdmitForm({...admitForm, admissionType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                    <option value="elective">Elective</option><option value="emergency">Emergency</option><option value="transfer">Transfer</option></select></div>
                <div><label className="block text-xs text-gray-400 mb-1">Ward Type</label>
                  <select value={admitForm.wardType} onChange={e => setAdmitForm({...admitForm, wardType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                    <option value="general">General</option><option value="semiPrivate">Semi Private</option><option value="private">Private</option><option value="icu">ICU</option></select></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs text-gray-400 mb-1">Room</label><input value={admitForm.roomId} onChange={e => setAdmitForm({...admitForm, roomId: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
                <div><label className="block text-xs text-gray-400 mb-1">Bed</label><input value={admitForm.bedNumber} onChange={e => setAdmitForm({...admitForm, bedNumber: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Diagnosis</label><input value={admitForm.admittingDiagnosis} onChange={e => setAdmitForm({...admitForm, admittingDiagnosis: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowAdmitModal(false)} className="flex-1 px-4 py-2.5 border border-glass-border rounded-lg text-gray-300 text-sm">Cancel</button>
                <button onClick={handleAdmit} disabled={formSubmitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium text-sm disabled:opacity-50">{formSubmitting ? 'Admitting...' : 'Admit Patient'}</button>
              </div>
            </div>
          </div>
        )}

        {/* Transfer Modal */}
        {showTransferModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-sm p-5 space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-lg font-semibold text-white">Transfer Patient</h2><button onClick={() => setShowTransferModal(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div>
              <div><label className="block text-xs text-gray-400 mb-1">To Room</label><input value={transferForm.toRoomId} onChange={e => setTransferForm({...transferForm, toRoomId: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs text-gray-400 mb-1">To Bed</label><input value={transferForm.toBedNumber} onChange={e => setTransferForm({...transferForm, toBedNumber: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
                <div><label className="block text-xs text-gray-400 mb-1">To Ward</label><input value={transferForm.toWardType} onChange={e => setTransferForm({...transferForm, toWardType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Reason</label><input value={transferForm.reason} onChange={e => setTransferForm({...transferForm, reason: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <button onClick={handleTransfer} className="w-full py-2.5 bg-amber-600 text-white rounded-lg font-medium hover:bg-amber-500">Confirm Transfer</button>
            </div>
          </div>
        )}

        {/* Discharge Modal */}
        {showDischargeModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-deep border border-glass-border rounded-2xl w-full max-w-sm p-5 space-y-4">
              <div className="flex items-center justify-between"><h2 className="text-lg font-semibold text-white">Discharge Patient</h2><button onClick={() => setShowDischargeModal(null)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button></div>
              <div><label className="block text-xs text-gray-400 mb-1">Discharge Summary</label><textarea value={dischargeForm.dischargeSummary} onChange={e => setDischargeForm({...dischargeForm, dischargeSummary: e.target.value})} rows={3} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-xs text-gray-400 mb-1">Type</label>
                  <select value={dischargeForm.dischargeType} onChange={e => setDischargeForm({...dischargeForm, dischargeType: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                    <option value="improved">Improved</option><option value="cured">Cured</option><option value="lama">LAMA</option><option value="died">Died</option></select></div>
                <div><label className="block text-xs text-gray-400 mb-1">Diagnosis</label><input value={dischargeForm.dischargeDiagnosis} onChange={e => setDischargeForm({...dischargeForm, dischargeDiagnosis: e.target.value})} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm" /></div>
              </div>
              <button onClick={handleDischarge} className="w-full py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-500">Confirm Discharge</button>
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}