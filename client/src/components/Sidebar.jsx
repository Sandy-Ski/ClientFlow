
import { useEffect, useRef } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';

import {
  LayoutDashboard,
  Users,
  FolderKanban,
  CheckSquare,
  ChartNoAxesCombined,
  Settings,
  Layers,
  X,
  LogOut,
  UserRound,
  UserCog,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const navigation = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Clients', path: '/clients', icon: Users },
  { name: 'Projects', path: '/projects', icon: FolderKanban },
  { name: 'Tasks', path: '/tasks', icon: CheckSquare },
  { name: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
];

function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const visibleNavigation = [
  ...navigation,
  ...(user?.role === 'admin'
    ? [
        {
          name: 'Users',
          path: '/users',
          icon: UserCog,
        },
      ]
    : []),
];
  const navigate = useNavigate();

  const sidebarRef = useRef(null);
  const previousFocusRef = useRef(null);

  // Manage keyboard focus while the mobile drawer is open.
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;

    const sidebar = sidebarRef.current;

    const getFocusableElements = () => {
      if (!sidebar) return [];

      return Array.from(
        sidebar.querySelectorAll(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.getClientRects().length > 0);
    };

    // Move focus into the drawer.
    const closeButton = sidebar?.querySelector(
      '[data-drawer-autofocus]'
    );

    closeButton?.focus();

    const handleFocusTrap = (event) => {
      if (event.key !== 'Tab') return;

      const focusableElements = getFocusableElements();

      if (focusableElements.length === 0) {
        event.preventDefault();
        sidebar?.focus();
        return;
      }

      const firstElement = focusableElements[0];
      const lastElement = focusableElements[focusableElements.length - 1];

      if (event.shiftKey) {
        if (
          document.activeElement === firstElement ||
          !sidebar?.contains(document.activeElement)
        ) {
          event.preventDefault();
          lastElement.focus();
        }
      } else {
        if (
          document.activeElement === lastElement ||
          !sidebar?.contains(document.activeElement)
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleFocusTrap);

    return () => {
      document.removeEventListener('keydown', handleFocusTrap);

      if (previousFocusRef.current?.isConnected) {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen]);

  const handleLogout = () => {
    logout();
    onClose();
    navigate('/login', { replace: true });
  };

  const initials = user?.name
    ? user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join('')
        .toUpperCase()
    : 'U';

  const linkClass = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
      isActive
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-950/30'
        : 'text-slate-400 hover:bg-slate-800 hover:text-white'
    }`;

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation overlay"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        ref={sidebarRef}
        id="mobile-navigation"
        tabIndex={-1}
        role={isOpen ? 'dialog' : undefined}
        aria-modal={isOpen ? 'true' : undefined}
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-[#111827] text-slate-300 transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex h-20 items-center justify-between border-b border-slate-800 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-900/30">
              <Layers size={22} />
            </div>

            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                ClientFlow
              </h1>
              <p className="text-xs text-slate-500">
                Management workspace
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            data-drawer-autofocus
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 lg:hidden"
          >
            <X size={19} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
            Workspace
          </p>

          <nav aria-label="Workspace navigation" className="space-y-1">
            {visibleNavigation.map(({ name, path, icon: Icon }) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                onClick={onClose}
                className={linkClass}
              >
                <Icon size={19} strokeWidth={1.9} />
                {name}
              </NavLink>
            ))}
          </nav>

          <p className="mb-4 mt-10 px-3 text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-500">
            Preferences
          </p>

          <NavLink
            to="/settings"
            onClick={onClose}
            className={linkClass}
          >
            <Settings size={19} strokeWidth={1.9} />
            Settings
          </NavLink>
        </div>

        {/* User account and logout */}
        <div className="border-t border-slate-800 p-4">
          <div className="rounded-xl bg-slate-800/70 p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-sm font-semibold text-blue-300">
                {initials || <UserRound size={18} />}
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-white">
                  {user?.name || 'User'}
                </p>
                <p className="text-xs capitalize text-slate-400">
                  {user?.role || 'Member'} account
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-400 transition hover:bg-red-500/10 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <LogOut size={17} />
              Log out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
