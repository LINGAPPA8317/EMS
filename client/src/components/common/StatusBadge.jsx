const VARIANT_CLASSES = {
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  error: 'bg-rose-50 text-rose-700 border-rose-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const DOT_CLASSES = {
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-rose-500',
  neutral: 'bg-slate-400',
};

export default function StatusBadge({ variant = 'neutral', label }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          DOT_CLASSES[variant] || DOT_CLASSES.neutral
        }`}
      />
      {label}
    </span>
  );
}
