import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { applyLeaveRequest } from '../../api/leaveApi';
import AlertMessage from '../../components/common/AlertMessage';
import { LEAVE_TYPES, LEAVE_TYPE_LABELS } from '../../utils/leaves';

export default function ApplyLeavePage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    leaveType: '',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAlert({ type: '', message: '' });

    if (!form.leaveType || !form.startDate || !form.endDate || !form.reason.trim()) {
      setAlert({ type: 'error', message: 'Please fill all required fields.' });
      return;
    }

    if (new Date(form.endDate) < new Date(form.startDate)) {
      setAlert({ type: 'error', message: 'End date cannot be before start date.' });
      return;
    }

    setLoading(true);
    try {
      await applyLeaveRequest(form);
      setAlert({ type: 'success', message: 'Leave request submitted successfully!' });
      setTimeout(() => navigate('/my-leaves'), 1500);
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit leave request' });
    } finally {
      setLoading(false);
    }
  };

  // Calculate leave days
  let leaveDays = 0;
  if (form.startDate && form.endDate && new Date(form.endDate) >= new Date(form.startDate)) {
    leaveDays = Math.floor((new Date(form.endDate) - new Date(form.startDate)) / (1000 * 60 * 60 * 24)) + 1;
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-xl font-semibold text-slate-900">Apply for Leave</h1>

      {alert.message && (
        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
        <div>
          <label htmlFor="leaveType" className="block text-sm font-medium text-slate-700 mb-1">Leave Type *</label>
          <select
            id="leaveType"
            name="leaveType"
            value={form.leaveType}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          >
            <option value="">Select leave type</option>
            {LEAVE_TYPES.map((type) => (
              <option key={type} value={type}>{LEAVE_TYPE_LABELS[type]}</option>
            ))}
          </select>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="startDate" className="block text-sm font-medium text-slate-700 mb-1">Start Date *</label>
            <input
              type="date"
              id="startDate"
              name="startDate"
              value={form.startDate}
              onChange={handleChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <div>
            <label htmlFor="endDate" className="block text-sm font-medium text-slate-700 mb-1">End Date *</label>
            <input
              type="date"
              id="endDate"
              name="endDate"
              value={form.endDate}
              onChange={handleChange}
              min={form.startDate || new Date().toISOString().split('T')[0]}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        {leaveDays > 0 && (
          <p className="text-sm text-indigo-600 font-medium">
            Total leave days: {leaveDays} day{leaveDays > 1 ? 's' : ''}
          </p>
        )}

        <div>
          <label htmlFor="reason" className="block text-sm font-medium text-slate-700 mb-1">Reason *</label>
          <textarea
            id="reason"
            name="reason"
            value={form.reason}
            onChange={handleChange}
            rows={4}
            maxLength={500}
            placeholder="Explain the reason for your leave request..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
          />
          <p className="mt-1 text-xs text-slate-400">{form.reason.length}/500 characters</p>
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {loading ? 'Submitting...' : 'Submit Request'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/my-leaves')}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
