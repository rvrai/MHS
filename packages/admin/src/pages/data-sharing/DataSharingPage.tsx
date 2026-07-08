import { useEffect, useState, useCallback } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Save, Shield, Check } from 'lucide-react';

interface Branch {
  _id: string; name: string; code: string;
}

interface SharedModule {
  module: string; canRead: boolean; canWrite: boolean; canUpdate: boolean; canDelete: boolean;
}

interface Policy {
  _id: string; sourceBranchId: Branch | string; targetBranchId: Branch | string;
  sharedModules: SharedModule[]; isBidirectional: boolean; isActive: boolean;
}

const MODULES = ['patients', 'appointments', 'billing', 'inventory', 'clinicalNotes', 'prescriptions', 'lab', 'radiology'];
const ACTIONS = [
  { key: 'canRead', label: 'R', color: 'text-blue-400' },
  { key: 'canWrite', label: 'W', color: 'text-green-400' },
  { key: 'canUpdate', label: 'U', color: 'text-yellow-400' },
  { key: 'canDelete', label: 'D', color: 'text-red-400' },
] as const;

export default function DataSharingPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [policies, setPolicies] = useState<Policy[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [sourceBranchId, setSourceBranchId] = useState('');
  const [targetBranchId, setTargetBranchId] = useState('');
  const [bidirectional, setBidirectional] = useState(false);
  const [moduleToggles, setModuleToggles] = useState<Record<string, SharedModule>>({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [branchRes, policyRes] = await Promise.all([
        apiClient.get('/branches'),
        apiClient.get('/data-sharing-policies'),
      ]);
      if (branchRes.data.success) setBranches(branchRes.data.data || []);
      if (policyRes.data.success) setPolicies(policyRes.data.data || []);
    } catch { setError('Failed to load data'); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    const toggles: Record<string, SharedModule> = {};
    MODULES.forEach(m => { toggles[m] = { module: m, canRead: true, canWrite: false, canUpdate: false, canDelete: false }; });
    setModuleToggles(toggles);
  }, []);

  const toggleAction = (mod: string, action: string) => {
    setModuleToggles(prev => ({ ...prev, [mod]: { ...prev[mod], [action]: !(prev[mod] as any)?.[action] } }));
  };

  const handleSave = async () => {
    if (!sourceBranchId || !targetBranchId) { setError('Select both branches'); return; }
    if (sourceBranchId === targetBranchId) { setError('Cannot share with same branch'); return; }
    setError(null);
    try {
      const modules = Object.values(moduleToggles).filter(m => m.canRead || m.canWrite || m.canUpdate || m.canDelete);
      await apiClient.put('/data-sharing-policies', {
        sourceBranchId, targetBranchId, sharedModules: modules, isBidirectional: bidirectional,
      });
      setSuccess('Policy saved!');
      setTimeout(() => setSuccess(null), 3000);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Failed to save policy');
    }
  };

  const getBranchName = (b: any) => typeof b === 'string' ? b : b?.name || '—';

  return (
    <DashboardShell>
      <div className="space-y-6 max-w-5xl">
        <div><h1 className="text-2xl font-bold text-white">Data Sharing Policies</h1><p className="text-gray-400 text-sm mt-1">Configure which branches can access each other&apos;s data</p></div>
        {error && <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">{error}</div>}
        {success && <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-3 text-green-400 text-sm flex items-center gap-2"><Check className="w-4 h-4" /> {success}</div>}

        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <h2 className="text-lg font-semibold text-white mb-4">New Sharing Policy</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div><label className="block text-xs text-gray-400 mb-1">Source Branch</label>
              <select value={sourceBranchId} onChange={e => setSourceBranchId(e.target.value)} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                <option value="">Select source branch...</option>
                {branches.map(b => <option key={b._id} value={b._id}>{b.name} ({b.code})</option>)}
              </select></div>
            <div><label className="block text-xs text-gray-400 mb-1">Target Branch</label>
              <select value={targetBranchId} onChange={e => setTargetBranchId(e.target.value)} className="w-full bg-surface border border-glass-border rounded-lg px-3 py-2 text-white text-sm">
                <option value="">Select target branch...</option>
                {branches.filter(b => b._id !== sourceBranchId).map(b => <option key={b._id} value={b._id}>{b.name} ({b.code})</option>)}
              </select></div>
          </div>
          <label className="flex items-center gap-2 mb-4 cursor-pointer">
            <input type="checkbox" checked={bidirectional} onChange={e => setBidirectional(e.target.checked)} className="rounded accent-blue-600 w-4 h-4" />
            <span className="text-sm text-gray-300">Bidirectional sharing</span>
          </label>

          <h3 className="text-sm font-medium text-gray-300 mb-2">Module Permissions</h3>
          <div className="overflow-x-auto mb-4">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-glass-border">
                <th className="text-left py-2 px-2 text-xs text-gray-400 uppercase">Module</th>
                {ACTIONS.map(a => <th key={a.key} className={`text-center py-2 px-2 text-xs ${a.color}`}>{a.label}</th>)}
              </tr></thead>
              <tbody>
                {MODULES.map(mod => (
                  <tr key={mod} className="border-b border-glass-border/50 hover:bg-white/5">
                    <td className="py-2 px-2 text-gray-300 capitalize">{mod.replace(/([A-Z])/g, ' $1').trim()}</td>
                    {ACTIONS.map(a => (
                      <td key={a.key} className="text-center py-2 px-2">
                        <button onClick={() => toggleAction(mod, a.key)} className={`w-8 h-7 rounded text-xs font-mono transition-colors ${(moduleToggles[mod] as any)?.[a.key] ? 'bg-blue-600/30 text-blue-400 border border-blue-500/40' : 'bg-gray-800 text-gray-600 border border-gray-700 hover:border-gray-600'}`}>{a.label}</button>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <button onClick={handleSave} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-500 transition-colors text-sm"><Save className="w-4 h-4" /> Save Policy</button>
        </div>

        <div className="glass-light rounded-xl p-6 border border-glass-border">
          <h2 className="text-lg font-semibold text-white mb-4">Active Policies</h2>
          {loading ? <p className="text-gray-400 text-sm py-4">Loading...</p> : policies.length === 0 ? (
            <div className="text-center py-8"><Shield className="w-10 h-10 text-gray-600 mx-auto mb-2" /><p className="text-gray-400 text-sm">No sharing policies configured</p><p className="text-gray-500 text-xs mt-1">Branches are isolated by default</p></div>
          ) : (
            <div className="space-y-3">
              {policies.map((p: Policy) => (
                <div key={p._id} className="bg-surface/50 border border-glass-border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2"><span className="text-white font-medium text-sm">{getBranchName(p.sourceBranchId)}</span><span className="text-gray-500">{p.isBidirectional ? '↔' : '→'}</span><span className="text-white font-medium text-sm">{getBranchName(p.targetBranchId)}</span></div>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${p.isActive ? 'bg-green-500/20 text-green-400' : 'bg-gray-500/20 text-gray-400'}`}>{p.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {p.sharedModules.filter((m: SharedModule) => m.canRead || m.canWrite).map((m: SharedModule) => (
                      <span key={m.module} className="px-2 py-0.5 text-xs rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 capitalize">{m.module.replace(/([A-Z])/g, ' $1').trim()}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
