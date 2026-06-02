import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Stethoscope, FileText, Heart, Activity, Pill } from 'lucide-react';

interface ClinicalNote {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string } | string;
  type: string;
  doctorName?: string;
  date: string;
  summary?: string;
}

const TABS = [
  { key: 'all', label: 'All Notes', icon: FileText },
  { key: 'soap', label: 'SOAP Notes', icon: Stethoscope },
  { key: 'vitals', label: 'Vitals', icon: Heart },
  { key: 'examination', label: 'Examinations', icon: Activity },
  { key: 'prescription', label: 'Prescriptions', icon: Pill },
];

export default function ClinicalPage() {
  const [notes, setNotes] = useState<ClinicalNote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  const getPatientName = (p: any) => {
    if (!p) return '—';
    if (typeof p === 'string') return p;
    return `${p.firstName || ''} ${p.lastName || ''}`.trim() || '—';
  };

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const params: any = {};
      if (activeTab !== 'all') params.type = activeTab;
      const res = await apiClient.get('/clinical-notes', { params });
      if (res.data.success) setNotes(res.data.data || []);
    } catch { setError('Failed to load clinical notes'); }
    finally { setLoading(false); }
  }, [activeTab]);

  useEffect(() => { fetchNotes(); }, [fetchNotes]);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Clinical Notes</h1>
          <p className="text-gray-400 text-sm mt-1">{notes.length} notes</p>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {TABS.map(tab => {
            const Icon = tab.icon;
            return (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm whitespace-nowrap transition-colors ${activeTab === tab.key ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-glass-border hover:text-white'}`}>
                <Icon className="w-4 h-4" />{tab.label}
              </button>
            );
          })}
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading clinical notes...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : notes.length === 0 ? <div className="text-gray-400 text-center py-12">No clinical notes found</div>
        : (
          <div className="space-y-3">
            {notes.map(n => (
              <div key={n._id} className="glass-light rounded-xl p-4 border border-glass-border hover:border-glass-border-hover transition-all cursor-pointer">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <span className="text-white font-medium">{getPatientName(n.patientId)}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 capitalize">{n.type}</span>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(n.date).toLocaleDateString()}</span>
                </div>
                {n.summary && <p className="text-gray-400 text-sm">{n.summary}</p>}
                {n.doctorName && <p className="text-gray-500 text-xs mt-2">Dr. {n.doctorName}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}