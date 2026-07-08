import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { AlertTriangle, Plus, X, Clock, Shield, Activity, Pill, Heart, Stethoscope } from 'lucide-react';

interface Antecedent {
  _id: string;
  category: 'medical' | 'surgical_general' | 'surgical_orthopedic' | 'rheumatological' | 'other';
  description: string;
  alertLevel: 'critical' | 'high' | 'medium' | 'low';
  createdAt: string;
  updatedAt: string;
  updatedBy?: string;
}

interface Treatment {
  _id: string;
  category: 'classical' | 'allergy' | 'intolerance' | 'special';
  description: string;
  alertLevel: 'critical' | 'high' | 'medium' | 'low';
  createdAt: string;
}

interface AuditEntry {
  _id: string;
  action: string;
  changedBy: string;
  changedAt: string;
  details: string;
}

const CATEGORIES = ['medical', 'surgical_general', 'surgical_orthopedic', 'rheumatological', 'other'] as const;
const TREATMENT_CATEGORIES = ['classical', 'allergy', 'intolerance', 'special'] as const;
const ALERT_LEVELS = ['critical', 'high', 'medium', 'low'] as const;
const ALERT_COLORS: Record<string, string> = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  high: 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  low: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/30',
};

export default function MedicalHistoryPage() {
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [antecedents, setAntecedents] = useState<Antecedent[]>([]);
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [auditLog, setAuditLog] = useState<AuditEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAntecedentModal, setShowAntecedentModal] = useState(false);
  const [showTreatmentModal, setShowTreatmentModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [patientFound, setPatientFound] = useState(false);

  const [antecedentForm, setAntecedentForm] = useState({
    category: 'medical' as typeof CATEGORIES[number],
    description: '',
    alertLevel: 'medium' as typeof ALERT_LEVELS[number],
  });

  const [treatmentForm, setTreatmentForm] = useState({
    category: 'allergy' as typeof TREATMENT_CATEGORIES[number],
    description: '',
    alertLevel: 'medium' as typeof ALERT_LEVELS[number],
  });

  const loadPatient = async () => {
    if (!patientId) return;
    setLoading(true); setError(null);
    try {
      const res = await apiClient.get(`/patients/${patientId}`);
      if (res.data.success) {
        setPatientName(`${res.data.data.firstName} ${res.data.data.lastName}`);
        setPatientFound(true);
        loadHistory(patientId);
      }
    } catch { setError('Patient not found'); setPatientFound(false); }
    finally { setLoading(false); }
  };

  const loadHistory = async (pid: string) => {
    try {
      const [antRes, treatRes, auditRes] = await Promise.all([
        apiClient.get(`/patients/${pid}/history/antecedents`),
        apiClient.get(`/patients/${pid}/history/treatments`),
        apiClient.get(`/patients/${pid}/history/audit-log`),
      ]);
      if (antRes.data.success) setAntecedents(antRes.data.data || []);
      if (treatRes.data.success) setTreatments(treatRes.data.data || []);
      if (auditRes.data.success) setAuditLog(auditRes.data.data || []);
    } catch {}
  };

  const addAntecedent = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true);
    try {
      await apiClient.post(`/patients/${patientId}/history/antecedents`, antecedentForm);
      setShowAntecedentModal(false);
      setAntecedentForm({ category: 'medical', description: '', alertLevel: 'medium' });
      loadHistory(patientId);
    } catch { alert('Failed to add antecedent'); }
    finally { setSubmitting(false); }
  };

  const addTreatment = async (e: React.FormEvent) => {
    e.preventDefault(); setSubmitting(true);
    try {
      await apiClient.post(`/patients/${patientId}/history/treatments`, treatmentForm);
      setShowTreatmentModal(false);
      setTreatmentForm({ category: 'allergy', description: '', alertLevel: 'medium' });
      loadHistory(patientId);
    } catch { alert('Failed to add treatment'); }
    finally { setSubmitting(false); }
  };

  const updateAlertLevel = async (type: 'antecedent' | 'treatment', id: string, newLevel: string) => {
    try {
      await apiClient.put(`/patients/${patientId}/history/${id}`, { alertLevel: newLevel });
      loadHistory(patientId);
    } catch { alert('Failed to update'); }
  };

  const getTopAlerts = () => {
    const all = [
      ...antecedents.map(a => ({ ...a, type: 'antecedent' as const })),
      ...treatments.map(t => ({ ...t, type: 'treatment' as const })),
    ];
    return all.sort((a, b) => {
      const order = { critical: 0, high: 1, medium: 2, low: 3 };
      return (order[a.alertLevel] || 3) - (order[b.alertLevel] || 3);
    });
  };

  const topAlerts = getTopAlerts();

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Patient Medical History</h1>
          <p className="text-gray-400 mt-1">Antecedents, treatments, and alert flags</p>
        </div>

        <div className="flex gap-2">
          <input value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="Enter patient ID"
            className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
          <button onClick={loadPatient} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500">Load</button>
        </div>
        {error && <div className="text-red-400 text-sm">{error}</div>}
        {loading && <div className="text-gray-400 text-sm">Loading...</div>}

        {patientFound && (
          <>
            {/* Alert Flags Header */}
            {topAlerts.length > 0 && (
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-4">
                <h3 className="text-sm font-medium text-gray-400 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Alert Flags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {topAlerts.map(a => (
                    <span key={a._id} className={`px-3 py-1.5 text-xs rounded-full border ${ALERT_COLORS[a.alertLevel]}`}>
                      {a.alertLevel}: {a.description.length > 30 ? a.description.slice(0, 30) + '...' : a.description}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Antecedents */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2"><Stethoscope className="w-5 h-5 text-blue-400" /> Antecedents</h3>
                  <button onClick={() => setShowAntecedentModal(true)}
                    className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"><Plus className="w-3 h-3"/> Add</button>
                </div>
                {antecedents.length === 0 ? <p className="text-gray-500 text-sm py-4">No antecedents recorded</p> : (
                  <div className="space-y-3">
                    {antecedents.map(a => (
                      <div key={a._id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-500 capitalize">{a.category.replace('_', ' ')}</span>
                          <select value={a.alertLevel} onChange={e => updateAlertLevel('antecedent', a._id, e.target.value)}
                            className="text-xs bg-gray-700 border border-gray-600 rounded px-1.5 py-0.5 text-white">
                            {ALERT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                          </select>
                        </div>
                        <p className="text-sm text-white">{a.description}</p>
                        <p className="text-xs text-gray-600 mt-1">Updated: {new Date(a.updatedAt).toLocaleDateString()}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Treatments */}
              <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold flex items-center gap-2"><Pill className="w-5 h-5 text-green-400" /> Treatments</h3>
                  <button onClick={() => setShowTreatmentModal(true)}
                    className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1"><Plus className="w-3 h-3"/> Add</button>
                </div>
                {treatments.length === 0 ? <p className="text-gray-500 text-sm py-4">No treatments recorded</p> : (
                  <div className="space-y-3">
                    {treatments.map(t => (
                      <div key={t._id} className="bg-gray-800/50 border border-gray-700 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs text-gray-500 capitalize">{t.category}</span>
                          <span className={`px-2 py-0.5 text-xs rounded-full border ${ALERT_COLORS[t.alertLevel]}`}>{t.alertLevel}</span>
                        </div>
                        <p className="text-sm text-white">{t.description}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Audit Log */}
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h3 className="text-lg font-semibold flex items-center gap-2 mb-4"><Shield className="w-5 h-5 text-purple-400" /> Change Audit Log</h3>
              {auditLog.length === 0 ? <p className="text-gray-500 text-sm">No changes recorded</p> : (
                <div className="space-y-2">
                  {auditLog.slice(0, 10).map(entry => (
                    <div key={entry._id} className="flex items-center gap-3 text-sm border-b border-gray-800/50 pb-2">
                      <Clock className="w-3.5 h-3.5 text-gray-600" />
                      <span className="text-gray-400 text-xs">{new Date(entry.changedAt).toLocaleString()}</span>
                      <span className="text-white">{entry.action}</span>
                      <span className="text-gray-500 text-xs">by {entry.changedBy}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {/* Add Antecedent Modal */}
        {showAntecedentModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-5 border-b border-gray-800">
                <h2 className="text-lg font-semibold">Add Antecedent</h2>
                <button onClick={() => setShowAntecedentModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={addAntecedent} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Category</label>
                  <select value={antecedentForm.category} onChange={e => setAntecedentForm({...antecedentForm, category: e.target.value as any})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                    {CATEGORIES.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Description *</label>
                  <textarea required value={antecedentForm.description} onChange={e => setAntecedentForm({...antecedentForm, description: e.target.value})}
                    rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Alert Level</label>
                  <select value={antecedentForm.alertLevel} onChange={e => setAntecedentForm({...antecedentForm, alertLevel: e.target.value as any})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                    {ALERT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowAntecedentModal(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 disabled:opacity-50">
                    {submitting ? 'Adding...' : 'Add'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Add Treatment Modal */}
        {showTreatmentModal && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md">
              <div className="flex items-center justify-between p-5 border-b border-gray-800">
                <h2 className="text-lg font-semibold">Add Treatment</h2>
                <button onClick={() => setShowTreatmentModal(false)} className="text-gray-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <form onSubmit={addTreatment} className="p-5 space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Category</label>
                  <select value={treatmentForm.category} onChange={e => setTreatmentForm({...treatmentForm, category: e.target.value as any})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                    {TREATMENT_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Description *</label>
                  <textarea required value={treatmentForm.description} onChange={e => setTreatmentForm({...treatmentForm, description: e.target.value})}
                    rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none" />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Alert Level</label>
                  <select value={treatmentForm.alertLevel} onChange={e => setTreatmentForm({...treatmentForm, alertLevel: e.target.value as any})}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                    {ALERT_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowTreatmentModal(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button>
                  <button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-500 disabled:opacity-50">
                    {submitting ? 'Adding...' : 'Add'}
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