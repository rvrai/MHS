import { useEffect, useState } from 'react';
import CustomerShell from '../components/layout/CustomerShell';
import apiClient from '../api/client';
import { Building2, Phone, MapPin, Clock, Search } from 'lucide-react';

interface Facility {
  _id: string; name: string; category: string;
  description?: string; contact?: string; hours?: string; location?: string;
}

const CATEGORIES = ['All', 'Diagnostics', 'Pharmacy', 'Cafeteria', 'Parking', 'Ambulance', 'Blood Bank'];
const CATEGORY_ICONS: Record<string, string> = {
  Diagnostics: '🔬', Pharmacy: '💊', Cafeteria: '🍽️', Parking: '🅿️', Ambulance: '🚑', 'Blood Bank': '🩸',
};

export default function FacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [hospitals, setHospitals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [facRes, hospRes] = await Promise.all([
          apiClient.get('/facilities'),
          apiClient.get('/hospitals'),
        ]);
        if (facRes.data.success) setFacilities(facRes.data.data || []);
        if (hospRes.data.success) setHospitals(hospRes.data.data || []);
      } catch {} finally { setLoading(false); }
    })();
  }, []);

  const filtered = facilities.filter(f => {
    if (activeCategory !== 'All' && f.category !== activeCategory) return false;
    if (search && !f.name.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <CustomerShell>
      <div className="space-y-6">
        <div><h1 className="text-2xl font-bold text-white">Hospital Facilities</h1><p className="text-gray-400 text-sm mt-1">Browse available services and amenities</p></div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search facilities..." className="w-full bg-gray-900 border border-gray-800 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:border-accent/50" />
        </div>

        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map(c => (
            <button key={c} onClick={() => setActiveCategory(c)} className={`px-3 py-1.5 text-xs rounded-full transition-colors ${activeCategory === c ? 'bg-accent/20 text-accent border border-accent/30' : 'bg-gray-800 text-gray-400 border border-gray-700 hover:text-white'}`}>
              {CATEGORY_ICONS[c] && <span className="mr-1">{CATEGORY_ICONS[c]}</span>}{c}
            </button>
          ))}
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(f => (
              <div key={f._id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 hover:border-accent/30 transition-colors">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-accent/20 rounded-lg flex items-center justify-center text-lg shrink-0">{CATEGORY_ICONS[f.category] || '🏥'}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-white font-semibold">{f.name}</h3>
                    <span className="text-xs text-accent capitalize">{f.category}</span>
                    {f.description && <p className="text-gray-400 text-sm mt-1">{f.description}</p>}
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                      {f.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {f.location}</span>}
                      {f.hours && <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {f.hours}</span>}
                      {f.contact && <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {f.contact}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {filtered.length === 0 && <div className="col-span-2 text-center py-12"><Building2 className="w-10 h-10 text-gray-600 mx-auto mb-2" /><p className="text-gray-400 text-sm">No facilities found</p></div>}
          </div>
        )}

        {hospitals.length > 0 && (
          <div>
            <h2 className="text-lg font-semibold text-white mb-3">Network Hospitals</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {hospitals.map((h: any) => (
                <div key={h._id} className="bg-gray-900 border border-gray-800 rounded-xl p-4">
                  <h3 className="text-white font-medium">{h.name}</h3>
                  <p className="text-gray-500 text-xs">{h.code} {h.city && `· ${h.city}`}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </CustomerShell>
  );
}
