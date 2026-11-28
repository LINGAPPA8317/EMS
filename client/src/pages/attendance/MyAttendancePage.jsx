import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, LogIn, LogOut, History } from 'lucide-react';
import { checkInRequest, checkOutRequest, getTodayAttendanceRequest, getMyAttendanceHistoryRequest } from '../../api/attendanceApi';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { ATTENDANCE_STATUS_LABELS, ATTENDANCE_STATUS_BADGE_VARIANTS, formatTime, formatDateDisplay } from '../../utils/attendance';

export default function MyAttendancePage() {
  const [todayRecord, setTodayRecord] = useState(null);
  const [history, setHistory] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const [todayRes, historyRes] = await Promise.all([
        getTodayAttendanceRequest(),
        getMyAttendanceHistoryRequest({ page, limit: 10 }),
      ]);
      setTodayRecord(todayRes?.data?.attendance || null);
      setHistory(historyRes?.data?.records || []);
      setPagination(historyRes?.data?.pagination || { page: 1, totalPages: 1 });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load attendance data' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleCheckIn = async () => {
    setActionLoading(true);
    setAlert({ type: '', message: '' });
    try {
      await checkInRequest();
      setAlert({ type: 'success', message: 'Check-in recorded successfully!' });
      fetchData();
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Check-in failed' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    setAlert({ type: '', message: '' });
    try {
      await checkOutRequest();
      setAlert({ type: 'success', message: 'Check-out recorded successfully!' });
      fetchData();
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Check-out failed' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading attendance..." />;

  const hasCheckedIn = !!todayRecord?.checkIn;
  const hasCheckedOut = !!todayRecord?.checkOut;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">My Attendance</h1>
      </div>

      {alert.message && (
        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {/* Today's Status Card */}
      <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900 mb-4">
          <Clock className="inline h-5 w-5 mr-2 text-indigo-600" />
          Today&apos;s Attendance
        </h2>

        {todayRecord ? (
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500 uppercase">Status</p>
              <div className="mt-1">
                <StatusBadge
                  variant={ATTENDANCE_STATUS_BADGE_VARIANTS[todayRecord.status]}
                  label={ATTENDANCE_STATUS_LABELS[todayRecord.status]}
                />
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500 uppercase">Check In</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{formatTime(todayRecord.checkIn)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500 uppercase">Check Out</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">{formatTime(todayRecord.checkOut)}</p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-xs text-slate-500 uppercase">Working Hours</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {todayRecord.workingHours ? `${todayRecord.workingHours} hrs` : '—'}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">No attendance record for today yet. Click Check In to start.</p>
        )}

        <div className="mt-4 flex gap-3">
          {!hasCheckedIn && (
            <button
              onClick={handleCheckIn}
              disabled={actionLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <LogIn className="h-4 w-4" />
              {actionLoading ? 'Processing...' : 'Check In'}
            </button>
          )}
          {hasCheckedIn && !hasCheckedOut && (
            <button
              onClick={handleCheckOut}
              disabled={actionLoading}
              className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white hover:bg-rose-700 disabled:opacity-60"
            >
              <LogOut className="h-4 w-4" />
              {actionLoading ? 'Processing...' : 'Check Out'}
            </button>
          )}
          {hasCheckedIn && hasCheckedOut && (
            <p className="text-sm text-emerald-600 font-medium">✓ Today&apos;s attendance is complete.</p>
          )}
        </div>
      </div>

      {/* Attendance History */}
      <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-6 py-4">
          <h2 className="text-base font-semibold text-slate-900">
            <History className="inline h-5 w-5 mr-2 text-indigo-600" />
            Attendance History
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Check In</th>
                <th className="px-6 py-3">Check Out</th>
                <th className="px-6 py-3">Hours</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {history.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-slate-400">No attendance records found.</td></tr>
              ) : (
                history.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-900">{formatDateDisplay(record.date)}</td>
                    <td className="px-6 py-3">{formatTime(record.checkIn)}</td>
                    <td className="px-6 py-3">{formatTime(record.checkOut)}</td>
                    <td className="px-6 py-3">{record.workingHours ? `${record.workingHours} hrs` : '—'}</td>
                    <td className="px-6 py-3">
                      <StatusBadge
                        variant={ATTENDANCE_STATUS_BADGE_VARIANTS[record.status]}
                        label={ATTENDANCE_STATUS_LABELS[record.status]}
                      />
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
