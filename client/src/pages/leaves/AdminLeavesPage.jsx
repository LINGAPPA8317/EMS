import { useCallback, useEffect, useState } from 'react';
import { ClipboardList, CheckCircle2, XCircle } from 'lucide-react';
import { getAllLeavesRequest, reviewLeaveRequestApi } from '../../api/leaveApi';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import { LEAVE_TYPE_LABELS, LEAVE_STATUS_LABELS, LEAVE_STATUS_BADGE_VARIANTS } from '../../utils/leaves';
import { formatDateDisplay } from '../../utils/attendance';

export default function AdminLeavesPage() {
  const [requests, setRequests] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [filterStatus, setFilterStatus] = useState('');
  const [reviewDialog, setReviewDialog] = useState({ open: false, id: null, action: '', name: '' });
  const [reviewLoading, setReviewLoading] = useState(false);

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (filterStatus) params.status = filterStatus;
      const result = await getAllLeavesRequest(params);
      setRequests(result?.data?.requests || []);
      setPagination(result?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load leave requests' });
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleReview = async () => {
    setReviewLoading(true);
    try {
      await reviewLeaveRequestApi(reviewDialog.id, { action: reviewDialog.action });
      setAlert({
        type: 'success',
        message: `Leave request ${reviewDialog.action === 'approve' ? 'approved' : 'rejected'} successfully`,
      });
      setReviewDialog({ open: false, id: null, action: '', name: '' });
      fetchData(pagination.page);
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to review leave request' });
    } finally {
      setReviewLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">
          <ClipboardList className="inline h-5 w-5 mr-2 text-indigo-600" />
          Leave Requests
        </h1>
        <span className="text-sm text-slate-500">{pagination.total} total</span>
      </div>

      {alert.message && (
        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {/* Filter */}
      <div className="flex gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Status</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading leave requests..." />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Employee</th>
                <th className="px-6 py-3">Type</th>
                <th className="px-6 py-3">From</th>
                <th className="px-6 py-3">To</th>
                <th className="px-6 py-3">Days</th>
                <th className="px-6 py-3">Reason</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.length === 0 ? (
                <tr><td colSpan={8} className="px-6 py-8 text-center text-slate-400">No leave requests found.</td></tr>
              ) : (
                requests.map((req) => (
                  <tr key={req.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3">
                      <p className="font-medium text-slate-900">{req.userName || '—'}</p>
                      <p className="text-xs text-slate-500">{req.employeeId || ''}</p>
                    </td>
                    <td className="px-6 py-3">{LEAVE_TYPE_LABELS[req.leaveType] || req.leaveType}</td>
                    <td className="px-6 py-3">{formatDateDisplay(req.startDate)}</td>
                    <td className="px-6 py-3">{formatDateDisplay(req.endDate)}</td>
                    <td className="px-6 py-3">{req.totalDays}</td>
                    <td className="px-6 py-3 max-w-[200px] truncate" title={req.reason}>{req.reason}</td>
                    <td className="px-6 py-3">
                      <StatusBadge
                        variant={LEAVE_STATUS_BADGE_VARIANTS[req.status]}
                        label={LEAVE_STATUS_LABELS[req.status]}
                      />
                    </td>
                    <td className="px-6 py-3">
                      {req.status === 'pending' ? (
                        <div className="flex gap-1">
                          <button
                            onClick={() => setReviewDialog({ open: true, id: req.id, action: 'approve', name: req.userName })}
                            className="rounded bg-emerald-50 p-1.5 text-emerald-600 hover:bg-emerald-100"
                            title="Approve"
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => setReviewDialog({ open: true, id: req.id, action: 'reject', name: req.userName })}
                            className="rounded bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100"
                            title="Reject"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-400">
                          {req.reviewedBy?.name || '—'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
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
      )}

      <ConfirmDialog
        open={reviewDialog.open}
        title={`${reviewDialog.action === 'approve' ? 'Approve' : 'Reject'} Leave Request`}
        description={`Are you sure you want to ${reviewDialog.action} the leave request from ${reviewDialog.name}?`}
        confirmLabel={reviewDialog.action === 'approve' ? 'Approve' : 'Reject'}
        confirmVariant={reviewDialog.action === 'approve' ? 'primary' : 'danger'}
        loading={reviewLoading}
        onConfirm={handleReview}
        onCancel={() => setReviewDialog({ open: false, id: null, action: '', name: '' })}
      />
    </div>
  );
}
