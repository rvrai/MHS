import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { ArrowRightLeft, Eye, EyeOff, Printer } from 'lucide-react';

interface Visit {
  _id: string;
  date: string;
  chiefComplaint: string;
  doctorName?: string;
}

interface ComparisonResult {
  field: string;
  visit1Value: any;
  visit2Value: any;
  changed: boolean;
}

export default function ComparisonPage() {
  const navigate = useNavigate();
  const [patientId, setPatientId] = useState('');
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loadingVisits, setLoadingVisits] = useState(false);
  const [visit1Id, setVisit1Id] = useState('');
  const [visit2Id, setVisit2Id] = useState('');
  const [visit1Data, setVisit1Data] = useState<Visit | null>(null);
  const [visit2Data, setVisit2Data] = useState<Visit | null>(null);
  const [comparison, setComparison] = useState<ComparisonResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showUnchanged, setShowUnchanged] = useState(true);

  const fetchVisits = async () => {
    if (!patientId) return;
    setLoadingVisits(true);
    try {
      const { data } = await apiClient.get(`/patients/${patientId}/visits`);
      setVisits(data.data || []);
    } catch {} finally { setLoadingVisits(false); }
  };

  const compareVisits = async () => {
    if (!visit1Id || !visit2Id) return;
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/observations/compare?visit1=${visit1Id}&visit2=${visit2Id}`);
      if (data.success) {
        setVisit1Data(data.data.visit1);
        setVisit2Data(data.data.visit2);
        setComparison(data.data.comparison || []);
      }
    } catch {} finally { setLoading(false); }
  };

  const formatValue = (v: any) => {
    if (v === null || v === undefined) return '—';
    if (typeof v === 'boolean') return v ? 'Yes' : 'No';
    return String(v);
  };

  const displayedComparison = showUnchanged ? comparison : comparison.filter(c => c.changed);

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Side-by-Side Comparison</h1>
          <p className="text-gray-400 mt-1">Compare two visits for the same patient</p>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5 space-y-4">
          <div>
            <label className="block text-xs text-gray-400 mb-1">Patient ID</label>
            <div className="flex gap-2">
              <input value={patientId} onChange={e => setPatientId(e.target.value)} placeholder="Enter patient ID"
                className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm" />
              <button onClick={fetchVisits} className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500">Load</button>
            </div>
          </div>
          {loadingVisits ? <p className="text-gray-500 text-sm">Loading...</p> : visits.length > 0 && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1">Visit 1 (Older)</label>
                <select value={visit1Id} onChange={e => setVisit1Id(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                  <option value="">Select...</option>
                  {visits.map(v => <option key={v._id} value={v._id}>{new Date(v.date).toLocaleDateString()} — {v.chiefComplaint}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1">Visit 2 (Newer)</label>
                <select value={visit2Id} onChange={e => setVisit2Id(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm">
                  <option value="">Select...</option>
                  {visits.map(v => <option key={v._id} value={v._id}>{new Date(v.date).toLocaleDateString()} — {v.chiefComplaint}</option>)}
                </select>
              </div>
            </div>
          )}
          {visit1Id && visit2Id && (
            <div className="flex gap-3">
              <button onClick={compareVisits} disabled={loading}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 disabled:opacity-50">
                <ArrowRightLeft className="w-4 h-4" /> {loading ? 'Comparing...' : 'Compare'}
              </button>
              <button onClick={() => setShowUnchanged(!showUnchanged)}
                className="flex items-center gap-2 px-4 py-2 border border-gray-700 rounded-lg text-sm text-gray-300 hover:text-white">
                {showUnchanged ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showUnchanged ? 'Hide Unchanged' : 'Show All'}
              </button>
            </div>
          )}
        </div>

        {comparison.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
            <div className="grid grid-cols-3 gap-0">
              <div className="bg-gray-800/50 p-3 text-xs text-gray-400 uppercase font-medium">Field</div>
              <div className="bg-gray-800/50 p-3 text-xs text-gray-400 uppercase font-medium text-center">
                {visit1Data ? new Date(visit1Data.date).toLocaleDateString() : 'Visit 1'}
              </div>
              <div className="bg-gray-800/50 p-3 text-xs text-gray-400 uppercase font-medium text-center">
                {visit2Data ? new Date(visit2Data.date).toLocaleDateString() : 'Visit 2'}
              </div>
              {displayedComparison.map((c, i) => (
                <div key={i} className="contents">
                  <div className={`p-3 text-sm border-t border-gray-800 ${c.changed ? 'text-white' : 'text-gray-500'}`}>{c.field}</div>
                  <div className={`p-3 text-sm text-center border-t border-gray-800 ${c.changed ? 'font-bold text-blue-300 bg-blue-500/5' : 'text-gray-500'}`}>{formatValue(c.visit1Value)}</div>
                  <div className={`p-3 text-sm text-center border-t border-gray-800 ${c.changed ? 'font-bold text-blue-300 bg-blue-500/5' : 'text-gray-500'}`}>{formatValue(c.visit2Value)}</div>
                </div>
              ))}
            </div>
            <div className="p-4 border-t border-gray-800 flex justify-end">
              <button onClick={() => window.print()}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600/20 border border-blue-500/30 text-blue-400 rounded-lg text-sm hover:bg-blue-600/30">
                <Printer className="w-4 h-4" /> Print
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}