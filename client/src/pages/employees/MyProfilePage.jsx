import { useEffect, useState } from 'react';
import { UserCircle2 } from 'lucide-react';
import { getMyEmployeeProfileRequest } from '../../api/employeeApi';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import EmployeeProfileCard from '../../components/employees/EmployeeProfileCard';
import { ROLE_BADGE_VARIANTS, ROLE_LABELS } from '../../utils/roles';

export default function MyProfilePage() {
  const [profileData, setProfileData] = useState({ user: null, employee: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getMyEmployeeProfileRequest();
        if (!cancelled) {
          setProfileData({
            user: result?.data?.user || null,
            employee: result?.data?.employee || null,
          });
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load your profile.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">My Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Your permitted personal and employment record.
        </p>
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />

      {loading ? (
        <LoadingSpinner label="Loading your profile..." />
      ) : profileData.employee ? (
        <EmployeeProfileCard employee={profileData.employee} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
              <UserCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                {profileData.user?.name || 'User Account'}
              </h2>
              <p className="text-xs text-slate-500">{profileData.user?.email}</p>
            </div>
            {profileData.user?.role && (
              <div className="ml-auto">
                <StatusBadge
                  variant={ROLE_BADGE_VARIANTS[profileData.user.role] || 'neutral'}
                  label={ROLE_LABELS[profileData.user.role] || profileData.user.role}
                />
              </div>
            )}
          </div>

          <AlertMessage
            type="info"
            message="Your login account is active, but an Administrator has not assigned your Employee HR profile (Employee ID, Department, Designation) yet."
          />
        </div>
      )}
    </div>
  );
}
