
import { ArrowUpRight, ArrowDownRight, MoreHorizontal } from 'lucide-react';

function StatCard({
  title,
  value,
  change,
  positive = true,
  description = 'vs. last month',
  icon: Icon,
  iconStyle = 'bg-blue-50 text-blue-600',
}) {
  const ChangeIcon = positive ? ArrowUpRight : ArrowDownRight;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between">
        <div className={`rounded-xl p-3 ${iconStyle}`}>
          {Icon && <Icon size={21} />}
        </div>

        <button
          type="button"
          aria-label={`More options for ${title}`}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <MoreHorizontal size={20} />
        </button>
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500">
        {title}
      </p>

      <div className="mt-2 flex flex-wrap items-end justify-between gap-2">
        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          {value}
        </h2>

        {change && (
          <span
            className={`inline-flex items-center gap-0.5 rounded-lg px-2 py-1 text-xs font-semibold ${
              positive
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-red-50 text-red-700'
            }`}
          >
            <ChangeIcon size={14} />
            {change}
          </span>
        )}
      </div>

      <p className="mt-2 text-xs text-slate-400">
        {description}
      </p>
    </article>
  );
}

export default StatCard;
