
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Clock3,
  CircleCheck,
  AlertCircle,
  RefreshCw,
  Pencil,
  Trash2,
  CalendarDays,
  FolderKanban,
  Plus,
} from 'lucide-react';

import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import SearchInput from '../components/SearchInput';
import StatusBadge from '../components/StatusBadge';
import TaskModal from '../components/TaskModal';

import {
  getTasks,
  createTask,
  updateTask,
  deleteTask,
} from '../services/taskService';

import { getProjects } from '../services/projectService';

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  { value: 'todo', label: 'Todo' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'review', label: 'Review' },
  { value: 'completed', label: 'Completed' },
];

const priorityOptions = [
  { value: 'all', label: 'All priorities' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

const formatDate = (date) => {
  if (!date) return 'Not set';

  const parsedDate = new Date(`${String(date).slice(0, 10)}T00:00:00`);

  if (Number.isNaN(parsedDate.getTime())) return 'Not set';

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getPriorityStyle = (priority) => {
  const styles = {
    low: 'bg-slate-100 text-slate-600',
    medium: 'bg-amber-50 text-amber-700',
    high: 'bg-red-50 text-red-700',
  };

  return styles[priority] || 'bg-slate-100 text-slate-600';
};

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [projects, setProjects] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
 
  const [taskToDelete, setTaskToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [taskResponse, projectResponse] = await Promise.all([
        getTasks(),
        getProjects(),
      ]);

      setTasks(taskResponse.data || []);
      setProjects(projectResponse.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load tasks. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredTasks = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return tasks.filter((task) => {
      const matchesSearch =
        !query ||
        task.title?.toLowerCase().includes(query) ||
        task.description?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' || task.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'all' || task.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [tasks, searchTerm, statusFilter, priorityFilter]);

  const todoTasks = tasks.filter((task) => task.status === 'todo').length;

  const inProgressTasks = tasks.filter(
    (task) => task.status === 'in_progress'
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === 'completed'
  ).length;

  const highPriorityTasks = tasks.filter(
    (task) => task.priority === 'high'
  ).length;

  const getProjectName = (projectId) => {
    const project = projects.find(
      (item) => Number(item.id) === Number(projectId)
    );

    return project?.name || 'Unknown project';
  };

  const openCreateModal = () => {
    setSelectedTask(null);
    setIsModalOpen(true);
  };

  const openEditModal = (task) => {
    setSelectedTask(task);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setSelectedTask(null);
  };

  const handleSaveTask = async (taskData) => {
    setIsSaving(true);
    setError('');

    try {
      if (selectedTask) {
        await updateTask(selectedTask.id, taskData);
      } else {
        await createTask(taskData);
      }

      setIsModalOpen(false);
      setSelectedTask(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to save task. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

    const handleDeleteTask = (task) => {
    setTaskToDelete(task);
  };

  const confirmDeleteTask = async () => {
    if (!taskToDelete) return;

    setError('');
    setIsDeleting(true);

    try {
      await deleteTask(taskToDelete.id);
      setTaskToDelete(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to delete task. Please try again.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Tasks"
        description="Organize your work, track progress, and manage task priorities."
        actionLabel="New task"
        onAction={openCreateModal}
      />

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total tasks"
          value={isLoading ? '—' : tasks.length}
          description="Tasks in your workspace"
          icon={CheckSquare}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="To do"
          value={isLoading ? '—' : todoTasks}
          description="Waiting to be started"
          icon={Clock3}
          iconStyle="bg-slate-100 text-slate-600"
        />

        <StatCard
          title="In progress"
          value={isLoading ? '—' : inProgressTasks}
          description="Currently being worked on"
          icon={RefreshCw}
          iconStyle="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Completed"
          value={isLoading ? '—' : completedTasks}
          description="Successfully completed"
          icon={CircleCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
        />
      </div>

      {/* Task list */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              All tasks
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredTasks.length} of {tasks.length} tasks
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search tasks..."
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter tasks by status"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={priorityFilter}
              onChange={(event) => setPriorityFilter(event.target.value)}
              aria-label="Filter tasks by priority"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {priorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadData}
              disabled={isLoading}
              aria-label="Refresh tasks"
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-3 py-2.5 text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={isLoading ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={18} className="mt-0.5 shrink-0" />

            <div className="flex-1">{error}</div>

            <button
              type="button"
              onClick={() => setError('')}
              className="font-semibold hover:text-red-900"
            >
              Dismiss
            </button>
          </div>
        )}

        {isLoading ? (
          <div className="flex flex-col items-center justify-center px-6 py-20">
            <RefreshCw size={25} className="animate-spin text-blue-600" />

            <p className="mt-4 text-sm text-slate-500">
              Loading your tasks...
            </p>
          </div>
        ) : tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <CheckSquare size={26} />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No tasks yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Create your first task to start tracking work within your projects.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={17} />
              Create task
            </button>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <p className="text-sm text-slate-500">
              No tasks match your current search or filters.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setPriorityFilter('all');
              }}
              className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[900px] text-left">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Task</th>
                    <th className="px-6 py-4">Project</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Priority</th>
                    <th className="px-6 py-4">Due date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredTasks.map((task) => (
                    <tr
                      key={task.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <CheckSquare size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {task.title}
                            </p>

                            <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                              {task.description || 'No description'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <FolderKanban
                            size={15}
                            className="text-slate-400"
                          />
                          {getProjectName(task.projectId)}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={task.status} />
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getPriorityStyle(task.priority)}`}
                        >
                          {task.priority || 'medium'}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(task.dueDate)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(task)}
                            aria-label={`Edit ${task.title}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteTask(task)}
                            aria-label={`Delete ${task.title}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
              {filteredTasks.map((task) => (
                <article
                  key={task.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <CheckSquare size={19} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {task.title}
                        </h3>

                        <p className="mt-1 truncate text-xs text-slate-500">
                          {getProjectName(task.projectId)}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={task.status} />
                  </div>

                  {task.description && (
                    <p className="mt-4 line-clamp-2 text-sm text-slate-500">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">Priority</p>

                      <span
                        className={`mt-1 inline-flex rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${getPriorityStyle(task.priority)}`}
                      >
                        {task.priority || 'medium'}
                      </span>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Due date</p>

                      <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-slate-700">
                        <CalendarDays size={14} className="text-slate-400" />
                        {formatDate(task.dueDate)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteTask(task)}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>

      {/* High priority summary */}
      {!isLoading && tasks.length > 0 && (
        <div className="flex items-center gap-3 rounded-xl border border-red-100 bg-red-50/60 p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-100 text-red-600">
            <AlertCircle size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              {highPriorityTasks} high-priority task
              {highPriorityTasks === 1 ? '' : 's'}
            </p>

            <p className="mt-0.5 text-xs text-slate-500">
              Keep an eye on tasks that need extra attention.
            </p>
          </div>
        </div>
      )}
       

       {taskToDelete && (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
    onClick={(event) => {
      if (event.target === event.currentTarget && !isDeleting) {
        setTaskToDelete(null);
      }
    }}
  >
    <div
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-task-title"
      aria-describedby="delete-task-description"
      className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
    >
      <div className="flex items-start gap-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
          <Trash2 size={23} />
        </div>

        <div>
          <h2
            id="delete-task-title"
            className="text-lg font-semibold text-slate-900"
          >
            Delete task?
          </h2>

          <p
            id="delete-task-description"
            className="mt-2 text-sm leading-6 text-slate-500"
          >
            Are you sure you want to delete{' '}
            <span className="font-semibold text-slate-700">
              "{taskToDelete.title}"
            </span>
            ? This action cannot be undone.
          </p>
        </div>
      </div>

      <div className="mt-7 flex justify-end gap-3">
        <button
          type="button"
          disabled={isDeleting}
          onClick={() => setTaskToDelete(null)}
          className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="button"
          disabled={isDeleting}
          onClick={confirmDeleteTask}
          className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isDeleting ? 'Deleting...' : 'Delete task'}
        </button>
      </div>
    </div>
  </div>
)}
      <TaskModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSaveTask}
        task={selectedTask}
        projects={projects}
        isSubmitting={isSaving}
      />
    </div>
  );
}

export default Tasks;
