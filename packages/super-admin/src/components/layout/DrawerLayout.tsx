import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../../store/auth';
import {
  LayoutDashboard, Building2, Heart, ClipboardList, MessageSquare, FileText,
  LayoutTemplate, ChevronLeft, ChevronRight, LogOut, Menu, X,
} from 'lucide-react';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, desc: 'Reports & Analytics' },
  { to: '/organisations', label: 'Organisations', icon: Building2, desc: 'Manage hospitals' },
  { to: '/templates', label: 'Templates', icon: LayoutTemplate, desc: 'Drag & drop page builder' },
  { to: '/report-templates', label: 'Report Templates', icon: FileText, desc: 'Header/Print layouts' },
  { to: '/health', label: 'Health', icon: Heart, desc: 'System status & APIs' },
  { to: '/forms', label: 'Dynamic Forms', icon: ClipboardList, desc: 'Global form builder' },
  { to: '/interactions', label: 'Interactions', icon: MessageSquare, desc: 'Messages & requests' },
];

export default function DrawerLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const logout = useAuthStore(s => s.logout);

  const handleLogout = () => { logout(); navigate('/login'); };

  const sidebar = (
    <aside className={`${collapsed ? 'w-16' : 'w-60'} bg-deep border-r border-glass-border flex flex-col transition-all duration-300 flex-shrink-0 h-full`}>
      <div className="h-16 flex items-center justify-between px-4 border-b border-glass-border">
        {!collapsed && <span className="text-lg font-bold brand-gradient-text">MHS Super Admin</span>}
        <button onClick={() => setCollapsed(!collapsed)} className="text-gray-400 hover:text-white p-1 hidden md:block">
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon;
          const active = location.pathname === item.to || location.pathname.startsWith(item.to + '/');
          return (
            <button key={item.to} onClick={() => { navigate(item.to); setMobileOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-sm transition-colors ${
                active ? 'nav-active' : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}>
              <Icon size={18} />
              {!collapsed && (
                <div className="text-left">
                  <div>{item.label}</div>
                  <div className="text-xs text-gray-500">{item.desc}</div>
                </div>
              )}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-glass-border">
        <button onClick={handleLogout} className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm py-2">
          <LogOut size={16} />{!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );

  return (
    <div className="h-screen bg-void flex">
      {/* Desktop sidebar */}
      <div className="hidden md:flex h-full">{sidebar}</div>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative h-full w-60">{sidebar}</div>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 bg-deep/90 backdrop-blur-md border-b border-glass-border flex items-center justify-between px-4 flex-shrink-0">
          <button onClick={() => setMobileOpen(true)} className="text-gray-400 hover:text-white md:hidden">
            <Menu size={20} />
          </button>
          <span className="text-sm text-gray-400 hidden md:block">Super Admin Console</span>
          <div className="w-8 md:hidden" />
        </header>
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}