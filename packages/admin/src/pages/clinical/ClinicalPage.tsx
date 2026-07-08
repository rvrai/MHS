import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Stethoscope, FileText, Heart, Activity, Pill, Plus } from 'lucide-react';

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
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ patientId: '', type: 'soap', content: '', doctorName: '' });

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
        <div className="flex items-center justify-between"><div><h1 className="text-2xl font-bold text-white">Clinical Notes</h1><p className="text-gray-400 text-sm mt-1">{notes.length} notes</p></div><button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500"><Plus size={16} /> New Note</button></div>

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
      {showCreate && <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4"><div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold text-white">New Clinical Note</h2><button onClick={()=>setShowCreate(false)} className="text-gray-400 hover:text-white">✕</button></div><form onSubmit={async(e)=>{e.preventDefault();setSubmitting(true);try{await apiClient.post('/clinical-notes',form);setShowCreate(false);fetchNotes()}catch(err){console.error(err)}finally{setSubmitting(false)}}} className="p-5 space-y-4"><div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input required value={form.patientId} onChange={e=>setForm({...form,patientId:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div><div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Type *</label><select value={form.type} onChange={e=>setForm({...form,type:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"><option value="soap">SOAP Note</option><option value="vitals">Vitals</option><option value="examination">Examination</option><option value="prescription">Prescription</option></select></div><div><label className="block text-xs text-gray-400 mb-1">Doctor</label><input value={form.doctorName} onChange={e=>setForm({...form,doctorName:e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"/></div></div><div><label className="block text-xs text-gray-400 mb-1">Content *</label><textarea required value={form.content} onChange={e=>setForm({...form,content:e.target.value})} rows={4} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none"/></div><div className="flex gap-3 pt-2"><button type="button" onClick={()=>setShowCreate(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{submitting?'Saving...':'Save'}</button></div></form></div></div>}
    </DashboardShell>
  );
}