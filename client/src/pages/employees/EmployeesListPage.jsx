import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserSquare2,
} from 'lucide-react';
import { deleteEmployeeRequest, getEmployeesRequest } from '../../api/employeeApi';
import AlertMessage from '../../components/common/AlertMessage';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import {
  DEPARTMENTS,
  EMPLOYMENT_STATUS_BADGE_VARIANTS,
  EMPLOYMENT_STATUS_LABELS,
  EMPLOYMENT_STATUSES,
  formatDisplayDate,
} from '../../utils/employees';

export default function EmployeesListPage() {
  const location = useLocation();

  const [employees, setEmployees] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', department: '', employmentStatus: '' });
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');

  const [deleteDialog, setDeleteDialog] = useState({ open: false, employee: null });
  const [deleting, setDeleting] = useState(false);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getEmployeesRequest({
        page,
        limit: 10,
        search: filters.search,
        department: filters.department,
        employmentStatus: filters.employmentStatus,
      });
      setEmployees(result?.data?.employees || []);
      setPagination(result?.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadEmployees();
  }, [loadEmployees]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteDialog.employee) return;
    setDeleting(true);
    setError('');
    setSuccess('');

    try {
      const result = await deleteEmployeeRequest(deleteDialog.employee.id);
      setSuccess(result?.message || 'Employee deleted successfully.');
      setDeleteDialog({ open: false, employee: null });
      await loadEmployees();
    } catch (err) {
      setError(err.message || 'Failed to delete employee.');
      setDeleteDialog({ open: false, employee: null });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Employee Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create, search, inspect, update, and manage employee directory records.
          </p>
        </div>

        <Link
          to="/admin/employees/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Add Employee
        </Link>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search & Filters */}
        <div className="grid gap-3 border-b border-slate-200 p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              aria-label="Search employees"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search name, email, or Employee ID..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <select
            aria-label="Filter by department"
            value={filters.department}
            onChange={(e) => handleFilterChange('department', e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Departments</option>
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by employment status"
            value={filters.employmentStatus}
            onChange={(e) => handleFilterChange('employmentStatus', e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Employment Statuses</option>
            {EMPLOYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {EMPLOYMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading employee records..." />
        ) : employees.length === 0 ? (
          <div className="py-12 text-center">
            <UserSquare2 className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">No employee records found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search/filters or add a new employee.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Employee ID</th>
                  <th className="px-4 py-3">Name &amp; Email</th>
                  <th className="px-4 py-3">Department &amp; Designation</th>
                  <th className="px-4 py-3">Joining Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {employees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                      {emp.employeeId}
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">{emp.fullName || '—'}</p>
                      <p className="text-xs text-slate-500">{emp.email || '—'}</p>
                    </td>

                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800">{emp.department}</p>
                      <p className="text-xs text-slate-500">{emp.designation}</p>
                    </td>

                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatDisplayDate(emp.joiningDate)}
                    </td>

                    <td className="px-4 py-3">
                      <StatusBadge
                        variant={
                          EMPLOYMENT_STATUS_BADGE_VARIANTS[emp.employmentStatus] || 'neutral'
                        }
                        label={
                          EMPLOYMENT_STATUS_LABELS[emp.employmentStatus] || emp.employmentStatus
                        }
                      />
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          to={`/admin/employees/${emp.id}`}
                          aria-label={`View ${emp.fullName}`}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Link>
                        <Link
                          to={`/admin/employees/${emp.id}/edit`}
                          aria-label={`Edit ${emp.fullName}`}
                          className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700 hover:bg-indigo-100"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          aria-label={`Delete ${emp.fullName}`}
                          onClick={() => setDeleteDialog({ open: true, employee: emp })}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 hover:bg-rose-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          <span>
            Showing page <strong>{pagination.page}</strong> of{' '}
            <strong>{pagination.totalPages}</strong> ({pagination.total} total employees)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={pagination.page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 disabled:opacity-50"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              Prev
            </button>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 hover:bg-slate-50 disabled:opacity-50"
            >
              Next
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={deleteDialog.open}
        title="Delete Employee Record"
        description={`Are you sure you want to delete ${
          deleteDialog.employee?.fullName || 'this employee'
        } (${deleteDialog.employee?.employeeId || ''})? Their employee profile will be removed and any linked non-admin login access will be deactivated.`}
        confirmLabel="Delete Employee"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteDialog({ open: false, employee: null })}
      />
    </div>
  );
}
