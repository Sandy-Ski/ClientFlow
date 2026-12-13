
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  CheckCheck,
  Trash2,
  Circle,
  FolderKanban,
  ListTodo,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react';

import {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification,
} from '../services/notificationService';

const getNotificationIcon = (type) => {
  if (type.startsWith('project_')) return FolderKanban;
  if (type.startsWith('task_')) return ListTodo;
  return AlertCircle;
};

const formatNotificationDate = (date) => {
  if (!date) return '';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return '';

  return parsedDate.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
};

const NotificationBell = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [actionId, setActionId] = useState(null);
  const dropdownRef = useRef(null);

  const fetchNotifications = useCallback(async () => {
    try {
      const response = await getNotifications(20, 0);

      setNotifications(response.data || []);
      setUnreadCount(response.unreadCount || 0);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to load notifications.');
    }
  }, []);

  // Initial fetch and periodic refresh
  // Initial fetch, automatic refresh, and browser focus refresh
useEffect(() => {
  fetchNotifications();

  // Check for new notifications every 10 seconds.
  const intervalId = setInterval(() => {
    if (document.visibilityState === 'visible') {
      fetchNotifications();
    }
  }, 10000);

  // Refresh when the user returns to the browser tab.
  const handleVisibilityChange = () => {
    if (document.visibilityState === 'visible') {
      fetchNotifications();
    }
  };

  // Refresh when the browser window gets focus.
  const handleWindowFocus = () => {
    fetchNotifications();
  };

  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleWindowFocus);

  return () => {
    clearInterval(intervalId);
    document.removeEventListener('visibilitychange', handleVisibilityChange);
    window.removeEventListener('focus', handleWindowFocus);
  };
}, [fetchNotifications]);
  // Refresh when dropdown opens
  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);

      fetchNotifications().finally(() => {
        setIsLoading(false);
      });
    }
  }, [isOpen, fetchNotifications]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, []);

  const handleMarkAsRead = async (notification) => {
    if (notification.isRead) return;

    setActionId(notification.id);

    try {
      await markNotificationAsRead(notification.id);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notification.id
            ? { ...item, isRead: true }
            : item
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch (err) {
      setError(err.message || 'Unable to update notification.');
    } finally {
      setActionId(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    setActionId('all');

    try {
      await markAllNotificationsAsRead();

      setNotifications((current) =>
        current.map((item) => ({ ...item, isRead: true }))
      );

      setUnreadCount(0);
      setError('');
    } catch (err) {
      setError(err.message || 'Unable to update notifications.');
    } finally {
      setActionId(null);
    }
  };

  const handleDelete = async (notificationId) => {
    setActionId(notificationId);

    try {
      await deleteNotification(notificationId);

      const deletedNotification = notifications.find(
        (item) => item.id === notificationId
      );

      setNotifications((current) =>
        current.filter((item) => item.id !== notificationId)
      );

      if (deletedNotification && !deletedNotification.isRead) {
        setUnreadCount((current) => Math.max(0, current - 1));
      }

      setError('');
    } catch (err) {
      setError(err.message || 'Unable to delete notification.');
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ''}`}
        aria-expanded={isOpen}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <Bell size={20} />

        {unreadCount > 0 && (
          <span className="absolute right-1 top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-12 z-[100] w-[min(380px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl"
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Notifications
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                {unreadCount} unread notifications
              </p>
            </div>

            <button
              type="button"
              onClick={handleMarkAllAsRead}
              disabled={unreadCount === 0 || actionId === 'all'}
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckCheck size={15} />
              Mark all read
            </button>
          </div>

          {/* Notification list */}
          <div className="max-h-[420px] overflow-y-auto">
            {isLoading && notifications.length === 0 ? (
              <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
                <LoaderCircle size={18} className="animate-spin" />
                Loading notifications...
              </div>
            ) : error && notifications.length === 0 ? (
              <div className="px-5 py-10 text-center">
                <p className="text-sm text-red-600">{error}</p>
                <button
                  type="button"
                  onClick={fetchNotifications}
                  className="mt-3 text-sm font-medium text-blue-600 hover:underline"
                >
                  Try again
                </button>
              </div>
            ) : notifications.length === 0 ? (
              <div className="px-5 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                  <Bell size={22} />
                </div>
                <p className="mt-3 text-sm font-semibold text-slate-800">
                  You're all caught up!
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  New notifications will appear here.
                </p>
              </div>
            ) : (
              notifications.map((notification) => {
                const NotificationIcon = getNotificationIcon(
                  notification.type
                );

                return (
                  <div
                    key={notification.id}
                    className={`group flex gap-3 border-b border-slate-100 px-4 py-4 transition hover:bg-slate-50 ${
                      !notification.isRead ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                      <NotificationIcon size={17} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm font-semibold text-slate-800">
                          {notification.title}
                        </p>

                        {!notification.isRead && (
                          <Circle
                            size={8}
                            fill="currentColor"
                            className="mt-1 shrink-0 text-blue-600"
                          />
                        )}
                      </div>

                      <p className="mt-1 text-xs leading-5 text-slate-600">
                        {notification.message}
                      </p>

                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          {formatNotificationDate(notification.createdAt)}
                        </span>

                        <div className="flex items-center gap-2">
                          {!notification.isRead && (
                            <button
                              type="button"
                              disabled={actionId === notification.id}
                              onClick={() => handleMarkAsRead(notification)}
                              className="text-[11px] font-medium text-blue-600 hover:underline disabled:opacity-50"
                            >
                              Mark read
                            </button>
                          )}

                          <button
                            type="button"
                            aria-label="Delete notification"
                            disabled={actionId === notification.id}
                            onClick={() => handleDelete(notification.id)}
                            className="rounded-md p-1 text-slate-400 opacity-100 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-40 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {error && notifications.length > 0 && (
            <p role="alert" className="border-t border-red-100 px-4 py-2 text-xs text-red-600">
              {error}
            </p>
          )}

          {/* Footer */}
          <div className="border-t border-slate-100 px-4 py-3 text-center">
            <p className="text-[11px] text-slate-400">
              Showing your 20 most recent notifications
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
