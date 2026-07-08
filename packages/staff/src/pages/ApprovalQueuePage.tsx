import { useEffect, useState, useCallback } from 'react';
import apiClient from '../api/client';
import { CheckCircle, XCircle, Calendar, Receipt, ChevronRight } from 'lucide-react';

interface Approval {
  _id: string;
  type: 'leave' | 'reimbursement';
  requesterName: string;
  requesterId: string;
  title: string;
  submittedDate: string;
  status: string;
  chain?: { level: number; approverName: string; approverRole: string; status: string; comment?: string }[];
}

export default function ApprovalQueuePage() {
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<'all' | 'leave' | 'reimbursement'>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const fetchApprovals = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (typeFilter !== 'all') params.type = typeFilter;
      const { data } = await apiClient.get('/approvals/pending', { params });
      if (data.success) setApprovals(data.data || []);
    } catch { setError('Failed to load approvals'); }
    finally { setLoading(false); }
  }, [typeFilter]);

  useEffect(() => { fetchApprovals(); }, [fetchApprovals]);

  const handleAction = async (id: string, action: 'approve' | 'reject') => {
    const comment = action === 'reject' ? prompt('Reason (optional):') : undefined;
    if (action === 'reject' && comment === null) return;
    try {
      const { data } = await apiClient.post(`/approvals/${id}/${action}`, { comment: comment || undefined });
      if (data.success) { fetchApprovals(); setExpandedId(null); }
      else alert(data.message || 'Action failed');
    } catch { alert('Failed to process approval'); }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Approval Queue</h1>
          <p className="text-gray-400 mt-1">{approvals.length} pending approvals</p>
        </div>

        <div className="flex gap-2">
          {(['all', 'leave', 'reimbursement'] as const).map(t => (
            <button key={t} onClick={() => setTypeFilter(t)}
              className={`px-4 py-2 text-sm rounded-lg capitalize transition-colors ${typeFilter === t ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30' : 'text-gray-400 border border-gray-800 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>

        {loading ? <div className="text-gray-400 text-center py-12">Loading...</div>
        : error ? <div className="text-red-400 text-center py-12">{error}</div>
        : approvals.length === 0 ? <div className="text-gray-400 text-center py-12">No pending approvals</div>
        : (
          <div className="space-y-3">
            {approvals.map(a => (
              <div key={a._id} className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
                <div className="p-5 flex items-center gap-4 cursor-pointer" onClick={() => setExpandedId(expandedId === a._id ? null : a._id)}>
                  {a.type === 'leave' ? <Calendar className="w-5 h-5 text-blue-400" /> : <Receipt className="w-5 h-5 text-green-400" />}
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-white font-medium">{a.requesterName}</span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-gray-800 text-gray-400 capitalize">{a.type}</span>
                    </div>
                    <p className="text-gray-400 text-sm mt-0.5">{a.title}</p>
                  </div>
                  <span className="text-xs text-gray-500">{new Date(a.submittedDate).toLocaleDateString()}</span>
                  <ChevronRight className="w-4 h-4 text-gray-600" />
                </div>

                {expandedId === a._id && (
                  <div className="px-5 pb-5 border-t border-gray-800 pt-4 space-y-3">
                    {a.chain && a.chain.length > 0 && (
                      <div className="space-y-2 mb-4">
                        <h4 className="text-xs text-gray-500 uppercase">Approval Chain</h4>
                        {a.chain.map((step, i) => (
                          <div key={i} className="flex items-center gap-3 text-sm">
                            <span className="w-6 h-6 rounded-full bg-gray-800 flex items-center justify-center text-xs text-gray-400">{step.level}</span>
                            <div className="flex-1">
                              <span className="text-white">{step.approverName}</span>
                              <span className="text-gray-500 text-xs ml-2">({step.approverRole})</span>
                            </div>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${step.status === 'approved' ? 'bg-green-500/20 text-green-400' : step.status === 'rejected' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>{step.status}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    <div className="flex gap-3">
                      <button onClick={() => handleAction(a._id, 'approve')} className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-500"><CheckCircle className="w-4 h-4" /> Approve</button>
                      <button onClick={() => handleAction(a._id, 'reject')} className="flex items-center gap-2 px-4 py-2 bg-red-600/20 border border-red-500/30 text-red-400 rounded-lg text-sm hover:bg-red-600/30"><XCircle className="w-4 h-4" /> Reject</button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}