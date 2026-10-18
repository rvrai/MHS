import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, User, FileText, Calendar, Users, LogOut } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

import { Building2, Activity, Share2 } from 'lucide-react';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: Home },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/appointments', label: 'Appointments', icon: Calendar },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/history', label: 'History', icon: Activity },
  { to: '/family', label: 'Family', icon: Users },
  { to: '/facilities', label: 'Facilities', icon: Building2 },
  { to: '/referrals', label: 'Referrals', icon: Share2 },
];

export default function CustomerShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  return (
    <div className="min-h-screen bg-void flex flex-col">
      <header className="h-16 bg-deep/80 backdrop-blur-xl border-b border-glass-border flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center gap-6">
          <span className="text-lg font-bold brand-gradient-text cursor-pointer" onClick={() => navigate('/dashboard')}>MHS Patient Portal</span>
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(item => {
              const Icon = item.icon;
              const active = window.location.pathname === item.to;
              return (
                <button key={item.to} onClick={() => navigate(item.to)}
                  className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${active ? 'nav-active' : 'text-gray-400 hover:text-white'}`}>
                  <Icon size={16} /><span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
        <button onClick={() => { logout(); navigate('/login'); }} className="flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm">
          <LogOut size={16} /><span className="hidden md:inline">Logout</span>
        </button>
      </header>
      <main id="main-content" className="flex-1 overflow-y-auto p-6">{children}</main>
    </div>
  );
}