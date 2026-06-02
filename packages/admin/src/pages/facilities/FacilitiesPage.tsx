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

  useEffect(() => {
    loadFacilities();
  }, []);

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
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">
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
    </DashboardShell>
  );
}
