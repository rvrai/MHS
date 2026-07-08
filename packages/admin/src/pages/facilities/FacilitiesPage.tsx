import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Building, Plus, Pencil, Trash2 } from 'lucide-react';

interface Facility {
  _id: string;
  name: string;
  category: string;
  description?: string;
  location?: string;
  timings?: string;
  isActive: boolean;
}

const CATEGORY_COLORS: Record<string, string> = {
  diagnostics: 'bg-purple-500/20 text-purple-400',
  pharmacy: 'bg-emerald-500/20 text-emerald-400',
  cafeteria: 'bg-amber-500/20 text-amber-400',
  parking: 'bg-blue-500/20 text-blue-400',
  ambulance: 'bg-red-500/20 text-red-400',
  blood_bank: 'bg-pink-500/20 text-pink-400',
  physiotherapy: 'bg-cyan-500/20 text-cyan-400',
  other: 'bg-gray-500/20 text-gray-400',
};

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({ name: '', category: 'diagnostics', description: '', location: '', timings: '' });
  const categories = ['diagnostics', 'pharmacy', 'cafeteria', 'parking', 'ambulance', 'blood_bank', 'physiotherapy', 'other'];

  useEffect(() => { loadFacilities(); }, []);

  const loadFacilities = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get('/facilities');
      if (data.success) setFacilities(data.data);
    } catch (err) {
      console.error('Failed to load facilities:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleActive = async (facility: Facility) => {
    try {
      await apiClient.put(`/facilities/${facility._id}`, { isActive: !facility.isActive });
      loadFacilities();
    } catch (err) {
      console.error('Failed to update facility:', err);
    }
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Facilities</h1>
            <p className="text-gray-400 text-sm mt-1">Manage hospital facilities across branches</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">
            <Plus size={16} /> Add Facility
          </button>
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : facilities.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <Building className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No facilities configured</p>
            <p className="text-gray-500 text-sm mt-1">Add diagnostics, pharmacy, cafeteria, and more</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {facilities.map((f) => (
              <div key={f._id} className={`glass-light rounded-xl p-5 border transition-all ${
                f.isActive ? 'border-glass-border hover:border-gray-600' : 'border-glass-border opacity-60'
              }`}>
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full ${CATEGORY_COLORS[f.category] || 'bg-gray-500/20 text-gray-400'}`}>
                    {f.category.replace('_', ' ')}
                  </span>
                  <div className="flex gap-2">
                    <button onClick={() => toggleActive(f)} className={`text-xs px-2 py-1 rounded ${
                      f.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                    }`}>
                      {f.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </div>
                </div>
                <h3 className="text-white font-semibold mb-1">{f.name}</h3>
                {f.description && <p className="text-gray-400 text-sm mb-2">{f.description}</p>}
                <div className="space-y-1 text-xs text-gray-500">
                  {f.location && <p>📍 {f.location}</p>}
                  {f.timings && <p>🕐 {f.timings}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 border border-gray-800 rounded-2xl w-full max-w-md"><div className="flex items-center justify-between p-5 border-b border-gray-800"><h2 className="text-lg font-semibold text-white">Add Facility</h2><button onClick={() => setShowCreate(false)} className="text-gray-400 hover:text-white">✕</button></div>
            <form onSubmit={async (e) => { e.preventDefault(); setSubmitting(true); try { await apiClient.post('/facilities', form); setShowCreate(false); loadFacilities(); } catch (err) { console.error(err); } finally { setSubmitting(false); } }} className="p-5 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs text-gray-400 mb-1">Name *</label><input required value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
                <div><label className="block text-xs text-gray-400 mb-1">Category *</label><select required value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">{categories.map(c => <option key={c} value={c}>{c.replace('_', ' ')}</option>)}</select></div>
              </div>
              <div><label className="block text-xs text-gray-400 mb-1">Description</label><textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm resize-none" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="block text-xs text-gray-400 mb-1">Location</label><input value={form.location} onChange={e => setForm({...form, location: e.target.value})} placeholder="Room/Floor/Building" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
                <div><label className="block text-xs text-gray-400 mb-1">Hours</label><input value={form.timings} onChange={e => setForm({...form, timings: e.target.value})} placeholder="e.g. 9AM-6PM" className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" /></div>
              </div>
              <div className="flex gap-3 pt-2"><button type="button" onClick={() => setShowCreate(false)} className="flex-1 px-4 py-2.5 border border-gray-700 rounded-lg text-gray-300 text-sm">Cancel</button><button type="submit" disabled={submitting} className="flex-1 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium disabled:opacity-50">{submitting ? 'Creating...' : 'Create'}</button></div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
