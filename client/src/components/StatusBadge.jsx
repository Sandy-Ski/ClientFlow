
const statusStyles = {
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  planning: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  'in progress': 'bg-blue-50 text-blue-700 ring-blue-600/20',
  in_progress: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  on_hold: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  todo: 'bg-slate-100 text-slate-600 ring-slate-500/20',
  review: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  pending: 'bg-amber-50 text-amber-700 ring-amber-600/20',
  cancelled: 'bg-red-50 text-red-700 ring-red-600/20',
};

function StatusBadge({ status }) {
  const normalizedStatus = String(status || 'unknown').toLowerCase();

  const styles =
    statusStyles[normalizedStatus] ||
    'bg-slate-100 text-slate-600 ring-slate-500/20';

  const label = normalizedStatus
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase());

  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${styles}`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {label}
    </span>
  );
}

export default StatusBadge;
