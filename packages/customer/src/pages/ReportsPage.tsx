import { useEffect, useState } from 'react';
import CustomerShell from '../components/layout/CustomerShell';
import apiClient from '../api/client';
import { FileText, Download, FlaskConical, Stethoscope, FileDown } from 'lucide-react';

interface Report { _id: string; type: 'lab'|'prescription'|'discharge'; title: string; date: string; doctorName?: string; description?: string; }

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const res = await apiClient.get('/customer/reports'); if (res.data.success) setReports(res.data.data || []); } catch {}
      finally { setLoading(false); }
    })();
  }, []);

  const typeBadge = (t: string) => {
    const colors: Record<string,string> = { lab: 'bg-purple-500/20 text-purple-400', prescription: 'bg-blue-500/20 text-blue-400', discharge: 'bg-green-500/20 text-green-400' };
    return <span className={`px-2 py-0.5 text-xs rounded-full ${colors[t]||'bg-gray-500/20 text-gray-400'}`}>{t}</span>;
  };

  const typeIcon = (t: string) => {
    if (t === 'lab') return <FlaskConical className="w-5 h-5 text-purple-400" />;
    if (t === 'prescription') return <FileText className="w-5 h-5 text-blue-400" />;
    return <FileDown className="w-5 h-5 text-green-400" />;
  };

  return (
    <CustomerShell>
      <div className="space-y-6 max-w-3xl">
        <div><h1 className="text-2xl font-bold text-white">My Reports</h1><p className="text-gray-400 text-sm mt-1">{reports.length} reports</p></div>
        {loading ? <div className="text-gray-400 text-center py-12">Loading reports...</div>
        : reports.length === 0 ? <div className="text-gray-400 text-center py-12">No reports available</div>
        : (
          <div className="space-y-3">
            {reports.map(r => (
              <div key={r._id} className="glass-light rounded-xl p-5 border border-glass-border hover:border-glass-border-hover transition-all">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${r.type==='lab'?'bg-purple-500/10':r.type==='prescription'?'bg-blue-500/10':'bg-green-500/10'}`}>{typeIcon(r.type)}</div>
                    <div>
                      <h3 className="text-white font-medium">{r.title}</h3>
                      <p className="text-gray-400 text-sm">{r.doctorName ? `Dr. ${r.doctorName} · ` : ''}{new Date(r.date).toLocaleDateString()}</p>
                      {r.description && <p className="text-gray-500 text-xs mt-1">{r.description}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {typeBadge(r.type)}
                    <a href={`/api/customer/reports/${r._id}/download`} className="p-2 text-gray-400 hover:text-blue-400 rounded-lg hover:bg-blue-500/10" title="Download"><Download className="w-4 h-4" /></a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </CustomerShell>
  );
}