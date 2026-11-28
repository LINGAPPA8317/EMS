import {
  Briefcase,
  Building2,
  Calendar,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import {
  EMPLOYMENT_STATUS_BADGE_VARIANTS,
  EMPLOYMENT_STATUS_LABELS,
  formatDisplayDate,
} from '../../utils/employees';
import { ROLE_BADGE_VARIANTS, ROLE_LABELS } from '../../utils/roles';

export default function EmployeeProfileCard({ employee }) {
  if (!employee) return null;

  const addressParts = [
    employee.address?.street,
    employee.address?.city,
    employee.address?.state,
    employee.address?.postalCode,
    employee.address?.country,
  ].filter(Boolean);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="border-b border-slate-200 bg-slate-50/70 px-6 py-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wide text-indigo-600">
              {employee.employeeId}
            </span>
            <h2 className="mt-1 text-xl font-bold text-slate-900">
              {employee.fullName || '—'}
            </h2>
            <p className="text-sm text-slate-600">
              {employee.designation} &bull; {employee.department}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              variant={EMPLOYMENT_STATUS_BADGE_VARIANTS[employee.employmentStatus] || 'neutral'}
              label={
                EMPLOYMENT_STATUS_LABELS[employee.employmentStatus] || employee.employmentStatus
              }
            />
            {employee.role && (
              <StatusBadge
                variant={ROLE_BADGE_VARIANTS[employee.role] || 'neutral'}
                label={`Role: ${ROLE_LABELS[employee.role] || employee.role}`}
              />
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 p-6 sm:grid-cols-2">
        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Contact &amp; Account
          </h3>

          <div className="flex items-start gap-3 text-sm">
            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Email Address</p>
              <p className="font-medium text-slate-900">{employee.email || '—'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Phone Number</p>
              <p className="font-medium text-slate-900">{employee.phone || '—'}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Login Account Status</p>
              <p className="font-medium text-slate-900">
                {employee.isAccountActive ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Address</p>
              <p className="font-medium text-slate-900">
                {addressParts.length > 0 ? addressParts.join(', ') : 'Not provided'}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Employment Details
          </h3>

          <div className="flex items-start gap-3 text-sm">
            <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Employee ID</p>
              <p className="font-mono font-medium text-slate-900">{employee.employeeId}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Department</p>
              <p className="font-medium text-slate-900">{employee.department}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Designation</p>
              <p className="font-medium text-slate-900">{employee.designation}</p>
            </div>
          </div>

          <div className="flex items-start gap-3 text-sm">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <p className="text-xs text-slate-500">Joining Date</p>
              <p className="font-medium text-slate-900">
                {formatDisplayDate(employee.joiningDate)}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
