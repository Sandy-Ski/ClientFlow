
import { useEffect, useRef, useState } from 'react';
import { X, FolderKanban } from 'lucide-react';

const initialForm = {
  clientId: '',
  name: '',
  description: '',
  status: 'planning',
  startDate: '',
  dueDate: '',
  budget: '0',
};

function ProjectModal({
  isOpen,
  onClose,
  onSubmit,
  project = null,
  clients = [],
  isSubmitting = false,
}) {
  const [formData, setFormData] = useState(initialForm);
  const [error, setError] = useState('');

  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isEditing = Boolean(project);

  useEffect(() => {
    if (!isOpen) return;

    if (project) {
      setFormData({
        clientId: String(project.clientId ?? ''),
        name: project.name ?? '',
        description: project.description ?? '',
        status: project.status ?? 'planning',
        startDate: project.startDate
          ? String(project.startDate).slice(0, 10)
          : '',
        dueDate: project.dueDate
          ? String(project.dueDate).slice(0, 10)
          : '',
        budget: String(project.budget ?? 0),
      });
    } else {
      setFormData(initialForm);
    }

    setError('');
  }, [isOpen, project]);

  // Manage focus, keyboard navigation and background scrolling.
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;

    // Focus the first available form field.
    const firstInput = dialog?.querySelector(
      'select:not([disabled]), input:not([disabled]), textarea:not([disabled])'
    );
    firstInput?.focus();

    const getFocusableElements = () => {
      if (!dialog) return [];

      return Array.from(
        dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.getClientRects().length > 0);
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        if (!isSubmitting) {
          event.preventDefault();
          onClose();
        }
        return;
      }

      if (event.key !== 'Tab') return;

      const focusableElements = getFocusableElements();

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog?.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey) {
        if (
          document.activeElement === firstElement ||
          !dialog?.contains(document.activeElement)
        ) {
          event.preventDefault();
          lastElement.focus();
        }
      } else if (
        document.activeElement === lastElement ||
        !dialog?.contains(document.activeElement)
      ) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);

      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, isSubmitting, onClose]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const name = formData.name.trim();
    const budget = Number(formData.budget);

    if (!formData.clientId) {
      setError('Please select a client.');
      return;
    }

    if (!name) {
      setError('Project name is required.');
      return;
    }

    if (formData.startDate && formData.dueDate) {
      if (formData.dueDate < formData.startDate) {
        setError('Due date cannot be earlier than the start date.');
        return;
      }
    }

    if (!Number.isFinite(budget) || budget < 0) {
      setError('Please enter a valid non-negative budget.');
      return;
    }

    onSubmit({
      clientId: Number(formData.clientId),
      name,
      description: formData.description.trim(),
      status: formData.status,
      startDate: formData.startDate || null,
      dueDate: formData.dueDate || null,
      budget,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isSubmitting) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-modal-title"
        aria-describedby="project-modal-description"
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <FolderKanban size={21} />
            </div>

            <div>
              <h2
                id="project-modal-title"
                className="text-lg font-bold text-slate-900"
              >
                {isEditing ? 'Edit project' : 'Create new project'}
              </h2>
              <p
                id="project-modal-description"
                className="mt-0.5 text-sm text-slate-500"
              >
                {isEditing
                  ? 'Update your project details.'
                  : 'Add a new project to your workspace.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 px-6 py-6">
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="project-client"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Client <span className="text-red-500">*</span>
            </label>

            <select
              id="project-client"
              name="clientId"
              value={formData.clientId}
              onChange={handleChange}
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">Select a client</option>

              {clients.map((client) => (
                <option key={client.id} value={client.id}>
                  {client.name}
                  {client.company ? ` — ${client.company}` : ''}
                </option>
              ))}
            </select>

            {clients.length === 0 && (
              <p className="mt-2 text-xs text-amber-600">
                No clients available. Add a client before creating a project.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="project-name"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Project name <span className="text-red-500">*</span>
            </label>

            <input
              id="project-name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Website Development"
              maxLength={150}
              required
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="project-description"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Description
            </label>

            <textarea
              id="project-description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe the project objectives and scope..."
              rows={3}
              maxLength={2000}
              disabled={isSubmitting}
              className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label
              htmlFor="project-status"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Project status
            </label>

            <select
              id="project-status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              disabled={isSubmitting}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="planning">Planning</option>
              <option value="in_progress">In progress</option>
              <option value="completed">Completed</option>
              <option value="on_hold">On hold</option>
            </select>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="project-start-date"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Start date
              </label>

              <input
                id="project-start-date"
                name="startDate"
                type="date"
                value={formData.startDate}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="project-due-date"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Due date
              </label>

              <input
                id="project-due-date"
                name="dueDate"
                type="date"
                min={formData.startDate || undefined}
                value={formData.dueDate}
                onChange={handleChange}
                disabled={isSubmitting}
                className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="project-budget"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Project budget (₹)
            </label>

            <input
              id="project-budget"
              name="budget"
              type="number"
              min="0"
              step="0.01"
              value={formData.budget}
              onChange={handleChange}
              disabled={isSubmitting}
              placeholder="25000"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSubmitting || clients.length === 0}
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save changes'
                  : 'Create project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ProjectModal;
