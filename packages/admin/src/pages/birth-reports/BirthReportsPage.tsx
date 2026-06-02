import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardShell from '../../components/layout/DashboardShell';
import apiClient from '../../api/client';
import { Baby, Plus, Search, Edit } from 'lucide-react';

interface BirthReport {
  _id: string;
  patientId: { _id: string; firstName: string; lastName: string; patientId: string };
  doctorId: { _id: string; firstName: string; lastName: string };
  babyGender: string;
  dateOfBirth: string;
  timeOfBirth?: string;
  birthWeight?: number;
  description?: string;
  createdAt: string;
}

export default function BirthReportsPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState<BirthReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 20;

  useEffect(() => {
    loadReports();
  }, [page]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const { data } = await apiClient.get(`/birth-reports?page=${page}&limit=${perPage}`);
      if (data.success) {
        setReports(data.data);
        setTotal(data.meta?.total || 0);
      }
    } catch (err) {
      console.error('Failed to load birth reports:', err);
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
            <h1 className="text-2xl font-bold text-white">Birth Reports</h1>
            <p className="text-gray-400 text-sm mt-1">Record and manage birth events</p>
          </div>
          <button
            onClick={() => {/* TODO: open create modal */}}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors"
          >
            <Plus size={16} /> Record Birth
          </button>
        </div>

        {loading ? (
          <div className="text-gray-400 text-center py-12">Loading...</div>
        ) : reports.length === 0 ? (
          <div className="glass-light rounded-xl p-12 text-center border border-glass-border">
            <Baby className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400">No birth reports recorded yet</p>
          </div>
        ) : (
          <>
            <div className="glass-light rounded-xl border border-glass-border overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-glass-border">
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Patient</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Doctor</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Baby Gender</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Date of Birth</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Weight (g)</th>
                    <th className="text-left p-4 text-xs uppercase text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((r) => (
                    <tr key={r._id} className="border-b border-glass-border/50 hover:bg-white/5">
                      <td className="p-4 text-white text-sm">
                        {r.patientId?.firstName} {r.patientId?.lastName}
                        <span className="text-gray-500 text-xs ml-2">({r.patientId?.patientId})</span>
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        {r.doctorId?.firstName} {r.doctorId?.lastName}
                      </td>
                      <td className="p-4">
                        <span className={`text-sm px-2 py-0.5 rounded-full ${
                          r.babyGender === 'male' ? 'bg-blue-500/20 text-blue-400' :
                          r.babyGender === 'female' ? 'bg-pink-500/20 text-pink-400' :
                          'bg-gray-500/20 text-gray-400'
                        }`}>
                          {r.babyGender}
                        </span>
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        {new Date(r.dateOfBirth).toLocaleDateString()}
                        {r.timeOfBirth && <span className="text-gray-500 ml-1">{r.timeOfBirth}</span>}
                      </td>
                      <td className="p-4 text-gray-300 text-sm">
                        {r.birthWeight ? `${r.birthWeight}g` : '—'}
                      </td>
                      <td className="p-4">
                        <button className="text-blue-400 hover:text-blue-300 text-sm">
                          <Edit size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between text-sm text-gray-400">
                <span>Page {page} of {totalPages} ({total} total)</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <button
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="px-3 py-1 rounded bg-glass-light border border-glass-border disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardShell>
  );
}
