import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getEmployeeByIdRequest, updateEmployeeRequest } from '../../api/employeeApi';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmployeeForm from '../../components/employees/EmployeeForm';

export default function EditEmployeePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadEmployee = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const result = await getEmployeeByIdRequest(id);
        if (!cancelled) {
          setEmployee(result?.data?.employee || null);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Failed to load employee details.');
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

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const result = await updateEmployeeRequest(id, payload);
      navigate(`/admin/employees/${id}`, {
        replace: true,
        state: {
          successMessage: result?.message || 'Employee updated successfully.',
        },
      });
    } catch (err) {
      setServerError(err.message || 'Failed to update employee.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link
          to={`/admin/employees/${id}`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Employee Details
        </Link>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">Edit Employee</h1>
        <p className="mt-1 text-sm text-slate-600">
          Update employee role profile, department, designation, and contact details.
        </p>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading employee details..." />
      ) : loadError ? (
        <AlertMessage type="error" message={loadError} />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <EmployeeForm
            mode="edit"
            initialData={employee}
            onSubmit={handleSubmit}
            onCancel={() => navigate(`/admin/employees/${id}`)}
            submitting={submitting}
            serverError={serverError}
            onClearError={() => setServerError('')}
          />
        </div>
      )}
    </div>
  );
}
