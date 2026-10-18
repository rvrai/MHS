import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Search, User, ChevronRight, Filter, Calendar, Phone, AlertTriangle, Plus, History, FileText } from 'lucide-react';

interface Patient {
  _id: string; firstName: string; lastName: string; gender: string;
  dateOfBirth: string; phoneHash?: string; hasCriticalAlert?: boolean;
  hasAnyAlert?: boolean; lastVisitDate?: string;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchPatients = async (q = '') => {
    setLoading(true);
    try {
      const endpoint = q ? `/patients/search?q=${encodeURIComponent(q)}` : '/patients';
      const { data } = await apiClient.get(endpoint);
      setPatients(q ? (data.data || []) : (data.data || data.patients || []));
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to load patients');
    } finally { setLoading(false); }
  };

  useEffect(() => { fetchPatients(); }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPatients(search);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Patient Search</h1>
            <p className="text-gray-400 mt-1">Search and manage patient records</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex items-center bg-gray-900 border border-gray-800 rounded-2xl px-4 py-3 focus-within:border-blue-500/50 transition-colors">
            <Search size={20} className="text-gray-500 mr-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone, or patient ID..."
              className="flex-1 bg-transparent text-white outline-none placeholder-gray-500"
            />
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl text-sm font-semibold transition-colors">
              Search
            </button>
          </div>
        </form>

        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 mb-4">{error}</div>}

        {loading && <p className="text-center py-12 text-gray-400">Loading patients...</p>}

        {!loading && patients.length === 0 && (
          <div className="text-center py-12 bg-gray-900 rounded-2xl">
            <User size={48} className="mx-auto mb-4 text-gray-600" />
            <p className="text-gray-400">{search ? 'No patients matching your search' : 'No patients registered'}</p>
          </div>
        )}

        <div className="space-y-2">
          {patients.map((p) => (
            <div
              key={p._id}
              onClick={() => navigate(`/patients/${p._id}`)}
              className="bg-gray-900 border border-gray-800 rounded-2xl p-4 hover:border-gray-700 cursor-pointer transition-colors flex items-center justify-between"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-blue-600/20 rounded-full flex items-center justify-center text-blue-400 font-bold">
                  {p.firstName?.[0]}{p.lastName?.[0]}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{p.firstName} {p.lastName}</h3>
                    {p.hasCriticalAlert && <span title="Critical alert"><AlertTriangle size={16} className="text-red-400" /></span>}
                    {p.hasAnyAlert && !p.hasCriticalAlert && <span title="Alert"><AlertTriangle size={16} className="text-yellow-400" /></span>}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-400 mt-0.5">
                    <span>{p.gender}</span>
                    {p.dateOfBirth && <span className="flex items-center gap-1"><Calendar size={12} /> {new Date(p.dateOfBirth).toLocaleDateString('en-IN')}</span>}
                    {p.lastVisitDate && <span>Last visit: {new Date(p.lastVisitDate).toLocaleDateString('en-IN')}</span>}
                  </div>
                </div>
              </div>
              <ChevronRight size={20} className="text-gray-600" />
              <div className="flex items-center gap-2 ml-3" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => navigate(`/visits?patientId=${p._id}`)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-green-600/20 text-green-400 rounded-lg text-xs font-medium hover:bg-green-600/30 transition-colors"
                  title="New Visit"
                >
                  <Plus size={14} /> Visit
                </button>
                <button
                  onClick={() => navigate(`/patients/${p._id}`)}
                  className="flex items-center gap-1 px-3 py-1.5 bg-blue-600/20 text-blue-400 rounded-lg text-xs font-medium hover:bg-blue-600/30 transition-colors"
                  title="View History"
                >
                  <History size={14} /> History
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}