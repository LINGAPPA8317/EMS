import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Database,
  RefreshCw,
  Server,
  AlertTriangle,
} from 'lucide-react';
import { fetchHealthStatus } from '../api/healthApi';
import StatusBadge from '../components/common/StatusBadge';

export default function HomePage() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const checkHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchHealthStatus();
      setHealth(result);
    } catch (err) {
      setHealth(err.data || null);
      setError(err.message || 'Failed to connect to backend API.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    checkHealth();
  }, [checkHealth]);

  const dbConnected = health?.data?.database?.state === 'connected';
  const apiReachable = Boolean(health?.data);

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              System Connectivity &amp; Health Check
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Verifying live communication between the React frontend, Express
              API server, and MongoDB database.
            </p>
          </div>

          <button
            type="button"
            onClick={checkHealth}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            {loading ? 'Checking...' : 'Re-check Health'}
          </button>
        </div>

        {error && (
          <div className="mt-5 flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-medium">Connection Error</p>
              <p className="mt-0.5 text-rose-700">{error}</p>
            </div>
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <Server className="h-4 w-4 text-indigo-600" />
                Express API
              </span>
              <StatusBadge
                variant={loading ? 'neutral' : apiReachable ? 'success' : 'error'}
                label={loading ? 'Checking' : apiReachable ? 'Online' : 'Offline'}
              />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Endpoint: <code className="font-mono text-slate-700">GET /api/health</code>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Environment:{' '}
              <span className="font-medium text-slate-700">
                {health?.data?.environment || '—'}
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <Database className="h-4 w-4 text-indigo-600" />
                MongoDB
              </span>
              <StatusBadge
                variant={loading ? 'neutral' : dbConnected ? 'success' : 'error'}
                label={
                  loading
                    ? 'Checking'
                    : health?.data?.database?.state || 'disconnected'
                }
              />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Database:{' '}
              <span className="font-medium text-slate-700">
                {health?.data?.database?.name || '—'}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Host:{' '}
              <span className="font-medium text-slate-700">
                {health?.data?.database?.host || '—'}
              </span>
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
                <Activity className="h-4 w-4 text-indigo-600" />
                Server Telemetry
              </span>
              <StatusBadge
                variant={
                  loading
                    ? 'neutral'
                    : health?.data?.status === 'healthy'
                    ? 'success'
                    : 'warning'
                }
                label={loading ? 'Checking' : health?.data?.status || 'unavailable'}
              />
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Uptime:{' '}
              <span className="font-medium text-slate-700">
                {health?.data?.uptimeSeconds !== undefined
                  ? `${health.data.uptimeSeconds}s`
                  : '—'}
              </span>
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Last Checked:{' '}
              <span className="font-medium text-slate-700">
                {health?.data?.timestamp
                  ? new Date(health.data.timestamp).toLocaleTimeString()
                  : '—'}
              </span>
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-base font-semibold text-slate-900">
          Phase 1 Foundation Checklist
        </h3>
        <ul className="mt-4 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
          {[
            'Modular backend & frontend ES module folder architecture',
            'Express server with Helmet, CORS, Morgan & centralized error handling',
            'Mongoose MongoDB connection with fail-fast startup & graceful shutdown',
            'React + Vite + Tailwind CSS + React Router + Axios health integration',
          ].map((item) => (
            <li key={item} className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
