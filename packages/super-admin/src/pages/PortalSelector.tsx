import { Link } from 'react-router-dom';

const portals = [
  { name: 'Super Admin', path: '/login', color: 'from-purple-600 to-purple-800', desc: 'Platform Owner — Manage all organizations' },
  { name: 'Admin Panel', path: '/admin', color: 'from-blue-600 to-blue-800', desc: 'Hospital Owners & Admins', external: true, url: '/admin.html' },
  { name: 'Staff Panel', path: '/staff', color: 'from-green-600 to-green-800', desc: 'Doctors, Nurses, Lab Technicians, HR', external: true, url: '/staff.html' },
  { name: 'Patient Portal', path: '/customer', color: 'from-cyan-600 to-cyan-800', desc: 'Patients — Book appointments, view records', external: true, url: '/customer.html' },
];

export default function PortalSelector() {
  return (
    <div className="min-h-screen bg-bg-void flex items-center justify-center p-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-4xl font-bold text-text-primary mb-2">MHS</h1>
        <p className="text-text-secondary mb-8">Medical Hospital System — White-Label ERP</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {portals.map((p) => (
            p.external ? (
              <a
                key={p.name}
                href={p.url}
                className={`bg-glass-medium backdrop-blur-glass-md border border-glass-border rounded-xl p-6 hover:border-glass-border-hover transition-all text-left`}
              >
                <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${p.color} text-white mb-3`}>
                  {p.name}
                </div>
                <p className="text-text-secondary text-sm">{p.desc}</p>
              </a>
            ) : (
              <Link
                key={p.name}
                to={p.path}
                className={`bg-glass-medium backdrop-blur-glass-md border border-glass-border rounded-xl p-6 hover:border-glass-border-hover transition-all text-left`}
              >
                <div className={`inline-block px-3 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${p.color} text-white mb-3`}>
                  {p.name}
                </div>
                <p className="text-text-secondary text-sm">{p.desc}</p>
              </Link>
            )
          ))}
        </div>

        <p className="text-text-tertiary text-xs mt-8">
          All 4 panels share the same MongoDB database with strict tenant isolation
        </p>
      </div>
    </div>
  );
}
