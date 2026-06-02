import { useEffect, useState } from 'react';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Activity, Plus } from 'lucide-react';

interface OperationReport {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string; patientId: string };
  primarySurgeonId: { _id: string; firstName: string; lastName: string };
  operationType: string;
  operationDate: string;
  status: string;
  anesthesiaType?: string;
  createdAt: string;
}

const STATUS_COLORS: Record<string, string> = {
  scheduled: 'bg-amber-500/20 text-amber-400',
  in_progress: 'bg-blue-500/20 text-blue-400',
  completed: 'bg-emerald-500/20 text-emerald-400',
  cancelled: 'bg-red-500/20 text-red-400',
};

export default function OperationReportsPage() {
  const [reports, setReports] = useState<OperationReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const perPage = 20;

  useEffect(() => {
    loadReports();
  }, [page, statusFilter]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: String(page), limit: String(perPage) });
      if (statusFilter) params.set('status', statusFilter);
      const { data } = await apiClient.get(`/operation-reports?${params}`);
      if (data.success) {
        setReports(data.data);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load operation reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const totalPages = Math.ceil(total / perPage);

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Operation Reports</h1>
            <p className="text-gray-400 text-sm mt-1">Manage surgical operations and status tracking</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors">
            <Plus size={16} /> Schedule Operation
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-3">
          {['', 'scheduled', 'in_progress', 'completed', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-sm capitalize transition-colors ${
                statusFilter === s
                  ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                  : 'text-gray-400 border border-glass-border hover:text-white'
              }`}
            >
              {s || 'All'}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : reports.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <Activity className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No operation reports found</p>
          </div>
        ) : (
          <>
            <div className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Patient</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Surgeon</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Operation</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Date</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Status</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400">Anesthesia</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r._id} className="border-b border-glass-border/50 hover:bg-white/5">
                      <td className="p-4 text-white text-sm">
                        {r.patientId?.firstName} {r.patientId?.lastName}
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        Dr. {r.primarySurgeonId?.firstName} {r.primarySurgeonId?.lastName}
                      </td>
                      <td className="p-4 text-gray-300 text-sm">{r.operationType}</td>
                      <td className="p-4 text-gray-300 text-sm">
                        {new Date(r.operationDate).toLocaleDateString()}
                      </td>
                      <td className="p-4">
                        <span className={`text-xs px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[r.status] || 'bg-gray-500/20 text-gray-400'}`}>
                          {r.status.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="p-4 text-gray-300 text-sm">{r.anesthesiaType || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>Page {page} of {totalPages}</span>
                <div className="flex gap-2">
                  <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40">Previous</button>
                  <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40">Next</button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardShell>
  );
}
