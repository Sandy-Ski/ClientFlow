
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Users,
  FolderKanban,
  CheckSquare,
  Wallet,
  Plus,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
} from 'lucide-react';

import { getClients } from '../services/clientService';
import { getProjects } from '../services/projectService';
import { getTasks } from '../services/taskService';

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const statusStyles = {
  planning: 'bg-amber-50 text-amber-700',
  in_progress: 'bg-blue-50 text-blue-700',
  completed: 'bg-emerald-50 text-emerald-700',
  on_hold: 'bg-slate-100 text-slate-600',
};

const formatStatus = (status) => {
  if (!status) return 'Unknown';

  return status
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
};

function Dashboard() {
  const [dashboardData, setDashboardData] = useState({
    clients: [],
    projects: [],
    tasks: [],
  });

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [clientResponse, projectResponse, taskResponse] =
        await Promise.all([
          getClients(),
          getProjects(),
          getTasks(),
        ]);

      setDashboardData({
        clients: clientResponse.data || [],
        projects: projectResponse.data || [],
        tasks: taskResponse.data || [],
      });
    } catch (err) {
      setError(
        err.message || 'Unable to load dashboard data. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const { clients, projects, tasks } = dashboardData;

  const activeProjects = projects.filter(
    (project) => project.status === 'in_progress'
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === 'completed'
  ).length;

  const remainingTasks = tasks.length - completedTasks;

  const completionPercentage =
    tasks.length > 0
      ? Math.round((completedTasks / tasks.length) * 100)
      : 0;

  const totalBudget = projects.reduce(
    (total, project) => total + (Number(project.budget) || 0),
    0
  );

  const recentProjects = useMemo(() => {
    return [...projects]
      .sort((a, b) => {
        const dateA = new Date(a.updatedAt || a.createdAt).getTime();
        const dateB = new Date(b.updatedAt || b.createdAt).getTime();

        return dateB - dateA;
      })
      .slice(0, 5);
  }, [projects]);

  const getClientName = (clientId) => {
    const client = clients.find(
      (item) => Number(item.id) === Number(clientId)
    );

    return client?.name || 'Unknown client';
  };

  const getProjectProgress = (projectId) => {
    const projectTasks = tasks.filter(
      (task) => Number(task.projectId) === Number(projectId)
    );

    if (projectTasks.length === 0) return 0;

    const completed = projectTasks.filter(
      (task) => task.status === 'completed'
    ).length;

    return Math.round((completed / projectTasks.length) * 100);
  };

  const stats = [
    {
      title: 'Total Clients',
      value: clients.length,
      description: 'Clients in your workspace',
      icon: Users,
      iconStyle: 'bg-blue-50 text-blue-600',
    },
    {
      title: 'In Progress Projects',
      value: activeProjects,
      description: 'Currently in progress',
      icon: FolderKanban,
      iconStyle: 'bg-violet-50 text-violet-600',
    },
    {
      title: 'Tasks Completed',
      value: completedTasks,
      description: `Out of ${tasks.length} total tasks`,
      icon: CheckSquare,
      iconStyle: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Total Budget',
      value: formatCurrency(totalBudget),
      description: 'Combined project budgets',
      icon: Wallet,
      iconStyle: 'bg-amber-50 text-amber-600',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {new Date().toLocaleDateString('en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>

          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Dashboard Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Here's what's happening across your workspace.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadDashboard}
            disabled={isLoading}
            aria-label="Refresh dashboard"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={isLoading ? 'animate-spin' : ''}
            />
          </button>

          <Link
            to="/projects"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Create New
          </Link>
        </div>
      </section>

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />

          <div className="flex-1">
            <p className="font-semibold">Dashboard could not be loaded</p>
            <p className="mt-1">{error}</p>
          </div>

          <button
            type="button"
            onClick={loadDashboard}
            className="shrink-0 font-semibold hover:text-red-900"
          >
            Retry
          </button>
        </div>
      )}

      {!error && (
        <>
          {/* Statistics */}
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <article
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="flex items-start justify-between">
                    <div className={`rounded-xl p-3 ${stat.iconStyle}`}>
                      <Icon size={21} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h2 className="mt-2 break-words text-2xl font-bold tracking-tight text-slate-900">
                    {isLoading ? '—' : stat.value}
                  </h2>

                  <p className="mt-2 text-xs text-slate-400">
                    {isLoading ? 'Loading data...' : stat.description}
                  </p>
                </article>
              );
            })}
          </section>

          {/* Projects and task summary */}
          <section className="grid gap-6 xl:grid-cols-3">
            {/* Recent projects */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-slate-900">
                    Recent Projects
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    Track progress across your projects.
                  </p>
                </div>

                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700"
                >
                  View all
                  <ArrowUpRight size={15} />
                </Link>
              </div>

              {isLoading ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <RefreshCw
                    size={23}
                    className="animate-spin text-blue-600"
                  />
                  <p className="mt-3 text-sm text-slate-500">
                    Loading projects...
                  </p>
                </div>
              ) : recentProjects.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-14 text-center">
                  <FolderKanban size={30} className="text-slate-300" />

                  <h3 className="mt-3 text-sm font-semibold text-slate-800">
                    No projects yet
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Create your first project to see it here.
                  </p>

                  <Link
                    to="/projects"
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Go to projects
                  </Link>
                </div>
              ) : (
                <div className="mt-6 overflow-x-auto">
                  <table className="w-full min-w-[540px] text-left">
                    <thead>
                      <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wider text-slate-400">
                        <th className="pb-4">Project</th>
                        <th className="pb-4">Progress</th>
                        <th className="pb-4">Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {recentProjects.map((project) => {
                        const progress = getProjectProgress(project.id);

                        return (
                          <tr
                            key={project.id}
                            className="border-b border-slate-100 last:border-0"
                          >
                            <td className="py-5 pr-4">
                              <p className="text-sm font-semibold text-slate-800">
                                {project.name}
                              </p>

                              <p className="mt-1 text-xs text-slate-400">
                                {getClientName(project.clientId)}
                              </p>
                            </td>

                            <td className="w-1/3 py-5 pr-5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="font-semibold text-slate-700">
                                  {progress}%
                                </span>
                              </div>

                              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-100">
                                <div
                                  className="h-full rounded-full bg-blue-600 transition-all"
                                  style={{ width: `${progress}%` }}
                                />
                              </div>
                            </td>

                            <td className="py-5">
                              <span
                                className={`whitespace-nowrap rounded-full px-2.5 py-1.5 text-xs font-semibold ${
                                  statusStyles[project.status] ||
                                  'bg-slate-100 text-slate-600'
                                }`}
                              >
                                {formatStatus(project.status)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Task summary */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <h2 className="font-bold text-slate-900">Task Summary</h2>

              <p className="mt-1 text-sm text-slate-500">
                Current task completion overview.
              </p>

              {isLoading ? (
                <div className="flex h-64 flex-col items-center justify-center">
                  <RefreshCw
                    size={23}
                    className="animate-spin text-blue-600"
                  />
                  <p className="mt-3 text-sm text-slate-500">
                    Loading tasks...
                  </p>
                </div>
              ) : tasks.length === 0 ? (
                <div className="flex h-64 flex-col items-center justify-center text-center">
                  <CheckSquare size={30} className="text-slate-300" />

                  <h3 className="mt-3 text-sm font-semibold text-slate-800">
                    No tasks yet
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Create tasks to track your team's progress.
                  </p>

                  <Link
                    to="/tasks"
                    className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700"
                  >
                    Go to tasks
                  </Link>
                </div>
              ) : (
                <>
                  <div className="mt-8 flex items-center justify-center">
                    <div
                      className="relative flex h-44 w-44 items-center justify-center rounded-full"
                      style={{
                        background: `conic-gradient(#2563eb 0% ${completionPercentage}%, #e2e8f0 ${completionPercentage}% 100%)`,
                      }}
                      role="img"
                      aria-label={`${completionPercentage}% of tasks completed`}
                    >
                      <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
                        <span className="text-3xl font-bold text-slate-900">
                          {completionPercentage}%
                        </span>

                        <span className="text-xs text-slate-500">
                          Completed
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
                        Completed
                      </div>

                      <span className="font-semibold text-slate-800">
                        {completedTasks}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-slate-600">
                        <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
                        Remaining
                      </div>

                      <span className="font-semibold text-slate-800">
                        {remainingTasks}
                      </span>
                    </div>

                    <div className="border-t border-slate-100 pt-4">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500">
                          Total tasks
                        </span>

                        <span className="font-bold text-slate-900">
                          {tasks.length}
                        </span>
                      </div>
                    </div>

                    <Link
                      to="/tasks"
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <CheckSquare size={16} />
                      View all tasks
                    </Link>
                  </div>
                </>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}

export default Dashboard;
