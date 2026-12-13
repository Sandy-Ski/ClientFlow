
import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  FolderKanban,
  ListTodo,
  Wallet,
  AlertTriangle,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  Clock3,
  CircleDashed,
} from 'lucide-react';

import PageHeader from '../components/PageHeader';
import { getDashboardAnalytics } from '../services/analyticsService';

const formatNumber = (value) =>
  new Intl.NumberFormat('en-IN').format(Number(value || 0));

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const StatCard = ({ title, value, description, icon: Icon, color }) => (
  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-center justify-between">
      <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${color}`}>
        <Icon size={21} />
      </div>
    </div>

    <p className="mt-5 text-sm font-medium text-slate-500">{title}</p>

    <h3 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
      {value}
    </h3>

    <p className="mt-1 text-xs text-slate-500">{description}</p>
  </div>
);

const ProgressRow = ({ label, value, total, color }) => {
  const percentage =
    total > 0 ? Math.round((value / total) * 100) : 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">
          {label}
        </span>

        <span className="text-sm font-semibold text-slate-800">
          {formatNumber(value)}
          <span className="ml-1 text-xs font-normal text-slate-400">
            ({percentage}%)
          </span>
        </span>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAnalytics = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const response = await getDashboardAnalytics();

      setAnalytics(response.data);
      setLastUpdated(new Date());
    } catch (err) {
      setError(err.message || 'Failed to load analytics');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Initial loading state
  if (isLoading && !analytics) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <RefreshCw
            size={28}
            className="mx-auto animate-spin text-blue-600"
          />
          <p className="mt-3 text-sm text-slate-500">
            Loading your analytics...
          </p>
        </div>
      </div>
    );
  }

  // Initial API error state
  if (error && !analytics) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
        <AlertTriangle
          size={32}
          className="mx-auto text-red-500"
        />

        <h3 className="mt-3 font-semibold text-slate-900">
          Unable to load analytics
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          {error}
        </p>

        <button
          type="button"
          onClick={fetchAnalytics}
          disabled={isLoading}
          className="mt-5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isLoading ? 'Retrying...' : 'Try again'}
        </button>
      </div>
    );
  }

  const { clients, projects, tasks, finances } = analytics;

  const projectRows = [
    {
      label: 'Planning',
      value: projects.planning,
      color: 'bg-violet-500',
    },
    {
      label: 'In progress',
      value: projects.inProgress,
      color: 'bg-blue-500',
    },
    {
      label: 'Completed',
      value: projects.completed,
      color: 'bg-emerald-500',
    },
  ];

  const taskRows = [
    {
      label: 'To do',
      value: tasks.todo,
      color: 'bg-slate-400',
    },
    {
      label: 'In progress',
      value: tasks.inProgress,
      color: 'bg-blue-500',
    },
    {
      label: 'In review',
      value: tasks.review,
      color: 'bg-amber-500',
    },
    {
      label: 'Completed',
      value: tasks.completed,
      color: 'bg-emerald-500',
    },
  ];

  return (
    <div className="space-y-7">
      <PageHeader
        title="Analytics"
        description="Understand your business performance and project progress."
      />

      {/* Refresh and data status */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-slate-500">
            Insights based on your current database records
          </p>

          {lastUpdated && (
            <p
              className="mt-1 text-xs text-slate-400"
              aria-live="polite"
            >
              Last updated:{' '}
              {lastUpdated.toLocaleTimeString('en-IN')}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={fetchAnalytics}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={isLoading ? 'animate-spin' : ''}
          />

          {isLoading ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {/* API error while retaining previously loaded data */}
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error} Showing the last successfully loaded data.
        </div>
      )}

      {/* Main KPI cards */}
      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900">
            Business overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            A snapshot of your clients, projects, tasks and budgets.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total clients"
            value={formatNumber(clients.total)}
            description={`${clients.active} active · ${clients.inactive} inactive`}
            icon={Users}
            color="bg-blue-50 text-blue-600"
          />

          <StatCard
            title="Total projects"
            value={formatNumber(projects.total)}
            description={`${projects.inProgress} currently in progress`}
            icon={FolderKanban}
            color="bg-violet-50 text-violet-600"
          />

          <StatCard
            title="Total tasks"
            value={formatNumber(tasks.total)}
            description={`${tasks.completed} tasks completed`}
            icon={ListTodo}
            color="bg-emerald-50 text-emerald-600"
          />

          <StatCard
            title="Total project budget"
            value={formatCurrency(finances.totalBudget)}
            description={`Average: ${formatCurrency(finances.averageProjectBudget)}`}
            icon={Wallet}
            color="bg-amber-50 text-amber-600"
          />
        </div>
      </section>

      {/* Project and task performance */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        {/* Project performance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <FolderKanban size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Project performance
              </h2>

              <p className="text-xs text-slate-500">
                Distribution by project status
              </p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            {projectRows.map((item) => (
              <ProgressRow
                key={item.label}
                label={item.label}
                value={item.value}
                total={projects.total}
                color={item.color}
              />
            ))}
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-500">
              Overdue projects
            </span>

            <span className="flex items-center gap-1.5 text-sm font-semibold text-red-600">
              <AlertTriangle size={15} />
              {formatNumber(projects.overdue)}
            </span>
          </div>
        </div>

        {/* Task performance */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <ListTodo size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-slate-900">
                Task performance
              </h2>

              <p className="text-xs text-slate-500">
                Distribution by task status
              </p>
            </div>
          </div>

          <div className="mt-7 space-y-5">
            {taskRows.map((item) => (
              <ProgressRow
                key={item.label}
                label={item.label}
                value={item.value}
                total={tasks.total}
                color={item.color}
              />
            ))}
          </div>

          <div className="mt-7 flex items-center justify-between border-t border-slate-100 pt-4">
            <span className="text-sm text-slate-500">
              Overdue tasks
            </span>

            <span className="flex items-center gap-1.5 text-sm font-semibold text-red-600">
              <AlertTriangle size={15} />
              {formatNumber(tasks.overdue)}
            </span>
          </div>
        </div>
      </section>

      {/* Additional insights */}
      <section className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Task completion */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <TrendingUp
              size={19}
              className="text-emerald-600"
            />

            <h3 className="font-semibold text-slate-900">
              Completion overview
            </h3>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-900">
            {tasks.total > 0
              ? Math.round((tasks.completed / tasks.total) * 100)
              : 0}%
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Task completion rate
          </p>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: `${
                  tasks.total > 0
                    ? (tasks.completed / tasks.total) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Project completion */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2
              size={19}
              className="text-blue-600"
            />

            <h3 className="font-semibold text-slate-900">
              Project completion
            </h3>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-900">
            {projects.total > 0
              ? Math.round((projects.completed / projects.total) * 100)
              : 0}%
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Projects marked completed
          </p>

          <div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-blue-500 transition-all duration-500"
              style={{
                width: `${
                  projects.total > 0
                    ? (projects.completed / projects.total) * 100
                    : 0
                }%`,
              }}
            />
          </div>
        </div>

        {/* Outstanding work */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <Clock3
              size={19}
              className="text-amber-600"
            />

            <h3 className="font-semibold text-slate-900">
              Outstanding work
            </h3>
          </div>

          <p className="mt-5 text-3xl font-bold text-slate-900">
            {formatNumber(
              tasks.todo + tasks.inProgress + tasks.review
            )}
          </p>

          <p className="mt-1 text-xs text-slate-500">
            Tasks not yet completed
          </p>

          <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
            <CircleDashed size={14} />
            {formatNumber(tasks.overdue)} overdue tasks
          </div>
        </div>
      </section>
    </div>
  );
};

export default Analytics;
