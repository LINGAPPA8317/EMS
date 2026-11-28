import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { createEmployeeRequest } from '../../api/employeeApi';
import EmployeeForm from '../../components/employees/EmployeeForm';

export default function AddEmployeePage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    setServerError('');
    try {
      const result = await createEmployeeRequest(payload);
      navigate('/admin/employees', {
        replace: true,
        state: {
          successMessage: result?.message || 'Employee created successfully.',
        },
      });
    } catch (err) {
      setServerError(err.message || 'Failed to create employee.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link
            to="/admin/employees"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Employees
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">Add New Employee</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create an employee record linked to a User account without duplicating credentials.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <EmployeeForm
          mode="create"
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/employees')}
          submitting={submitting}
          serverError={serverError}
          onClearError={() => setServerError('')}
        />
      </div>
    </div>
  );
}
