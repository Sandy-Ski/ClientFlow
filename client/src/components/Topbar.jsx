
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  ChevronDown,
  Settings,
  LogOut,
  X,
  LoaderCircle,
  AlertTriangle,
} from 'lucide-react';

import GlobalSearch from './GlobalSearch';
import NotificationBell from './NotificationBell';
import { useAuth } from '../context/AuthContext';

function Topbar({ onMenuClick, sidebarOpen }) {
  const [accountOpen, setAccountOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const accountRef = useRef(null);
  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const userName = user?.name || 'My Account';
  const userEmail = user?.email || '';
  const userRole = user?.role || 'member';

  const initials =
    userName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'CF';

  // Close account dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    if (!accountOpen) return;

    const handleOutsideClick = (event) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(event.target)
      ) {
        setAccountOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setAccountOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountOpen]);

  // Close logout modal when Escape is pressed.
  useEffect(() => {
    if (!logoutModalOpen || isLoggingOut) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setLogoutModalOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [logoutModalOpen, isLoggingOut]);

  // Navigate to account settings.
  const handleSettings = () => {
    setAccountOpen(false);
    navigate('/settings');
  };

  // Open confirmation modal only.
  const handleLogoutClick = () => {
    console.log('[ClientFlow] Sign out clicked');

    setAccountOpen(false);
    setLogoutModalOpen(true);
  };

  // Cancel logout.
  const handleCancelLogout = () => {
    if (isLoggingOut) return;

    setLogoutModalOpen(false);
  };

  // Perform logout only after confirmation.
  const handleConfirmLogout = async () => {
    console.log('[ClientFlow] Logout confirmed');

    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      await logout();
    } catch (error) {
      console.error('[ClientFlow] Logout error:', error);
    } finally {
      navigate('/login', { replace: true });
    }
  };

  return (
    <>
      <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">

        {/* Left section */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label={sidebarOpen ? 'Navigation is open' : 'Open navigation'}
            aria-expanded={sidebarOpen}
            aria-controls="mobile-navigation"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
          >
            <Menu size={22} />
          </button>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              Workspace
            </p>

            <p className="hidden text-xs text-slate-500 sm:block">
              Manage your business efficiently
            </p>
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2 sm:gap-4">

          {/* Global Search */}
          <GlobalSearch />

          {/* Notifications */}
          <NotificationBell />

          <div className="h-8 w-px bg-slate-200" />

          {/* Account dropdown */}
          <div ref={accountRef} className="relative">
            <button
              type="button"
              onClick={() => setAccountOpen((previous) => !previous)}
              aria-label="My account"
              aria-haspopup="menu"
              aria-expanded={accountOpen}
              aria-controls="account-dropdown"
              className="flex items-center gap-2 rounded-xl p-1.5 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                {initials}
              </div>

              <div className="hidden text-left sm:block">
                <p className="max-w-36 truncate text-sm font-semibold text-slate-800">
                  {userName}
                </p>

                <p className="text-xs capitalize text-slate-500">
                  {userRole}
                </p>
              </div>

              <ChevronDown
                size={16}
                className={`hidden text-slate-400 transition-transform sm:block ${
                  accountOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {accountOpen && (
              <div
                id="account-dropdown"
                role="menu"
                aria-label="Account menu"
                className="absolute right-0 top-full z-50 mt-3 w-64 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
              >
                {/* User information */}
                <div className="border-b border-slate-100 px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                      {initials}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-900">
                        {userName}
                      </p>

                      <p className="truncate text-xs text-slate-500">
                        {userEmail}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium capitalize text-blue-700">
                      {userRole}
                    </span>
                  </div>
                </div>

                {/* Menu actions */}
                <div className="p-2">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSettings}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <Settings size={17} className="text-slate-400" />
                    Account settings
                  </button>

                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogoutClick}
                    className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                  >
                    <LogOut size={17} />
                    Sign out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Logout confirmation modal */}
      {logoutModalOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 px-4 py-6 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (
              event.target === event.currentTarget &&
              !isLoggingOut
            ) {
              setLogoutModalOpen(false);
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            aria-describedby="logout-description"
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
          >
            {/* Modal header */}
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <AlertTriangle size={24} />
              </div>

              <button
                type="button"
                onClick={handleCancelLogout}
                disabled={isLoggingOut}
                aria-label="Close confirmation"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            {/* Modal content */}
            <div className="mt-5">
              <h2
                id="logout-title"
                className="text-xl font-semibold tracking-tight text-slate-900"
              >
                Sign out of ClientFlow?
              </h2>

              <p
                id="logout-description"
                className="mt-2 text-sm leading-6 text-slate-500"
              >
                Are you sure you want to sign out? Your current session
                will be ended, and you'll need to sign in again to
                access your workspace.
              </p>
            </div>

            {/* Modal actions */}
            <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={handleCancelLogout}
                disabled={isLoggingOut}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmLogout}
                disabled={isLoggingOut}
                className="flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoggingOut && (
                  <LoaderCircle size={17} className="animate-spin" />
                )}

                {isLoggingOut ? 'Signing out...' : 'Yes, sign out'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default Topbar;
