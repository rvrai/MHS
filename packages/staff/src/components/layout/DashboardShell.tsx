import { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { LayoutDashboard, Clock, Calendar, Receipt, User, LogOut, Bell } from 'lucide-react';
import { useAuthStore } from '../../store/auth';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/attendance', label: 'Attendance', icon: Clock },
  { to: '/leaves', label: 'Leaves', icon: Calendar },
  { to: '/reimbursements', label: 'Reimbursements', icon: Receipt },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function DashboardShell({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const logout = useAuthStore(s => s.logout);

  return (
    <div className="min-h-screen bg-void flex">
      <aside className="w-52 bg-deep border-r border-glass-border flex flex-col flex-shrink-0">
        <div className="h-16 flex items-center px-4 border-b border-glass-border">
          <span className="text-lg font-bold text-white">Staff Portal</span>
        </div>
        <nav className="flex-1 py-4 space-y-1">
          {NAV.map(item => {
            const Icon = item.icon;
            const active = window.location.pathname === item.to;
            return (
              <button key={item.to} onClick={() => navigate(item.to)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm ${active ? 'bg-blue-600/20 text-blue-400 border-r-2 border-blue-500' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}>
                <Icon size={18} /><span>{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-glass-border">
          <button onClick={() => { logout(); navigate('/login'); }} className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm py-2">
            <LogOut size={16} /><span>Logout</span>
          </button>
        </div>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-deep/80 backdrop-blur-xl border-b border-glass-border flex items-center justify-between px-6">
          <span className="text-sm text-gray-400">Welcome back</span>
          <button className="relative text-gray-400 hover:text-white p-2"><Bell size={18} /><span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" /></button>
        </header>
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}