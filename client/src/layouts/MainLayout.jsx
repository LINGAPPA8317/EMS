import { Building2 } from 'lucide-react';
import StatusBadge from '../components/common/StatusBadge';

export default function MainLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold tracking-tight text-slate-900">
                Employee Management System
              </h1>
              <p className="text-xs text-slate-500">
                MERN Full-Stack Architecture
              </p>
            </div>
          </div>

          <StatusBadge variant="neutral" label="Phase 1: Foundation" />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>EMS Workspace — React + Vite + Express + MongoDB</span>
          <span>ES Modules</span>
        </div>
      </footer>
    </div>
  );
}
