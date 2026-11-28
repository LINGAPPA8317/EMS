import { useEffect, useState } from 'react';
import { getUsersRequest } from '../../api/userApi';
import AlertMessage from '../common/AlertMessage';
import {
  DEPARTMENTS,
  EMPLOYMENT_STATUS_LABELS,
  EMPLOYMENT_STATUSES,
  formatDateInput,
} from '../../utils/employees';

const INITIAL_ADDRESS = {
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
};

export default function EmployeeForm({
  mode = 'create',
  initialData = null,
  onSubmit,
  onCancel,
  submitting = false,
  serverError = '',
  onClearError,
}) {
  const isEditMode = mode === 'edit';

  const [accountMode, setAccountMode] = useState('new'); // 'new' | 'existing'
  const [availableUsers, setAvailableUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  const [formData, setFormData] = useState({
    userId: '',
    fullName: '',
    email: '',
    password: '',
    employeeId: '',
    phone: '',
    department: DEPARTMENTS[0],
    designation: '',
    joiningDate: '',
    employmentStatus: 'active',
    address: { ...INITIAL_ADDRESS },
  });

  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        userId: initialData.userId || '',
        fullName: initialData.fullName || '',
        email: initialData.email || '',
        password: '',
        employeeId: initialData.employeeId || '',
        phone: initialData.phone || '',
        department: initialData.department || DEPARTMENTS[0],
        designation: initialData.designation || '',
        joiningDate: formatDateInput(initialData.joiningDate),
        employmentStatus: initialData.employmentStatus || 'active',
        address: {
          street: initialData.address?.street || '',
          city: initialData.address?.city || '',
          state: initialData.address?.state || '',
          postalCode: initialData.address?.postalCode || '',
          country: initialData.address?.country || '',
        },
      });
    }
  }, [initialData]);

  useEffect(() => {
    if (isEditMode || accountMode !== 'existing') return;
    let cancelled = false;

    const loadUsers = async () => {
      setLoadingUsers(true);
      try {
        const result = await getUsersRequest({ limit: 50, status: 'active' });
        if (!cancelled) {
          setAvailableUsers(result?.data?.users || []);
        }
      } catch {
        if (!cancelled) setAvailableUsers([]);
      } finally {
        if (!cancelled) setLoadingUsers(false);
      }
    };

    loadUsers();
    return () => {
      cancelled = true;
    };
  }, [isEditMode, accountMode]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      address: { ...prev.address, [name]: value },
    }));
  };

  const validateForm = () => {
    if (!isEditMode && accountMode === 'existing') {
      if (!formData.userId) {
        return 'Please select an existing user account to link.';
      }
    } else {
      if (formData.fullName.trim().length < 2) {
        return 'Full name must be at least 2 characters.';
      }
      if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
        return 'Please enter a valid email address.';
      }
      if (!isEditMode) {
        const pwd = formData.password;
        if (pwd.length < 8 || !/[A-Z]/.test(pwd) || !/[a-z]/.test(pwd) || !/[0-9]/.test(pwd)) {
          return 'Password must be at least 8 characters and include uppercase, lowercase, and a number.';
        }
      }
    }

    if (!/^[A-Za-z0-9_-]{2,30}$/.test(formData.employeeId.trim())) {
      return 'Employee ID must be 2–30 characters (letters, numbers, hyphens, or underscores).';
    }
    if (!/^[0-9+\-\s()]{7,20}$/.test(formData.phone.trim())) {
      return 'Please enter a valid phone number (7–20 characters).';
    }
    if (formData.department.trim().length < 2) {
      return 'Department is required.';
    }
    if (formData.designation.trim().length < 2) {
      return 'Designation must be at least 2 characters.';
    }
    if (!formData.joiningDate) {
      return 'Joining date is required.';
    }

    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError('');
    if (onClearError) onClearError();

    const errorMessage = validateForm();
    if (errorMessage) {
      setValidationError(errorMessage);
      return;
    }

    const basePayload = {
      employeeId: formData.employeeId.trim().toUpperCase(),
      phone: formData.phone.trim(),
      department: formData.department.trim(),
      designation: formData.designation.trim(),
      joiningDate: formData.joiningDate,
      employmentStatus: formData.employmentStatus,
      address: {
        street: formData.address.street.trim(),
        city: formData.address.city.trim(),
        state: formData.address.state.trim(),
        postalCode: formData.address.postalCode.trim(),
        country: formData.address.country.trim(),
      },
    };

    if (isEditMode) {
      await onSubmit({
        ...basePayload,
        fullName: formData.fullName.trim(),
        email: formData.email.trim().toLowerCase(),
      });
      return;
    }

    if (accountMode === 'existing') {
      await onSubmit({
        ...basePayload,
        userId: formData.userId,
      });
      return;
    }

    await onSubmit({
      ...basePayload,
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      password: formData.password,
    });
  };

  const activeError = validationError || serverError;

  return (
    <form onSubmit={handleSubmit} className="space-y-6" noValidate>
      <AlertMessage
        type="error"
        message={activeError}
        onClose={() => {
          setValidationError('');
          if (onClearError) onClearError();
        }}
      />

      {!isEditMode && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
          <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600">
            Linked Login Account
          </span>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="accountMode"
                value="new"
                checked={accountMode === 'new'}
                onChange={() => setAccountMode('new')}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              <span>Create new Employee login account</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="accountMode"
                value="existing"
                checked={accountMode === 'existing'}
                onChange={() => setAccountMode('existing')}
                className="text-indigo-600 focus:ring-indigo-500"
              />
              <span>Link an existing User account</span>
            </label>
          </div>
        </div>
      )}

      {/* Identity & Login Section */}
      <div className="grid gap-4 sm:grid-cols-2">
        {!isEditMode && accountMode === 'existing' ? (
          <div className="sm:col-span-2">
            <label htmlFor="userId" className="block text-sm font-medium text-slate-700">
              Select Existing User
            </label>
            <select
              id="userId"
              name="userId"
              value={formData.userId}
              onChange={handleFieldChange}
              disabled={loadingUsers}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value="">
                {loadingUsers ? 'Loading users...' : '-- Choose a user account --'}
              </option>
              {availableUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email}) — {u.role}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                value={formData.fullName}
                onChange={handleFieldChange}
                placeholder="e.g. Aarav Mehta"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleFieldChange}
                placeholder="aarav.mehta@company.com"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </div>

            {!isEditMode && (
              <div className="sm:col-span-2">
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  Initial Login Password <span className="text-rose-500">*</span>
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  required
                  value={formData.password}
                  onChange={handleFieldChange}
                  placeholder="Min 8 chars, uppercase, lowercase, and a number"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
              </div>
            )}
          </>
        )}

        <div>
          <label htmlFor="employeeId" className="block text-sm font-medium text-slate-700">
            Employee ID <span className="text-rose-500">*</span>
          </label>
          <input
            id="employeeId"
            name="employeeId"
            type="text"
            required
            value={formData.employeeId}
            onChange={handleFieldChange}
            placeholder="e.g. EMP-001"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-slate-700">
            Phone Number <span className="text-rose-500">*</span>
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            value={formData.phone}
            onChange={handleFieldChange}
            placeholder="e.g. +91 98765 43210"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="department" className="block text-sm font-medium text-slate-700">
            Department <span className="text-rose-500">*</span>
          </label>
          <select
            id="department"
            name="department"
            value={formData.department}
            onChange={handleFieldChange}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {DEPARTMENTS.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="designation" className="block text-sm font-medium text-slate-700">
            Designation <span className="text-rose-500">*</span>
          </label>
          <input
            id="designation"
            name="designation"
            type="text"
            required
            value={formData.designation}
            onChange={handleFieldChange}
            placeholder="e.g. Software Engineer"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="joiningDate" className="block text-sm font-medium text-slate-700">
            Joining Date <span className="text-rose-500">*</span>
          </label>
          <input
            id="joiningDate"
            name="joiningDate"
            type="date"
            required
            value={formData.joiningDate}
            onChange={handleFieldChange}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div>
          <label htmlFor="employmentStatus" className="block text-sm font-medium text-slate-700">
            Employment Status
          </label>
          <select
            id="employmentStatus"
            name="employmentStatus"
            value={formData.employmentStatus}
            onChange={handleFieldChange}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          >
            {EMPLOYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {EMPLOYMENT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Address Section */}
      <div className="border-t border-slate-200 pt-5">
        <h3 className="text-sm font-semibold text-slate-900">Address Details</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="street" className="block text-sm font-medium text-slate-700">
              Street Address
            </label>
            <input
              id="street"
              name="street"
              type="text"
              value={formData.address.street}
              onChange={handleAddressChange}
              placeholder="House no., street, locality"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="city" className="block text-sm font-medium text-slate-700">
              City
            </label>
            <input
              id="city"
              name="city"
              type="text"
              value={formData.address.city}
              onChange={handleAddressChange}
              placeholder="e.g. Bengaluru"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="state" className="block text-sm font-medium text-slate-700">
              State / Province
            </label>
            <input
              id="state"
              name="state"
              type="text"
              value={formData.address.state}
              onChange={handleAddressChange}
              placeholder="e.g. Karnataka"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="postalCode" className="block text-sm font-medium text-slate-700">
              Postal Code
            </label>
            <input
              id="postalCode"
              name="postalCode"
              type="text"
              value={formData.address.postalCode}
              onChange={handleAddressChange}
              placeholder="e.g. 560001"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div>
            <label htmlFor="country" className="block text-sm font-medium text-slate-700">
              Country
            </label>
            <input
              id="country"
              name="country"
              type="text"
              value={formData.address.country}
              onChange={handleAddressChange}
              placeholder="e.g. India"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting
            ? isEditMode
              ? 'Saving Changes...'
              : 'Creating Employee...'
            : isEditMode
            ? 'Save Changes'
            : 'Create Employee'}
        </button>
      </div>
    </form>
  );
}
