import { useCallback, useEffect, useState } from 'react';
import { FileText, Download } from 'lucide-react';
import {
  getEmployeeReportRequest,
  getDepartmentReportRequest,
  getAttendanceReportRequest,
  getLeaveReportRequest,
} from '../../api/reportApi';
import axiosInstance from '../../api/axiosInstance';
import AlertMessage from '../../components/common/AlertMessage';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const REPORT_TYPES = [
  { key: 'employees', label: 'Employee Report' },
  { key: 'departments', label: 'Department Report' },
  { key: 'attendance', label: 'Attendance Report' },
  { key: 'leaves', label: 'Leave Report' },
];

/**
 * Triggers a CSV download by fetching from the API with format=csv.
 */
const downloadCSV = async (endpoint, params, fileName) => {
  try {
    const response = await axiosInstance.get(endpoint, {
      params: { ...params, format: 'csv' },
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  } catch {
    throw new Error('Failed to download CSV');
  }
};

export default function ReportsPage() {
  const [activeReport, setActiveReport] = useState('employees');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState({ type: '', message: '' });
  const [totalRecords, setTotalRecords] = useState(0);

  // Attendance report filters
  const now = new Date();
  const [attYear, setAttYear] = useState(now.getFullYear());
  const [attMonth, setAttMonth] = useState(now.getMonth() + 1);

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setAlert({ type: '', message: '' });
    try {
      let result;
      switch (activeReport) {
        case 'employees':
          result = await getEmployeeReportRequest();
          break;
        case 'departments':
          result = await getDepartmentReportRequest();
          break;
        case 'attendance':
          result = await getAttendanceReportRequest({ year: attYear, month: attMonth });
          break;
        case 'leaves':
          result = await getLeaveReportRequest();
          break;
        default:
          return;
      }
      setData(result?.data?.report || []);
      setTotalRecords(result?.data?.totalRecords || 0);
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Failed to load report' });
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [activeReport, attYear, attMonth]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const handleCSVDownload = async () => {
    setAlert({ type: '', message: '' });
    try {
      let endpoint = `/reports/${activeReport}`;
      let params = {};
      if (activeReport === 'attendance') {
        params = { year: attYear, month: attMonth };
      }
      await downloadCSV(endpoint, params, `${activeReport}_report.csv`);
      setAlert({ type: 'success', message: 'CSV downloaded successfully!' });
    } catch (err) {
      setAlert({ type: 'error', message: err.message || 'Download failed' });
    }
  };

  const columns = data.length > 0 ? Object.keys(data[0]) : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-900">
          <FileText className="inline h-5 w-5 mr-2 text-indigo-600" />
          Reports
        </h1>
        {data.length > 0 && (
          <button
            onClick={handleCSVDownload}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            <Download className="h-4 w-4" />
            Download CSV
          </button>
        )}
      </div>

      {alert.message && (
        <AlertMessage type={alert.type} message={alert.message} onClose={() => setAlert({ type: '', message: '' })} />
      )}

      {/* Report Type Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {REPORT_TYPES.map((rt) => (
          <button
            key={rt.key}
            onClick={() => setActiveReport(rt.key)}
            className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
              activeReport === rt.key
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-50'
            }`}
          >
            {rt.label}
          </button>
        ))}
      </div>

      {/* Attendance Year/Month Filters */}
      {activeReport === 'attendance' && (
        <div className="flex gap-3 items-end">
          <div>
            <label className="block text-xs text-slate-500 mb-1">Year</label>
            <input
              type="number"
              value={attYear}
              onChange={(e) => setAttYear(Number(e.target.value))}
              className="w-24 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-slate-500 mb-1">Month</label>
            <select
              value={attMonth}
              onChange={(e) => setAttMonth(Number(e.target.value))}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
            >
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {new Date(2000, i).toLocaleString('default', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}

      {/* Report Table */}
      {loading ? (
        <LoadingSpinner label="Generating report..." />
      ) : data.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <p className="text-sm text-slate-500">No data found for this report.</p>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-x-auto">
          <div className="px-6 py-3 border-b border-slate-200">
            <span className="text-sm text-slate-500">{totalRecords} records</span>
          </div>
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
              <tr>
                {columns.map((col) => (
                  <th key={col} className="px-4 py-3 whitespace-nowrap">{col.replace(/([A-Z])/g, ' $1').trim()}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((row, i) => (
                <tr key={i} className="hover:bg-slate-50">
                  {columns.map((col) => (
                    <td key={col} className="px-4 py-2.5 whitespace-nowrap text-slate-700">
                      {String(row[col] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
