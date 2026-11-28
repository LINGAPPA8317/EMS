import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react';
import { deleteEmployeeRequest, getEmployeeByIdRequest } from '../../api/employeeApi';
import AlertMessage from '../../components/common/AlertMessage';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmployeeProfileCard from '../../components/employees/EmployeeProfileCard';

export default function EmployeeDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(location.state?.successMessage || '');

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const loadEmployee = async () => {
      setLoading(true);
      setError('');
      try {
        const result = await getEmployeeByIdRequest(id);
        if (!cancelled) {
          setEmployee(result?.data?.employee || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Failed to load employee details.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadEmployee();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDelete = async () => {
    setDeleting(true);
    setError('');
    try {
      const result = await deleteEmployeeRequest(id);
      navigate('/admin/employees', {
        replace: true,
        state: {
          successMessage: result?.message || 'Employee deleted successfully.',
        },
      });
    } catch (err) {
      setError(err.message || 'Failed to delete employee.');
      setConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/admin/employees"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Employees
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">Employee Details</h1>
        </div>

        {employee && (
          <div className="flex items-center gap-3">
            <Link
              to={`/admin/employees/${id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
            >
              <Pencil className="h-4 w-4" />
              Edit Employee
            </Link>
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        )}
      </div>

      <AlertMessage type="error" message={error} onClose={() => setError('')} />
      <AlertMessage type="success" message={success} onClose={() => setSuccess('')} />

      {loading ? (
        <LoadingSpinner label="Loading employee profile..." />
      ) : (
        <EmployeeProfileCard employee={employee} />
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Delete Employee Record"
        description={`Are you sure you want to delete ${
          employee?.fullName || 'this employee'
        } (${employee?.employeeId || ''})? Their employee profile will be removed and non-admin login access will be deactivated.`}
        confirmLabel="Delete Employee"
        confirmVariant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
