import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import {
  Users, UserCheck, UserX, Building2, CalendarDays, Clock,
  ClipboardList, IdCard, CalendarPlus, FileText,
  LogIn, LogOut,
} from 'lucide-react';
import { getDashboardRequest } from '../api/dashboardApi';
import { checkInRequest, checkOutRequest } from '../api/attendanceApi';
import { useAuth } from '../context/AuthContext';
import AlertMessage from '../components/common/AlertMessage';
import LoadingSpinner from '../components/common/LoadingSpinner';
import StatusBadge from '../components/common/StatusBadge';
import { ROLES, ROLE_LABELS, ROLE_BADGE_VARIANTS } from '../utils/roles';
import { ATTENDANCE_STATUS_LABELS, ATTENDANCE_STATUS_BADGE_VARIANTS, formatTime, formatDateDisplay } from '../utils/attendance';
import { LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS, LEAVE_STATUS_BADGE_VARIANTS } from '../utils/leaves';

const PIE_COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#f43f5e', '#3b82f6'];

function StatCard({ icon: Icon, label, value, color = 'text-indigo-600', linkTo }) {
  const content = (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md transition">
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
        <Icon className={`h-4 w-4 ${color}`} />
        {label}
      </div>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value ?? '—'}</p>
    </div>
  );
  return linkTo ? <Link to={linkTo}>{content}</Link> : content;
}

