import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';

const STYLES = {
  error: {
    box: 'border-rose-200 bg-rose-50 text-rose-800',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  success: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  info: {
    box: 'border-indigo-200 bg-indigo-50 text-indigo-800',
    icon: Info,
    iconColor: 'text-indigo-600',
  },
};

export default function AlertMessage({ type = 'info', message, onClose }) {
  if (!message) return null;

  const config = STYLES[type] || STYLES.info;
  const Icon = config.icon;

  return (
    <div
      role="alert"
      className={`flex items-start justify-between gap-3 rounded-lg border px-4 py-3 text-sm ${config.box}`}
    >
      <div className="flex items-start gap-2.5">
        <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${config.iconColor}`} />
        <span>{message}</span>
      </div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss message"
          className="rounded p-0.5 opacity-70 transition hover:opacity-100"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}
