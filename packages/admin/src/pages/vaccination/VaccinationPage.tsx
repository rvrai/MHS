import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Syringe, Plus } from 'lucide-react';

interface Vaccine {
  _id: string;
  vaccineName: string;
  vaccineCode: string;
  manufacturer?: string;
  doseCount?: number;
  recommendedAges?: string;
  isActive: boolean;
}

interface VaccinationRecord {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string };
  vaccineId: { _id: string; vaccineName: string };
  doseNumber: number;
  administeredDate: string;
  batchNumber?: string;
  site?: string;
  administeredBy?: { firstName: string; lastName: string };
}

export default function VaccinationPage() {
  const [tab, setTab] = useState<'vaccines' | 'records'>('vaccines');
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [records, setRecords] = useState<VaccinationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(tab === 'vaccines' ? { vaccineName: '', vaccineCode: '', manufacturer: '', doseCount: 1, recommendedAges: '' } : { patientId: '', vaccineId: '', doseNumber: 1, administeredDate: '', batchNumber: '', site: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (tab === 'vaccines') loadVaccines();
    else loadRecords();
  }, [tab]);

  const loadVaccines = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/vaccination/vaccines');
      if (data.success) setVaccines(data.data);
    } catch (err) {
      console.error('Failed to load vaccines:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRecords = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/vaccination/records?limit=50');
      if (data.success) setRecords(data.data);
    } catch (err) {
      console.error('Failed to load records:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Vaccination</h1>
            <p className="text-gray-400 text-sm mt-1">Manage vaccine catalog and patient vaccination records</p>
          </div>
          <button onClick={() => { setForm(tab === 'vaccines' ? { vaccineName: '', vaccineCode: '', manufacturer: '', doseCount: 1, recommendedAges: '' } : { patientId: '', vaccineId: '', doseNumber: 1, administeredDate: '', batchNumber: '', site: '' }); setShowModal(true); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">
            <Plus size={16} /> {tab === 'vaccines' ? 'Add Vaccine' : 'Record Vaccination'}
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-3 border-b border-glass-border pb-3">
          {(['vaccines', 'records'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-lg text-sm capitalize transition-colors ${
                tab === t
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {t === 'vaccines' ? 'Vaccine Catalog' : 'Patient Records'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : tab === 'vaccines' ? (
          vaccines.length === 0 ? (
            <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
              <Syringe className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No vaccines in catalog</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {vaccines.map((v) => (
                <div key={v._id} className={`glass-light rounded-xl p-5 border transition-all ${
                  v.isActive ? 'border-glass-border' : 'border-glass-border opacity-60'
                }`}>
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="text-white font-semibold">{v.vaccineName}</h3>
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      v.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-gray-500/20 text-gray-400'
                    }`}>
                      {v.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm">{v.vaccineCode}</p>
                  {v.manufacturer && <p className="text-gray-500 text-xs mt-1">{v.manufacturer}</p>}
                  <div className="flex gap-4 mt-3 text-xs text-gray-500">
                    {v.doseCount && <span>{v.doseCount} doses</span>}
                    {v.recommendedAges && <span>Ages: {v.recommendedAges}</span>}
                  </div>
                </div>
              ))}
            </div>
          )
        ) : (
          records.length === 0 ? (
            <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
              <Syringe className="w-12 h-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400">No vaccination records</p>
            </div>
          ) : (
            <div className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Patient</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Vaccine</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Dose</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Date</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Batch</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Site</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map((r) => (
                    <tr key={r._id} className="border-b border-glass-border/50 hover:bg-white/5">
                      <td className="p-4 text-white text-sm">
                        {r.patientId?.firstName} {r.patientId?.lastName}
                      </td>
                      <td className="p-4 text-gray-300 text-sm">{r.vaccineId?.vaccineName || '—'}</td>
                      <td className="p-4 text-gray-300 text-sm">#{r.doseNumber}</td>
                      <td className="p-4 text-gray-300 text-sm">
                        {new Date(r.administeredDate).toLocaleDateString()}
                      </td>
                      <td className="p-4 text-gray-400 text-sm">{r.batchNumber || '—'}</td>
                      <td className="p-4 text-gray-400 text-sm">{r.site || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>
      {showModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold text-white">{tab === 'vaccines' ? 'Add Vaccine' : 'Record Vaccination'}</h2><button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-white">✕</button></div>
            <form onSubmit={async (e) => { e.preventDefault(); setSubmitting(true); try { if (tab === 'vaccines') { await apiClient.post('/vaccination/vaccines', form); loadVaccines(); } else { await apiClient.post('/vaccination/records', form); loadRecords(); } setShowModal(false); } catch (err) { console.error(err); } finally { setSubmitting(false); } }} className="p-5 space-y-4">
              {tab === 'vaccines' ? (<>
                <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Name *</label><input required value={(form as any).vaccineName} onChange={e => setForm({...form, vaccineName: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div><div><label className="block text-xs text-gray-400 mb-1">Code *</label><input required value={(form as any).vaccineCode} onChange={e => setForm({...form, vaccineCode: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div></div>
                <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Manufacturer</label><input value={(form as any).manufacturer} onChange={e => setForm({...form, manufacturer: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div><div><label className="block text-xs text-gray-400 mb-1">Doses</label><input type="number" value={(form as any).doseCount} onChange={e => setForm({...form, doseCount: parseInt(e.target.value)} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div></div>
              </>) : (<>
                <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Patient ID *</label><input required value={(form as any).patientId} onChange={e => setForm({...form, patientId: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div><div><label className="block text-xs text-gray-400 mb-1">Vaccine ID *</label><input required value={(form as any).vaccineId} onChange={e => setForm({...form, vaccineId: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div></div>
                <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Dose #</label><input type="number" value={(form as any).doseNumber} onChange={e => setForm({...form, doseNumber: parseInt(e.target.value)} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div><div><label className="block text-xs text-gray-400 mb-1">Date *</label><input type="date" required value={(form as any).administeredDate} onChange={e => setForm({...form, administeredDate: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div></div>
                <div className="grid grid-cols-2 gap-3"><div><label className="block text-xs text-gray-400 mb-1">Batch #</label><input value={(form as any).batchNumber} onChange={e => setForm({...form, batchNumber: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div><div><label className="block text-xs text-gray-400 mb-1">Site</label><select value={(form as any).site} onChange={e => setForm({...form, site: e.target.value} as any)} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm"><option value="">Select...</option><option>Left Arm</option><option>Right Arm</option><option>Left Thigh</option><option>Right Thigh</option></select></div></div>
              </>)}
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowModal(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{submitting ? 'Saving...' : 'Save'}</button></div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
