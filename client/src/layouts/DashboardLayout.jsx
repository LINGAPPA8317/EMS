import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Activity,
  Building2,
  CalendarDays,
  CalendarPlus,
  ClipboardList,
  FileText,
  IdCard,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Menu,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/common/StatusBadge';
import { ROLE_BADGE_VARIANTS, ROLE_LABELS, ROLES } from '../utils/roles';

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    {
      to: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
      roles: [ROLES.ADMIN, ROLES.HR, ROLES.EMPLOYEE],
    },
    {
      to: '/my-profile',
      label: 'My Profile',
      icon: UserCircle2,
      roles: [ROLES.ADMIN, ROLES.HR, ROLES.EMPLOYEE],
    },
    {
      to: '/my-attendance',
      label: 'My Attendance',
      icon: CalendarDays,
      roles: [ROLES.ADMIN, ROLES.HR, ROLES.EMPLOYEE],
    },
    {
      to: '/my-leaves',
      label: 'My Leaves',
      icon: CalendarPlus,
      roles: [ROLES.ADMIN, ROLES.HR, ROLES.EMPLOYEE],
    },
    {
      to: '/admin/employees',
      label: 'Employees',
      icon: IdCard,
      roles: [ROLES.ADMIN],
    },
    {
      to: '/admin/attendance',
      label: 'Attendance Records',
      icon: CalendarDays,
      roles: [ROLES.ADMIN, ROLES.HR],
    },
    {
      to: '/admin/leaves',
      label: 'Leave Requests',
      icon: ClipboardList,
      roles: [ROLES.ADMIN, ROLES.HR],
    },
    {
      to: '/admin/reports',
      label: 'Reports',
      icon: FileText,
      roles: [ROLES.ADMIN, ROLES.HR],
    },
    {
      to: '/admin/users',
      label: 'User Management',
      icon: Users,
      roles: [ROLES.ADMIN],
    },
    {
      to: '/change-password',
      label: 'Change Password',
      icon: KeyRound,
      roles: [ROLES.ADMIN, ROLES.HR, ROLES.EMPLOYEE],
    },
    {
      to: '/system-health',
      label: 'System Health',
      icon: Activity,
      roles: [ROLES.ADMIN, ROLES.HR, ROLES.EMPLOYEE],
    },
  ].filter((item) => item.roles.includes(user?.role));

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const renderNavLinks = () => (
    <nav className="space-y-1 px-3 py-4" aria-label="Sidebar Navigation">
      {navItems.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-slate-200 bg-white transition-transform duration-200 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <Link to="/dashboard" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-semibold leading-tight text-slate-900">EMS Portal</p>
              <p className="text-[11px] text-slate-500">Workforce Suite</p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex h-[calc(100vh-4rem)] flex-col justify-between overflow-y-auto">
          {renderNavLinks()}

          <div className="border-t border-slate-200 p-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <p className="truncate text-sm font-medium text-slate-900">{user?.name}</p>
              <p className="truncate text-xs text-slate-500">{user?.email}</p>
              <div className="mt-2">
                <StatusBadge
                  variant={ROLE_BADGE_VARIANTS[user?.role] || 'neutral'}
                  label={ROLE_LABELS[user?.role] || user?.role}
                />
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open sidebar"
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-medium text-slate-600 hidden sm:inline">
              Employee Management System
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:inline">
              Signed in as <strong className="text-slate-700">{user?.name}</strong>
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
