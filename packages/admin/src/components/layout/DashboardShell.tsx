import { ReactNode, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Calendar, Stethoscope, Pill, FlaskConical,
  Scan, BedDouble, Receipt, Package, Users2, BarChart3, Settings,
  ChevronLeft, ChevronRight, LogOut, Bell, Menu,
  Baby, Activity, CreditCard, Building, DollarSign, Truck,
  Syringe, Warehouse, Shield, ClipboardList, Building2, Clock, Users2 as UsersIcon,
} from 'lucide-react';
import { useAuthStore } from '../../store/auth';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/patients', label: 'Patients', icon: Users },
  { to: '/appointments', label: 'Appointments', icon: Calendar },
  { to: '/clinical', label: 'Clinical', icon: Stethoscope },
  { to: '/dynamic-forms', label: 'Dynamic Forms', icon: ClipboardList },
  { to: '/branches', label: 'Branches', icon: Building2 },
  { to: '/rbac', label: 'RBAC', icon: Shield },
  { to: '/attendance', label: 'Attendance', icon: Clock },
  { to: '/payroll', label: 'Payroll', icon: DollarSign },
  { to: '/pharmacy', label: 'Pharmacy', icon: Pill },
  { to: '/lab', label: 'Laboratory', icon: FlaskConical },
  { to: '/radiology', label: 'Radiology', icon: Scan },
  { to: '/admissions', label: 'Admissions', icon: BedDouble },
  { to: '/birth-reports', label: 'Birth Reports', icon: Baby },
  { to: '/operation-reports', label: 'Operations', icon: Activity },
  { to: '/consultation-payments', label: 'Payments', icon: CreditCard },
  { to: '/vaccination', label: 'Vaccination', icon: Syringe },
  { to: '/billing', label: 'Billing', icon: Receipt },
  { to: '/facilities', label: 'Facilities', icon: Building },
  { to: '/expenses', label: 'Expenses', icon: DollarSign },
  { to: '/inventory', label: 'Inventory', icon: Package },
  { to: '/ward-supply', label: 'Ward Supply', icon: Warehouse },
  { to: '/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/hr', label: 'HR', icon: UsersIcon },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

interface DashboardShellProps {
  children: ReactNode;
}

export default function DashboardShell({ children }: DashboardShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-void flex">
      {/* Sidebar */}
      <aside
        className={`${
          collapsed ? 'w-16' : 'w-56'
        } bg-deep border-r border-glass-border flex flex-col transition-all duration-300 flex-shrink-0`}
      >
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-glass-border">
          {!collapsed && <span className="text-lg font-bold text-white">MHS Admin</span>}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-gray-400 hover:text-white p-1"
          >
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </button>
        </div>

        {/* Nav Items */}
        <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = window.location.pathname === item.to;
            return (
              <button
                key={item.to}
                onClick={() => navigate(item.to)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-blue-600/20 text-blue-400 border-r-2 border-blue-500'
                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-glass-border">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 text-gray-400 hover:text-red-400 text-sm py-2 transition-colors"
          >
            <LogOut size={16} />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="h-16 bg-deep/80 backdrop-blur-xl border-b border-glass-border flex items-center justify-between px-6 flex-shrink-0">
          <div className="flex items-center gap-3">
            <button className="text-gray-400 hover:text-white lg:hidden">
              <Menu size={20} />
            </button>
            <span className="text-sm text-gray-400">Welcome back</span>
          </div>
          <div className="flex items-center gap-3">
            <button className="relative text-gray-400 hover:text-white p-2">
              <Bell size={18} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
