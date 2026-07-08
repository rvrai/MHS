import { useEffect, useState } from 'react';
import CustomerShell from '../components/layout/CustomerShell';
import apiClient from '../api/client';
import { Activity, Heart, Stethoscope, AlertTriangle, FileText, Calendar } from 'lucide-react';

interface Visit {
  _id: string; date: string; visitType: string; chiefComplaint: string;
  doctorName?: string; vitals?: any;
}

interface Observation {
  _id: string; formId?: { name: string; type: string }; createdAt: string;
}

interface Alerts {
  hasCriticalAlert: boolean; hasAnyAlert: boolean; allergies: string[];
}

export default function MedicalHistoryPage() {
  const [visits, setVisits] = useState<Visit[]>([]);
  const [observations, setObservations] = useState<Observation[]>([]);
  const [alerts, setAlerts] = useState<Alerts>({ hasCriticalAlert: false, hasAnyAlert: false, allergies: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await apiClient.get('/history');
        if (data.success) {
          setVisits(data.data.visits || []);
          setObservations(data.data.observations || []);
          setAlerts(data.data.alerts || { hasCriticalAlert: false, hasAnyAlert: false, allergies: [] });
        }
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  const downloadReport = async (type: string, id: string) => {
    window.open(`/api/documents/${type}/${id}/download`, '_blank');
  };

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-white">Medical History</h1><p className="text-gray-400 text-sm mt-1">Your complete health record</p></div>

        {alerts.hasAnyAlert && (
          <div className={`rounded-xl p-4 ${alerts.hasCriticalAlert ? 'bg-red-500/10 border border-red-500/30' : 'bg-yellow-500/10 border border-yellow-500/30'}`}>
            <div className="flex items-center gap-2 mb-2">
              <AlertTriangle className={`w-5 h-5 ${alerts.hasCriticalAlert ? 'text-red-400' : 'text-yellow-400'}`} />
              <span className={`font-semibold text-sm ${alerts.hasCriticalAlert ? 'text-red-400' : 'text-yellow-400'}`}>
                {alerts.hasCriticalAlert ? 'Critical Alerts' : 'Medical Alerts'}
              </span>
            </div>
            {alerts.allergies.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {alerts.allergies.map((a, i) => <span key={i} className="px-2.5 py-1 text-xs rounded-full bg-red-500/20 text-red-400 border border-red-500/30">⚠ {a}</span>)}
              </div>
            )}
          </div>
        )}

        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : (
          <div className="space-y-4">
            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4"><Stethoscope className="w-5 h-5 text-blue-400" /> Visit History</h2>
              {visits.length === 0 ? <p className="text-gray-500 text-sm py-4">No visits recorded</p> : (
                <div className="space-y-3">
                  {visits.map(v => (
                    <div key={v._id} className="border-l-2 border-blue-500/30 pl-4 py-1">
                      <div className="flex items-center gap-2"><Calendar className="w-3.5 h-3.5 text-gray-500" /><span className="text-sm text-gray-300">{new Date(v.date).toLocaleDateString('en-IN')}</span><span className="text-xs px-2 py-0.5 rounded bg-blue-500/10 text-blue-400">{v.visitType}</span></div>
                      <p className="text-white text-sm mt-1">{v.chiefComplaint}</p>
                      {v.doctorName && <p className="text-gray-500 text-xs">Dr. {v.doctorName}</p>}
                      {v.vitals && <p className="text-gray-600 text-xs mt-1">BP: {v.vitals.bp || '—'} · Pulse: {v.vitals.pulse || '—'} · Temp: {v.vitals.temperature || '—'}°C</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2 mb-4"><FileText className="w-5 h-5 text-purple-400" /> Reports & Observations</h2>
              {observations.length === 0 ? <p className="text-gray-500 text-sm py-4">No reports available</p> : (
                <div className="space-y-2">
                  {observations.map(o => (
                    <div key={o._id} className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3">
                      <div>
                        <p className="text-white text-sm">{o.formId?.name || 'Observation'}</p>
                        <p className="text-gray-500 text-xs">{new Date(o.createdAt).toLocaleDateString('en-IN')} · {o.formId?.type || 'clinical'}</p>
                      </div>
                      <button onClick={() => downloadReport('observation', o._id)} className="text-accent text-xs hover:underline">Download</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
