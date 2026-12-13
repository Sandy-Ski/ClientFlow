
import { useEffect, useRef, useState } from 'react';
import { X, Building2, User, Mail, Phone } from 'lucide-react';

const initialFormData = {
  name: '',
  email: '',
  company: '',
  phone: '',
  status: 'active',
};

function ClientModal({
  isOpen,
  onClose,
  onSubmit,
  client = null,
}) {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});

  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  const isEditing = Boolean(client);

  useEffect(() => {
    if (!isOpen) return;

    setFormData(
      client
        ? {
            name: client.name || '',
            email: client.email || '',
            company: client.company || '',
            phone: client.phone || '',
            status: client.status || 'active',
          }
        : initialFormData
    );

    setErrors({});
  }, [isOpen, client]);

  // Manage focus, keyboard navigation and background scrolling.
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const dialog = dialogRef.current;

    // Focus the first form field when the modal opens.
    const firstInput = dialog?.querySelector('#client-name');
    firstInput?.focus();

    const getFocusableElements = () => {
      if (!dialog) return [];

      return Array.from(
        dialog.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) =>
          element.getClientRects().length > 0 &&
          element.getAttribute('aria-hidden') !== 'true'
      );
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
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

      // Return focus to the element that opened the modal.
      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: '',
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Client name is required.';
    } else if (formData.name.trim().length > 100) {
      newErrors.name = 'Name cannot exceed 100 characters.';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())
    ) {
      newErrors.email = 'Please enter a valid email address.';
    } else if (formData.email.trim().length > 255) {
      newErrors.email = 'Email cannot exceed 255 characters.';
    }

    if (!formData.company.trim()) {
      newErrors.company = 'Company name is required.';
    } else if (formData.company.trim().length > 150) {
      newErrors.company = 'Company name cannot exceed 150 characters.';
    }

    if (formData.phone.trim().length > 20) {
      newErrors.phone = 'Phone number cannot exceed 20 characters.';
    }

    if (!['active', 'inactive'].includes(formData.status)) {
      newErrors.status = 'Please select a valid status.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!validateForm()) return;

    onSubmit({
      name: formData.name.trim(),
      email: formData.email.trim(),
      company: formData.company.trim(),
      phone: formData.phone.trim(),
      status: formData.status,
    });
  };

  const inputClass = (field) =>
    `w-full rounded-xl border bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 ${
      errors[field] ? 'border-red-400' : 'border-slate-200'
    }`;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="client-modal-title"
        aria-describedby="client-modal-description"
        tabIndex={-1}
        className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl outline-none"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div>
            <h2
              id="client-modal-title"
              className="text-lg font-bold text-slate-900"
            >
              {isEditing ? 'Edit Client' : 'Add New Client'}
            </h2>

            <p
              id="client-modal-description"
              className="mt-1 text-sm text-slate-500"
            >
              {isEditing
                ? 'Update the client information below.'
                : 'Enter the details to add a new client.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="space-y-5 px-6 py-6">
            <div>
              <label
                htmlFor="client-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Client Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <User
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="client-name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter client name"
                  maxLength={100}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? 'client-name-error' : undefined}
                  className={inputClass('name')}
                />
              </div>

              {errors.name && (
                <p id="client-name-error" className="mt-1.5 text-xs text-red-600">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="client-email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email Address <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Mail
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="client-email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="client@example.com"
                  maxLength={255}
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'client-email-error' : undefined}
                  className={inputClass('email')}
                />
              </div>

              {errors.email && (
                <p id="client-email-error" className="mt-1.5 text-xs text-red-600">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="client-company"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Company Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Building2
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="client-company"
                  name="company"
                  type="text"
                  value={formData.company}
                  onChange={handleChange}
                  placeholder="Enter company name"
                  maxLength={150}
                  aria-invalid={Boolean(errors.company)}
                  aria-describedby={errors.company ? 'client-company-error' : undefined}
                  className={inputClass('company')}
                />
              </div>

              {errors.company && (
                <p id="client-company-error" className="mt-1.5 text-xs text-red-600">
                  {errors.company}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="client-phone"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Phone Number
              </label>

              <div className="relative">
                <Phone
                  size={17}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="client-phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                  maxLength={20}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'client-phone-error' : undefined}
                  className={inputClass('phone')}
                />
              </div>

              {errors.phone && (
                <p id="client-phone-error" className="mt-1.5 text-xs text-red-600">
                  {errors.phone}
                </p>
              )}
            </div>

            {isEditing && (
              <div>
                <label
                  htmlFor="client-status"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Client Status
                </label>

                <select
                  id="client-status"
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50 px-6 py-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
            >
              {isEditing ? 'Save Changes' : 'Add Client'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ClientModal;
