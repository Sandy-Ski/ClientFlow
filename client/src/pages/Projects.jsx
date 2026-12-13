
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  FolderKanban,
  Plus,
  CalendarDays,
  IndianRupee,
  Pencil,
  Trash2,
  Users,
  AlertCircle,
  RefreshCw,
  BriefcaseBusiness,
  AlertTriangle,
  LoaderCircle,
  X,
} from 'lucide-react';

import PageHeader from '../components/PageHeader';
import StatCard from '../components/StatCard';
import SearchInput from '../components/SearchInput';
import StatusBadge from '../components/StatusBadge';
import ProjectModal from '../components/ProjectModal';

import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
} from '../services/projectService';

import { getClients } from '../services/clientService';
import { useAuth } from '../context/AuthContext';

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  { value: 'planning', label: 'Planning' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'on_hold', label: 'On hold' },
];

const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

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

function Projects() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [projects, setProjects] = useState([]);
  const [clients, setClients] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);

  const [projectToDelete, setProjectToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError('');

    try {
      const [projectResponse, clientResponse] = await Promise.all([
        getProjects(),
        getClients(),
      ]);

      setProjects(projectResponse.data || []);
      setClients(clientResponse.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load projects. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProjects = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesSearch =
        !query ||
        project.name?.toLowerCase().includes(query) ||
        project.description?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === 'all' || project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [projects, searchTerm, statusFilter]);

  const totalBudget = projects.reduce(
    (total, project) => total + (Number(project.budget) || 0),
    0
  );

  const activeProjects = projects.filter(
    (project) => project.status === 'in_progress'
  ).length;

  const completedProjects = projects.filter(
    (project) => project.status === 'completed'
  ).length;

  const openCreateModal = () => {
    setSelectedProject(null);
    setIsModalOpen(true);
  };

  const openEditModal = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setSelectedProject(null);
  };

  const handleSaveProject = async (projectData) => {
    setIsSaving(true);
    setError('');

    try {
      if (selectedProject) {
        await updateProject(selectedProject.id, projectData);
      } else {
        await createProject(projectData);
      }

      setIsModalOpen(false);
      setSelectedProject(null);
      await loadData();
    } catch (err) {
      setError(err.message || 'Unable to save project. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteProject = (project) => {
  setProjectToDelete(project);
};

const closeDeleteModal = () => {
  if (isDeleting) return;

  setProjectToDelete(null);
};

const confirmDeleteProject = async () => {
  if (!projectToDelete) return;

  setError('');
  setIsDeleting(true);

  try {
    await deleteProject(projectToDelete.id);
    setProjectToDelete(null);
    await loadData();
  } catch (err) {
    setError(err.message || 'Unable to delete project. Please try again.');
  } finally {
    setIsDeleting(false);
  }
};
  const getClientName = (clientId) => {
    const client = clients.find(
      (item) => Number(item.id) === Number(clientId)
    );

    return client?.name || 'Unknown client';
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Projects"
        description="Manage your projects, budgets, timelines, and client work."
        actionLabel="New project"
        onAction={openCreateModal}
      />

      {/* Project statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total projects"
          value={isLoading ? '—' : projects.length}
          description="Projects in your workspace"
          icon={FolderKanban}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="In progress"
          value={isLoading ? '—' : activeProjects}
          description="Currently active projects"
          icon={BriefcaseBusiness}
          iconStyle="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Completed"
          value={isLoading ? '—' : completedProjects}
          description="Successfully completed"
          icon={CalendarDays}
          iconStyle="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Total budget"
          value={isLoading ? '—' : formatCurrency(totalBudget)}
          description="Combined project budgets"
          icon={IndianRupee}
          iconStyle="bg-violet-50 text-violet-600"
        />
      </div>

      {/* Project list */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              All projects
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {filteredProjects.length} of {projects.length} projects
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search projects..."
            />

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter projects by status"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={loadData}
              disabled={isLoading}
              aria-label="Refresh projects"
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
              Loading your projects...
            </p>
          </div>
        ) : projects.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
              <FolderKanban size={26} />
            </div>

            <h3 className="mt-4 text-base font-bold text-slate-900">
              No projects yet
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-500">
              Create your first project to start organizing work for your
              clients.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              <Plus size={17} />
              Create project
            </button>
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Try another search..."
            />

            <p className="mt-4 text-sm text-slate-500">
              No projects match your current search or filter.
            </p>

            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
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
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-6 py-4">Project</th>
                    <th className="px-6 py-4">Client</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4">Due date</th>
                    <th className="px-6 py-4">Budget</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredProjects.map((project) => (
                    <tr
                      key={project.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <FolderKanban size={19} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900">
                              {project.name}
                            </p>
                            <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                              {project.description || 'No description'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Users size={15} className="text-slate-400" />
                          {getClientName(project.clientId)}
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <StatusBadge status={project.status} />
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-600">
                        {formatDate(project.dueDate)}
                      </td>

                      <td className="px-6 py-4 text-sm font-semibold text-slate-800">
                        {formatCurrency(project.budget)}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(project)}
                            aria-label={`Edit ${project.name}`}
                            className="rounded-lg p-2 text-slate-400 transition hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={17} />
                          </button>

                          {isAdmin && (
                            <button
                              type="button"
                              onClick={() => handleDeleteProject(project)}
                              aria-label={`Delete ${project.name}`}
                              className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="grid grid-cols-1 gap-4 p-4 md:hidden">
              {filteredProjects.map((project) => (
                <article
                  key={project.id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <FolderKanban size={19} />
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {project.name}
                        </h3>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {getClientName(project.clientId)}
                        </p>
                      </div>
                    </div>

                    <StatusBadge status={project.status} />
                  </div>

                  {project.description && (
                    <p className="mt-4 line-clamp-2 text-sm text-slate-500">
                      {project.description}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">Due date</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {formatDate(project.dueDate)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Budget</p>
                      <p className="mt-1 text-sm font-semibold text-slate-800">
                        {formatCurrency(project.budget)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                    <button
                      type="button"
                      onClick={() => openEditModal(project)}
                      className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-blue-600 hover:bg-blue-50"
                    >
                      <Pencil size={15} />
                      Edit
                    </button>

                    {isAdmin && (
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(project)}
                        className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </section>


      {/* Delete Project Confirmation Modal */}
      {projectToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteModal();
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-project-title"
            aria-describedby="delete-project-description"
            className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            {/* Modal header */}
            <div className="flex items-start justify-between p-6 pb-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <AlertTriangle size={23} />
                </div>

                <div>
                  <h2
                    id="delete-project-title"
                    className="text-lg font-bold text-slate-900"
                  >
                    Delete project?
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={isDeleting}
                aria-label="Close confirmation modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* Modal content */}
            <div className="px-6 pb-6">
              <div className="rounded-xl border border-red-100 bg-red-50/70 p-4">
                <p
                  id="delete-project-description"
                  className="text-sm leading-6 text-slate-600"
                >
                  Are you sure you want to permanently delete{' '}
                  <span className="font-semibold text-slate-900">
                    "{projectToDelete.name}"
                  </span>
                  ?
                </p>

                <div className="mt-3 flex items-start gap-2">
                  <AlertCircle
                    size={16}
                    className="mt-0.5 shrink-0 text-red-600"
                  />

                  <p className="text-xs leading-5 text-red-700">
                    All tasks associated with this project will also be
                    permanently deleted.
                  </p>
                </div>
              </div>

              {/* Modal actions */}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                  className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={confirmDeleteProject}
                  disabled={isDeleting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? (
                    <>
                      <LoaderCircle size={16} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Delete project
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      <ProjectModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSaveProject}
        project={selectedProject}
        clients={clients}
        isSubmitting={isSaving}
      />
    </div>
  );
}

export default Projects;
