import { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Search, UserPlus, Users } from 'lucide-react';
import {
  createUserRequest,
  getUsersRequest,
  updateUserRoleRequest,
  updateUserStatusRequest,
} from '../../api/userApi';
import { useAuth } from '../../context/AuthContext';
import AlertMessage from '../../components/common/AlertMessage';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { ROLE_BADGE_VARIANTS, ROLE_LABELS, ROLES } from '../../utils/roles';

export default function UsersManagementPage() {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 10, total: 0, totalPages: 1 });
  const [filters, setFilters] = useState({ search: '', role: '', status: '' });
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Create user modal state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    role: ROLES.EMPLOYEE,
  });
  const [creating, setCreating] = useState(false);

  // Confirmation dialog state
  const [confirmState, setConfirmState] = useState({
    open: false,
    type: null,
    targetUser: null,
    nextValue: null,
  });
  const [actionLoading, setActionLoading] = useState(false);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getUsersRequest({
        page,
        limit: 10,
        search: filters.search,
        role: filters.role,
        status: filters.status,
      });
      setUsers(result?.data?.users || []);
      setPagination(result?.data?.pagination || { page: 1, limit: 10, total: 0, totalPages: 1 });
    } catch (err) {
      setError(err.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [page, filters]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setCreating(true);
    try {
      const result = await createUserRequest({
        name: createForm.name.trim(),
        email: createForm.email.trim(),
        password: createForm.password,
        role: createForm.role,
      });
      setSuccess(result.message || 'User account created successfully.');
      setCreateForm({ name: '', email: '', password: '', role: ROLES.EMPLOYEE });
      setShowCreateForm(false);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Failed to create user.');
    } finally {
      setCreating(false);
    }
  };

  const openStatusConfirm = (targetUser) => {
    const nextStatus = !targetUser.isActive;
    setConfirmState({
      open: true,
      type: 'status',
      targetUser,
      nextValue: nextStatus,
    });
  };

  const openRoleConfirm = (targetUser, nextRole) => {
    if (nextRole === targetUser.role) return;
    setConfirmState({
      open: true,
      type: 'role',
      targetUser,
      nextValue: nextRole,
    });
  };

  const handleConfirmAction = async () => {
    if (!confirmState.targetUser) return;
    setActionLoading(true);
    setError('');
    setSuccess('');

    try {
      let result;
      if (confirmState.type === 'status') {
        result = await updateUserStatusRequest(confirmState.targetUser.id, confirmState.nextValue);
      } else if (confirmState.type === 'role') {
        result = await updateUserRoleRequest(confirmState.targetUser.id, confirmState.nextValue);
      }
      setSuccess(result?.message || 'User updated successfully.');
      setConfirmState({ open: false, type: null, targetUser: null, nextValue: null });
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Failed to update user.');
      setConfirmState({ open: false, type: null, targetUser: null, nextValue: null });
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">User Management</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create user accounts, assign HR/Employee roles, and deactivate access safely.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowCreateForm((prev) => !prev)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          {showCreateForm ? 'Close Form' : 'Create User'}
        </button>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      {showCreateForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
            <UserPlus className="h-5 w-5 text-indigo-600" />
            <h2>Provision New User Account</h2>
          </div>

          <form onSubmit={handleCreateUser} className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="create-name" className="block text-sm font-medium text-slate-700">
                Full Name
              </label>
              <input
                id="create-name"
                type="text"
                required
                value={createForm.name}
                onChange={(e) => setCreateForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Priya Sharma"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="create-email" className="block text-sm font-medium text-slate-700">
                Work Email
              </label>
              <input
                id="create-email"
                type="email"
                required
                value={createForm.email}
                onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="priya.sharma@company.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="create-password" className="block text-sm font-medium text-slate-700">
                Temporary Password
              </label>
              <input
                id="create-password"
                type="password"
                required
                value={createForm.password}
                onChange={(e) => setCreateForm((p) => ({ ...p, password: e.target.value }))}
                placeholder="Min 8 chars, upper, lower, digit"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="create-role" className="block text-sm font-medium text-slate-700">
                Assigned Role
              </label>
              <select
                id="create-role"
                value={createForm.role}
                onChange={(e) => setCreateForm((p) => ({ ...p, role: e.target.value }))}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value={ROLES.EMPLOYEE}>Employee</option>
                <option value={ROLES.HR}>HR</option>
                <option value={ROLES.ADMIN}>Admin</option>
              </select>
            </div>

            <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateForm(false)}
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 disabled:opacity-60"
              >
                {creating ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Filters */}
      <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="grid gap-3 border-b border-slate-200 p-4 sm:grid-cols-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              aria-label="Search users"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search by name or email..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={filters.role}
            onChange={(e) => handleFilterChange('role', e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Roles</option>
            <option value={ROLES.ADMIN}>Admin</option>
            <option value={ROLES.HR}>HR</option>
            <option value={ROLES.EMPLOYEE}>Employee</option>
          </select>

          <select
            aria-label="Filter by status"
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading user accounts..." />
        ) : users.length === 0 ? (
          <div className="py-12 text-center">
            <Users className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-2 text-sm font-medium text-slate-700">No matching users found</p>
            <p className="mt-1 text-xs text-slate-500">
              Try adjusting your search or role/status filters.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Last Login</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {users.map((item) => {
                  const isSelf = item.id === currentUser?.id;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <p className="font-medium text-slate-900">
                          {item.name}{' '}
                          {isSelf && (
                            <span className="ml-1 text-xs font-normal text-indigo-600">(You)</span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">{item.email}</p>
                      </td>

                      <td className="px-4 py-3">
                        <select
                          aria-label={`Change role for ${item.name}`}
                          value={item.role}
                          disabled={isSelf}
                          onChange={(e) => openRoleConfirm(item, e.target.value)}
                          className="rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          <option value={ROLES.ADMIN}>{ROLE_LABELS.admin}</option>
                          <option value={ROLES.HR}>{ROLE_LABELS.hr}</option>
                          <option value={ROLES.EMPLOYEE}>{ROLE_LABELS.employee}</option>
                        </select>
                        <span className="ml-2 hidden sm:inline">
                          <StatusBadge
                            variant={ROLE_BADGE_VARIANTS[item.role] || 'neutral'}
                            label={ROLE_LABELS[item.role] || item.role}
                          />
                        </span>
                      </td>

                      <td className="px-4 py-3">
                        <StatusBadge
                          variant={item.isActive ? 'success' : 'error'}
                          label={item.isActive ? 'Active' : 'Inactive'}
                        />
                      </td>

                      <td className="px-4 py-3 text-xs text-slate-500">
                        {item.lastLoginAt
                          ? new Date(item.lastLoginAt).toLocaleString()
                          : 'Never'}
                      </td>

                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={isSelf}
                          onClick={() => openStatusConfirm(item)}
                          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
                            item.isActive
                              ? 'border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                              : 'border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }`}
                        >
                          {item.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
          <span>
            Showing page <strong>{pagination.page}</strong> of{' '}
            <strong>{pagination.totalPages}</strong> ({pagination.total} total users)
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
        open={confirmState.open}
        title={
          confirmState.type === 'status'
            ? `${confirmState.nextValue ? 'Activate' : 'Deactivate'} User Account`
            : 'Change User Role'
        }
        description={
          confirmState.type === 'status'
            ? `Are you sure you want to ${
                confirmState.nextValue ? 'activate' : 'deactivate'
              } ${confirmState.targetUser?.name} (${confirmState.targetUser?.email})?`
            : `Change ${confirmState.targetUser?.name}'s role to ${
                ROLE_LABELS[confirmState.nextValue] || confirmState.nextValue
              }? They will need to log in again.`
        }
        confirmLabel={confirmState.type === 'status' && !confirmState.nextValue ? 'Deactivate' : 'Confirm'}
        confirmVariant={confirmState.type === 'status' && !confirmState.nextValue ? 'danger' : 'primary'}
        loading={actionLoading}
        onConfirm={handleConfirmAction}
        onCancel={() =>
          setConfirmState({ open: false, type: null, targetUser: null, nextValue: null })
        }
      />
    </div>
  );
}
