import { useEffect, useState } from 'react';
import { Heart, Server, Activity } from 'lucide-react';

interface PanelHealth { name: string; port: number; status: 'ok'|'error'; responseTime: number; }

const PANELS: PanelHealth[] = [
  { name: 'Super Admin API', port: 3001, status: 'ok', responseTime: 0 },
  { name: 'Admin API', port: 3002, status: 'ok', responseTime: 0 },
  { name: 'Staff API', port: 3003, status: 'ok', responseTime: 0 },
  { name: 'Customer API', port: 3004, status: 'ok', responseTime: 0 },
];

const ENDPOINTS = {
  'Super Admin (3001)': ['POST /api/auth/login', 'GET /api/organizations', 'PUT /api/organizations/:id', 'PATCH /api/organizations/:id/status', 'GET /api/features/catalog'],
  'Admin (3002)': ['GET /api/patients', 'POST /api/appointments', 'GET /api/billing/invoices', 'POST /api/lab/tests'],
  'Staff (3003)': ['GET /api/staff/dashboard', 'POST /api/attendance/check-in', 'GET /api/hr/leaves'],
  'Customer (3004)': ['POST /api/auth/send-otp', 'GET /api/customer/profile', 'GET /api/customer/reports'],
};

export default function HealthPage() {
  const [panels, setPanels] = useState<PanelHealth[]>(PANELS);
  const [tab, setTab] = useState<'api'|'errors'>('api');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const results = await Promise.all(
        PANELS.map(async (p) => {
          const start = Date.now();
          try {
            const res = await fetch(`http://localhost:${p.port}/health`);
            return { ...p, status: res.ok ? 'ok' as const : 'error' as const, responseTime: Date.now() - start };
          } catch { return { ...p, status: 'error' as const, responseTime: Date.now() - start }; }
        })
      );
      setPanels(results);
      setLoading(false);
    })();
  }, []);

  const okCount = panels.filter(p => p.status === 'ok').length;

  return (
    <div className="p-6 space-y-6">
      <div><h1 className="text-2xl font-bold text-white">System Health</h1><p className="text-gray-400 text-sm mt-1">{okCount}/{panels.length} services healthy</p></div>

      {loading ? <div className="text-gray-400 text-center py-12">Checking services...</div> : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {panels.map(p => (
            <div key={p.name} className={`glass-light rounded-xl p-5 border ${p.status === 'ok' ? 'border-green-500/30' : 'border-red-500/30'}`}>
              <div className="flex items-center justify-between mb-3">
                <Server className={`w-5 h-5 ${p.status === 'ok' ? 'text-green-400' : 'text-red-400'}`} />
                <span className={`w-2.5 h-2.5 rounded-full ${p.status === 'ok' ? 'bg-green-400' : 'bg-red-400'}`} />
              </div>
              <h3 className="text-white font-semibold text-sm">{p.name}</h3>
              <p className={`text-xs mt-1 ${p.status === 'ok' ? 'text-green-400' : 'text-red-400'}`}>
                Port {p.port} · {p.responseTime}ms
              </p>
            </div>
          ))}
        </div>
      )}

      <div className="flex gap-2 border-b border-glass-border pb-2">
        {(['api','errors'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm rounded-lg capitalize ${tab === t ? 'bg-blue-600/20 text-blue-400' : 'text-gray-400 hover:text-white'}`}>{t === 'api' ? 'API Endpoints' : 'Error Logs'}</button>
        ))}
      </div>

      {tab === 'api' ? (
        <div className="space-y-4">
          {Object.entries(ENDPOINTS).map(([panel, routes]) => (
            <div key={panel} className="glass-light rounded-xl p-5 border border-glass-border">
              <h3 className="text-white font-semibold mb-3">{panel}</h3>
              <div className="space-y-1">
                {routes.map(r => (
                  <div key={r} className="flex items-center gap-3 text-sm py-1.5 border-b border-glass-border last:border-0">
                    <span className="w-16 text-xs font-mono text-blue-400">{r.split(' ')[0]}</span>
                    <span className="text-gray-300">{r.split(' ').slice(1).join(' ')}</span>
                    <span className="ml-auto w-2 h-2 rounded-full bg-green-400" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-light rounded-xl p-5 border border-glass-border text-center py-16">
          <Activity className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-500">Error log viewer — coming soon</p>
          <p className="text-gray-600 text-xs mt-1">Server-side error tracking will be displayed here</p>
        </div>
      )}
    </div>
  );
}