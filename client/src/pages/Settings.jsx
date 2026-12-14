
import { useEffect, useState } from 'react';
import {
  UserRound,
  ShieldCheck,
  LockKeyhole,
  Mail,
  CalendarDays,
  Save,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { changePassword } from '../services/authService';

const inputClass =
  'w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10';

const labelClass = 'mb-2 block text-sm font-medium text-slate-700';

function Feedback({ message, type }) {
  if (!message) return null;

  const isSuccess = type === 'success';

  return (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-xl border p-3 text-sm ${
        isSuccess
          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
          : 'border-red-200 bg-red-50 text-red-700'
      }`}
    >
      {isSuccess ? (
        <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      )}
      <span>{message}</span>
    </div>
  );
}

// PasswordField is outside Settings to preserve input focus during re-renders.
function PasswordField({
  label,
  name,
  visibilityKey,
  value,
  visible,
  onChange,
  onToggle,
}) {
  return (
    <div>
      <label htmlFor={name} className={labelClass}>
        {label}
      </label>

      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          className={`${inputClass} pr-12`}
          autoComplete="new-password"
          maxLength={72}
        />

        <button
          type="button"
          onClick={() => onToggle(visibilityKey)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
        >
          {visible ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
}

function Settings() {
  const { user, updateUser } = useAuth();

  const [profile, setProfile] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });

  const [profileSaving, setProfileSaving] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState({
    message: '',
    type: '',
  });

  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState({
    message: '',
    type: '',
  });

  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  useEffect(() => {
    setProfile({
      name: user?.name || '',
      email: user?.email || '',
    });
  }, [user]);

  const handleProfileChange = (event) => {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setProfileFeedback({ message: '', type: '' });
  };

  const handleProfileSubmit = async (event) => {
    event.preventDefault();
    setProfileFeedback({ message: '', type: '' });

    const name = profile.name.trim();
    const email = profile.email.trim();

    if (!name || !email) {
      setProfileFeedback({
        message: 'Name and email are required.',
        type: 'error',
      });
      return;
    }

    if (name.length > 100 || email.length > 254) {
      setProfileFeedback({
        message: 'Name or email exceeds the allowed length.',
        type: 'error',
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setProfileFeedback({
        message: 'Please enter a valid email address.',
        type: 'error',
      });
      return;
    }

    setProfileSaving(true);

    try {
      await updateUser({ name, email });

      setProfileFeedback({
        message: 'Your profile has been updated successfully.',
        type: 'success',
      });
    } catch (error) {
      setProfileFeedback({
        message: error.message || 'Unable to update your profile.',
        type: 'error',
      });
    } finally {
      setProfileSaving(false);
    }
  };

  const handlePasswordChange = (event) => {
    const { name, value } = event.target;

    setPasswords((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPasswordFeedback({ message: '', type: '' });
  };

  const togglePasswordVisibility = (field) => {
    setShowPasswords((previous) => ({
      ...previous,
      [field]: !previous[field],
    }));
  };

  const handlePasswordSubmit = async (event) => {
    event.preventDefault();
    setPasswordFeedback({ message: '', type: '' });

    const { currentPassword, newPassword, confirmPassword } = passwords;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordFeedback({
        message: 'Please complete all password fields.',
        type: 'error',
      });
      return;
    }

    if (newPassword.length < 8) {
      setPasswordFeedback({
        message: 'Your new password must contain at least 8 characters.',
        type: 'error',
      });
      return;
    }

    if (newPassword.length > 72) {
      setPasswordFeedback({
        message: 'Your new password must not exceed 72 characters.',
        type: 'error',
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordFeedback({
        message: 'New password and confirmation do not match.',
        type: 'error',
      });
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordFeedback({
        message: 'Your new password must differ from the current password.',
        type: 'error',
      });
      return;
    }

    setPasswordSaving(true);

    try {
      const response = await changePassword({
        currentPassword,
        newPassword,
      });

      setPasswords({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });

      setPasswordFeedback({
        message: response.message || 'Password changed successfully.',
        type: 'success',
      });
    } catch (error) {
      setPasswordFeedback({
        message: error.message || 'Unable to change your password.',
        type: 'error',
      });
    } finally {
      setPasswordSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-7 pb-10">
      {/* Page heading */}
      <div>
        <p className="text-sm font-medium text-blue-600">Workspace</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
          Settings
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage your personal information and account security.
        </p>
      </div>

      {/* Account overview */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Account overview</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Your ClientFlow account information
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-5 px-6 py-5 sm:grid-cols-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Account ID
            </p>
            <p className="mt-2 font-semibold text-slate-800">
              #{user?.id ?? '—'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Account role
            </p>
            <p className="mt-2 font-semibold capitalize text-slate-800">
              {user?.role || '—'}
            </p>
          </div>

          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Account status
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span className="text-sm font-semibold text-emerald-700">
                Authenticated
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Profile settings */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-50 p-2.5 text-indigo-600">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Personal profile</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Update your name and email address.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-5 p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-name" className={labelClass}>
                Full name
              </label>
              <div className="relative">
                <UserRound
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="profile-name"
                  name="name"
                  type="text"
                  value={profile.name}
                  onChange={handleProfileChange}
                  className={`${inputClass} pl-11`}
                  placeholder="Your full name"
                  maxLength={100}
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="profile-email" className={labelClass}>
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  id="profile-email"
                  name="email"
                  type="email"
                  value={profile.email}
                  onChange={handleProfileChange}
                  className={`${inputClass} pl-11`}
                  placeholder="you@example.com"
                  maxLength={254}
                  required
                />
              </div>
            </div>
          </div>

          <Feedback
            message={profileFeedback.message}
            type={profileFeedback.type}
          />

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={profileSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {profileSaving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}
              {profileSaving ? 'Saving changes...' : 'Save profile'}
            </button>
          </div>
        </form>
      </section>

      {/* Security settings */}
      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-2.5 text-emerald-600">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-slate-900">Security</h2>
              <p className="mt-0.5 text-sm text-slate-500">
                Protect your account by keeping your password secure.
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-5 p-6">
          <div className="mb-1 flex items-center gap-2 text-sm font-medium text-slate-700">
            <LockKeyhole size={17} className="text-slate-400" />
            Change password
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <PasswordField
              label="Current password"
              name="currentPassword"
              visibilityKey="current"
              value={passwords.currentPassword}
              visible={showPasswords.current}
              onChange={handlePasswordChange}
              onToggle={togglePasswordVisibility}
            />

            <div className="hidden sm:block" />

            <PasswordField
              label="New password"
              name="newPassword"
              visibilityKey="new"
              value={passwords.newPassword}
              visible={showPasswords.new}
              onChange={handlePasswordChange}
              onToggle={togglePasswordVisibility}
            />

            <PasswordField
              label="Confirm new password"
              name="confirmPassword"
              visibilityKey="confirm"
              value={passwords.confirmPassword}
              visible={showPasswords.confirm}
              onChange={handlePasswordChange}
              onToggle={togglePasswordVisibility}
            />
          </div>

          <p className="text-xs text-slate-500">
            Use at least 8 characters. Your new password must be different
            from your current password.
          </p>

          <Feedback
            message={passwordFeedback.message}
            type={passwordFeedback.type}
          />

          <div className="flex justify-end border-t border-slate-100 pt-5">
            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {passwordSaving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <LockKeyhole size={17} />
              )}
              {passwordSaving ? 'Updating password...' : 'Update password'}
            </button>
          </div>
        </form>
      </section>

      {/* Security reminder */}
      <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <CalendarDays size={18} className="mt-0.5 shrink-0 text-slate-400" />
        <p className="text-xs leading-5 text-slate-500">
          Your account information is managed securely by ClientFlow. Never
          share your password or authentication credentials with anyone.
        </p>
      </div>
    </div>
  );
}

export default Settings;
