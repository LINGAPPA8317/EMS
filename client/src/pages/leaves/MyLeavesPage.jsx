import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, FileText } from 'lucide-react';
import { getMyLeaveHistoryRequest, getMyLeaveBalanceRequest } from '../../api/leaveApi';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS, LEAVE_STATUS_BADGE_VARIANTS } from '../../utils/leaves';
import { formatDateDisplay } from '../../utils/attendance';

export default function MyLeavesPage() {
  const [requests, setRequests] = useState([]);
  const [balance, setBalance] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const [historyRes, balanceRes] = await Promise.all([
        getMyLeaveHistoryRequest({ page, limit: 10 }),
        getMyLeaveBalanceRequest(),
      ]);
      setRequests(historyRes?.data?.requests || []);
      setPagination(historyRes?.data?.pagination || { page: 1, totalPages: 1 });
      setBalance(balanceRes?.data?.balance || null);
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load leave data' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <LoadingSpinner label="Loading leave data..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">My Leaves</h1>
        <Link
          to="/apply-leave"
          className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <CalendarPlus className="h-4 w-4" />
          Apply Leave
        </Link>
      </div>

      {alert.message && (
        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {/* Leave Balance Cards */}
      {balance && (
        <div className="grid gap-4 sm:grid-cols-4">
          {[
            { label: 'Casual Leave', value: balance.casual, color: 'text-blue-600 bg-blue-50 border-blue-200' },
            { label: 'Sick Leave', value: balance.sick, color: 'text-rose-600 bg-rose-50 border-rose-200' },
            { label: 'Earned Leave', value: balance.earned, color: 'text-emerald-600 bg-emerald-50 border-emerald-200' },
            { label: 'Unpaid Taken', value: balance.unpaid, color: 'text-amber-600 bg-amber-50 border-amber-200' },
          ].map((item) => (
            <div key={item.label} className={`rounded-lg border p-4 ${item.color}`}>
              <p className="text-xs font-medium uppercase">{item.label}</p>
              <p className="mt-1 text-2xl font-bold">{item.value} <span className="text-sm font-normal">days</span></p>
            </div>
          ))}
        </div>
      )}

      {/* Leave History Table */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            <FileText className="inline h-5 w-5 mr-2 text-indigo-600" />
            Leave Request History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">From</th>
                <th className="px-6 py-3">To</th>
                <th className="px-6 py-3">Days</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Reviewed By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.length === 0 ? (
                <tr><td colSpan={6} className="px-6 py-8 text-center text-slate-400">No leave requests found.</td></tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-900">{LEAVE_TYPE_LABELS[req.leaveType] || req.leaveType}</td>
                    <td className="px-6 py-3">{formatDateDisplay(req.startDate)}</td>
                    <td className="px-6 py-3">{formatDateDisplay(req.endDate)}</td>
                    <td className="px-6 py-3">{req.totalDays}</td>
                    <td className="px-6 py-3">
                      <StatusBadge
                        variant={LEAVE_STATUS_BADGE_VARIANTS[req.status]}
                        label={LEAVE_STATUS_LABELS[req.status]}
                      />
                    </td>
                    <td className="px-6 py-3 text-slate-500">
                      {req.reviewedBy?.name || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-200 px-6 py-3">
            <button
              onClick={() => fetchData(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="rounded border border-slate-300 px-3 py-1 text-xs disabled:opacity-50"
            >Previous</button>
            <span className="text-xs text-slate-500">Page {pagination.page} of {pagination.totalPages}</span>
            <button
              onClick={() => fetchData(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="rounded border border-slate-300 px-3 py-1 text-xs disabled:opacity-50"
            >Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