// ─── Admin Dashboard ─────────────────────────────────────────────
function AdminDashboard({ stats }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Employees" value={stats.totalEmployees} linkTo="/admin/employees" />
        <StatCard icon={UserCheck} label="Active" value={stats.activeEmployees} color="text-emerald-600" />
        <StatCard icon={UserX} label="Inactive" value={stats.inactiveEmployees} color="text-rose-600" />
        <StatCard icon={Building2} label="Departments" value={stats.departments} color="text-violet-600" />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={CalendarDays} label="Today's Attendance" value={stats.todayAttendance} color="text-emerald-600" linkTo="/admin/attendance" />
        <StatCard icon={Clock} label="Not Checked In" value={stats.notCheckedIn} color="text-amber-600" />
        <StatCard icon={ClipboardList} label="Pending Leaves" value={stats.pendingLeaves} color="text-rose-600" linkTo="/admin/leaves" />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Department Distribution Pie */}
        {stats.departmentDistribution?.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Employees by Department</h2>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={stats.departmentDistribution}
                  dataKey="count"
                  nameKey="department"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({ department, count }) => `${department} (${count})`}
                >
                  {stats.departmentDistribution.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Attendance Trend Bar Chart */}
        {stats.attendanceTrend?.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-semibold text-slate-900 mb-4">Attendance (Last 7 Days)</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={stats.attendanceTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} name="Check-ins" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Today's Attendance Breakdown */}
      {stats.attendanceBreakdown && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Today&apos;s Attendance Breakdown</h2>
          <div className="grid gap-4 sm:grid-cols-4">
            {Object.entries(stats.attendanceBreakdown).map(([status, count]) => (
              <div key={status} className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center">
                <StatusBadge variant={ATTENDANCE_STATUS_BADGE_VARIANTS[status]} label={ATTENDANCE_STATUS_LABELS[status]} />
                <p className="mt-2 text-xl font-bold text-slate-900">{count}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Leave Requests */}
      {stats.recentLeaves?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Recent Leave Requests</h2>
            <Link to="/admin/leaves" className="text-sm text-indigo-600 hover:text-indigo-700">View all →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Employee</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Dates</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentLeaves.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-900">{l.userName || '—'}</td>
                    <td className="px-6 py-3">{LEAVE_TYPE_LABELS[l.leaveType] || l.leaveType}</td>
                    <td className="px-6 py-3 text-xs">{formatDateDisplay(l.startDate)} – {formatDateDisplay(l.endDate)}</td>
                    <td className="px-6 py-3">
                      <StatusBadge variant={LEAVE_STATUS_BADGE_VARIANTS[l.status]} label={LEAVE_STATUS_LABELS[l.status]} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 mb-4">Quick Actions</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/admin/employees" className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
            <IdCard className="h-4 w-4" /> Manage Employees
          </Link>
          <Link to="/admin/attendance" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <CalendarDays className="h-4 w-4" /> View Attendance
          </Link>
          <Link to="/admin/leaves" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <ClipboardList className="h-4 w-4" /> Review Leaves
          </Link>
          <Link to="/admin/reports" className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
            <FileText className="h-4 w-4" /> Reports
          </Link>
        </div>
      </div>
    </div>
  );
}

// ─── HR Dashboard ────────────────────────────────────────────────
function HRDashboard({ stats }) {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Users} label="Total Employees" value={stats.totalEmployees} />
        <StatCard icon={UserCheck} label="Active" value={stats.activeEmployees} color="text-emerald-600" />
        <StatCard icon={CalendarDays} label="Today's Attendance" value={stats.todayAttendance} color="text-blue-600" />
        <StatCard icon={ClipboardList} label="Pending Leaves" value={stats.pendingLeaves} color="text-amber-600" linkTo="/admin/leaves" />
      </div>

      {stats.departmentDistribution?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-semibold text-slate-900 mb-4">Department-wise Employees</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={stats.departmentDistribution}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="department" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="count" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Employees" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {stats.recentLeaves?.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-900">Pending Leave Approvals</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Employee</th>
                  <th className="px-6 py-3">Type</th>
                  <th className="px-6 py-3">Dates</th>
                  <th className="px-6 py-3">Days</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {stats.recentLeaves.map((l) => (
                  <tr key={l.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-900">{l.userName || '—'}</td>
                    <td className="px-6 py-3">{LEAVE_TYPE_LABELS[l.leaveType] || l.leaveType}</td>
                    <td className="px-6 py-3 text-xs">{formatDateDisplay(l.startDate)} – {formatDateDisplay(l.endDate)}</td>
                    <td className="px-6 py-3">{l.totalDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Employee Dashboard ──────────────────────────────────────────
function EmployeeDashboard({ stats, onCheckIn, onCheckOut, actionLoading }) {
  if (!stats.hasProfile) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <UserCheck className="mx-auto h-12 w-12 text-slate-300" />
        <h2 className="mt-4 text-lg font-semibold text-slate-900">No Employee Profile</h2>
        <p className="mt-2 text-sm text-slate-500">Your employee profile has not been created yet. Please contact your administrator.</p>
      </div>
    );
  }

  const hasCheckedIn = !!stats.todayAttendance?.checkIn;
  const hasCheckedOut = !!stats.todayAttendance?.checkOut;

  return (
    <div className="space-y-6">
      {/* Profile Summary */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">{stats.profile?.fullName}</h2>
            <p className="text-sm text-slate-500">{stats.profile?.designation} • {stats.profile?.department}</p>
            <p className="text-xs text-slate-400 mt-1">ID: {stats.profile?.employeeId}</p>
          </div>
          <StatusBadge
            variant={ROLE_BADGE_VARIANTS[stats.profile?.role] || 'neutral'}
            label={ROLE_LABELS[stats.profile?.role] || stats.profile?.role}
          />
        </div>
      </div>

      {/* Check-in/Check-out + Today Status */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-base font-semibold text-slate-900 mb-4">
            <Clock className="inline h-5 w-5 mr-2 text-indigo-600" />
            Today&apos;s Attendance
          </h3>
          {stats.todayAttendance ? (
            <div className="space-y-3">
              <div className="flex items-center gap-4">
                <StatusBadge
                  variant={ATTENDANCE_STATUS_BADGE_VARIANTS[stats.todayAttendance.status]}
                  label={ATTENDANCE_STATUS_LABELS[stats.todayAttendance.status]}
                />
              </div>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div><span className="text-slate-500">Check In:</span> <strong>{formatTime(stats.todayAttendance.checkIn)}</strong></div>
                <div><span className="text-slate-500">Check Out:</span> <strong>{formatTime(stats.todayAttendance.checkOut)}</strong></div>
                <div><span className="text-slate-500">Hours:</span> <strong>{stats.todayAttendance.workingHours ? `${stats.todayAttendance.workingHours}h` : '—'}</strong></div>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500">Not checked in yet today.</p>
          )}
          <div className="mt-4 flex gap-3">
            {!hasCheckedIn && (
              <button onClick={onCheckIn} disabled={actionLoading} className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60">
                <LogIn className="h-4 w-4" /> {actionLoading ? 'Processing...' : 'Check In'}
              </button>
            )}
            {hasCheckedIn && !hasCheckedOut && (
              <button onClick={onCheckOut} disabled={actionLoading} className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60">
                <LogOut className="h-4 w-4" /> {actionLoading ? 'Processing...' : 'Check Out'}
              </button>
            )}
            {hasCheckedIn && hasCheckedOut && (
              <p className="text-sm text-emerald-600 font-medium">✓ Today&apos;s attendance complete</p>
            )}
          </div>
        </div>

        {/* Leave Balance */}
        {stats.leaveBalance && (
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-semibold text-slate-900 mb-4">Leave Balance</h3>
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: 'Casual', value: stats.leaveBalance.casual, color: 'text-blue-600' },
                { label: 'Sick', value: stats.leaveBalance.sick, color: 'text-rose-600' },
                { label: 'Earned', value: stats.leaveBalance.earned, color: 'text-emerald-600' },
                { label: 'Unpaid', value: stats.leaveBalance.unpaid, color: 'text-amber-600' },
              ].map((item) => (
                <div key={item.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">{item.label}</p>
                  <p className={`text-xl font-bold ${item.color}`}>{item.value} <span className="text-xs font-normal text-slate-400">days</span></p>
                </div>
              ))}
            </div>
            <Link
              to="/apply-leave"
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
            >
              <CalendarPlus className="h-4 w-4" /> Apply Leave
            </Link>
          </div>
        )}
      </div>

      {/* Recent Attendance & Leave History */}
      <div className="grid gap-6 lg:grid-cols-2">
        {stats.recentAttendance?.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900">Recent Attendance</h3>
              <Link to="/my-attendance" className="text-sm text-indigo-600 hover:text-indigo-700">View all →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Date</th>
                    <th className="px-4 py-2">In</th>
                    <th className="px-4 py-2">Out</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentAttendance.map((r) => (
                    <tr key={r.id}>
                      <td className="px-4 py-2">{formatDateDisplay(r.date)}</td>
                      <td className="px-4 py-2">{formatTime(r.checkIn)}</td>
                      <td className="px-4 py-2">{formatTime(r.checkOut)}</td>
                      <td className="px-4 py-2">
                        <StatusBadge variant={ATTENDANCE_STATUS_BADGE_VARIANTS[r.status]} label={ATTENDANCE_STATUS_LABELS[r.status]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {stats.recentLeaves?.length > 0 && (
          <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-200 px-6 py-4 flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-900">Recent Leave Requests</h3>
              <Link to="/my-leaves" className="text-sm text-indigo-600 hover:text-indigo-700">View all →</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
                  <tr>
                    <th className="px-4 py-2">Type</th>
                    <th className="px-4 py-2">Dates</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {stats.recentLeaves.map((l) => (
                    <tr key={l.id}>
                      <td className="px-4 py-2">{LEAVE_TYPE_LABELS[l.leaveType] || l.leaveType}</td>
                      <td className="px-4 py-2 text-xs">{formatDateDisplay(l.startDate)} – {formatDateDisplay(l.endDate)}</td>
                      <td className="px-4 py-2">
                        <StatusBadge variant={LEAVE_STATUS_BADGE_VARIANTS[l.status]} label={LEAVE_STATUS_LABELS[l.status]} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Dashboard Page ─────────────────────────────────────────
export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [actionLoading, setActionLoading] = useState(false);

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const result = await getDashboardRequest();
      setStats(result?.data?.stats || null);
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load dashboard' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      await checkInRequest();
      setAlert({ type: 'success', message: 'Check-in recorded!' });
      fetchDashboard();
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Check-in failed' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      await checkOutRequest();
      setAlert({ type: 'success', message: 'Check-out recorded!' });
      fetchDashboard();
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Check-out failed' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">
          Welcome back, {user?.name}
        </h1>
        <StatusBadge
          variant={ROLE_BADGE_VARIANTS[user?.role] || 'neutral'}
          label={`Role: ${ROLE_LABELS[user?.role] || user?.role}`}
        />
      </div>

      {alert.message && (
        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {!stats ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm text-slate-500">Unable to load dashboard data.</p>
        </div>
      ) : user?.role === ROLES.ADMIN ? (
        <AdminDashboard stats={stats} />
      ) : user?.role === ROLES.HR ? (
        <HRDashboard stats={stats} />
      ) : (
        <EmployeeDashboard
          stats={stats}
          onCheckIn={handleCheckIn}
          onCheckOut={handleCheckOut}
          actionLoading={actionLoading}
        />
      )}
    </div>
  );
}
