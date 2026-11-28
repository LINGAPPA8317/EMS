import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Search } from 'lucide-react';
import { getAllAttendanceRequest } from '../../api/attendanceApi';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';
import { ATTENDANCE_STATUS_LABELS, ATTENDANCE_STATUS_BADGE_VARIANTS, formatTime, formatDateDisplay } from '../../utils/attendance';

export default function AdminAttendancePage() {
  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [filters, setFilters] = useState({ startDate: '', endDate: '', status: '' });

  const fetchData = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (filters.startDate) params.startDate = filters.startDate;
      if (filters.endDate) params.endDate = filters.endDate;
      if (filters.status) params.status = filters.status;

      const result = await getAllAttendanceRequest(params);
      setRecords(result?.data?.records || []);
      setPagination(result?.data?.pagination || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load attendance records' });
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">
          <CalendarDays className="inline h-5 w-5 mr-2 text-indigo-600" />
          Attendance Records
        </h1>
        <span className="text-sm text-slate-500">{pagination.total} total records</span>
      </div>

      {alert.message && (
        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white p-4">
        <div>
          <label className="block text-xs text-slate-500 mb-1">Start Date</label>
          <input
            type="date"
            value={filters.startDate}
            onChange={(e) => handleFilterChange('startDate', e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">End Date</label>
          <input
            type="date"
            value={filters.endDate}
            onChange={(e) => handleFilterChange('endDate', e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-slate-500 mb-1">Status</label>
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
          >
            <option value="">All Statuses</option>
            <option value="present">Present</option>
            <option value="late">Late</option>
            <option value="half_day">Half Day</option>
            <option value="absent">Absent</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <LoadingSpinner label="Loading attendance records..." />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3">Employee</th>
                <th className="px-6 py-3">ID</th>
                <th className="px-6 py-3">Date</th>
                <th className="px-6 py-3">Check In</th>
                <th className="px-6 py-3">Check Out</th>
                <th className="px-6 py-3">Hours</th>
                <th className="px-6 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.length === 0 ? (
                <tr><td colSpan={7} className="px-6 py-8 text-center text-slate-400">No attendance records found.</td></tr>
              ) : (
                records.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50">
                    <td className="px-6 py-3 font-medium text-slate-900">{record.userName || '—'}</td>
                    <td className="px-6 py-3 text-slate-500">{record.employeeId || '—'}</td>
                    <td className="px-6 py-3">{formatDateDisplay(record.date)}</td>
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
    </div>
  );
}
