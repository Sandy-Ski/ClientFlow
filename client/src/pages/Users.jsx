
import { useCallback, useEffect, useState } from "react";
import {
  Users as UsersIcon,
  UserCheck,
  UserX,
  ShieldCheck,
  Search,
  RefreshCw,
  LoaderCircle,
  CircleAlert,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  X,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import { useAuth } from "../context/AuthContext";
import {
  getUsers,
  updateUserRole,
  updateUserStatus,
  deleteUser,
} from "../services/userService";

const PAGE_SIZE = 10;

function Users() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  });
  const [updatingUserId, setUpdatingUserId] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [editingUser, setEditingUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState("member");

  const [deletingUser, setDeletingUser] = useState(null);

  const [isDeleting, setIsDeleting] = useState(false);
  const [isUpdatingRole, setIsUpdatingRole] = useState(false);

  const [actionError, setActionError] = useState("");
  const [actionSuccess, setActionSuccess] = useState("");

  // Fetch users
  const loadUsers = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getUsers({
        page: pagination.page,
        limit: PAGE_SIZE,
        search: search.trim(),
        role: roleFilter,
        status: statusFilter,
      });

      setUsers(response.users || []);

      setPagination((previous) => ({
        ...previous,
        ...(response.pagination || {}),
      }));
    } catch (err) {
      setError(err.message || "Unable to load users.");
      setUsers([]);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.page, search, roleFilter, statusFilter]);

  // Load users when filters or page change
  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, search ? 350 : 0);

    return () => clearTimeout(timer);
  }, [loadUsers, search]);

  // Search
  const handleSearchChange = (value) => {
    setSearch(value);
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  // Role filter
  const handleRoleChange = (value) => {
    setRoleFilter(value);
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  // Status filter
  const handleStatusChange = (value) => {
    setStatusFilter(value);
    setPagination((previous) => ({
      ...previous,
      page: 1,
    }));
  };

  // Pagination
  const goToPage = (page) => {
    setPagination((previous) => ({
      ...previous,
      page,
    }));
  };

  // Open role editor
  const openRoleEditor = (item) => {
    if (Number(item.id) === Number(user.id)) return;

    setActionError("");
    setActionSuccess("");

    setEditingUser(item);
    setSelectedRole(item.role);
  };

  // Update user role
  const handleRoleUpdate = async () => {
    if (!editingUser || selectedRole === editingUser.role) {
      setEditingUser(null);
      return;
    }

    setIsUpdatingRole(true);
    setActionError("");
    setActionSuccess("");

    try {
      await updateUserRole(editingUser.id, selectedRole);

      setEditingUser(null);
      setActionSuccess("User role updated successfully.");

      await loadUsers();
    } catch (err) {
      setActionError(
        err.message || "Unable to update user role."
      );
    } finally {
      setIsUpdatingRole(false);
    }
  };

  // Activate or deactivate user
const handleStatusToggle = async (item) => {
  if (Number(item.id) === Number(user.id)) return;

  const newStatus = Number(item.is_active) !== 1;

  setUpdatingUserId(item.id);
  setActionError("");
  setActionSuccess("");

  try {
    await updateUserStatus(item.id, newStatus);

    setActionSuccess(
      `${item.name} has been ${
        newStatus ? "activated" : "deactivated"
      } successfully.`
    );

    await loadUsers();
  } catch (err) {
    setActionError(
      err.message || "Unable to update account status."
    );
  } finally {
    setUpdatingUserId(null);
  }
};

  // Delete user
  const handleDeleteUser = async () => {
    if (!deletingUser) return;

    setIsDeleting(true);
    setActionError("");
    setActionSuccess("");

    try {
      const deletedUserName = deletingUser.name;

      await deleteUser(deletingUser.id);

      setDeletingUser(null);
      setActionSuccess(
        `${deletedUserName} was deleted successfully.`
      );

      // Move to the previous page if this was its only user.
      if (users.length === 1 && pagination.page > 1) {
        setPagination((previous) => ({
          ...previous,
          page: previous.page - 1,
        }));
      } else {
        await loadUsers();
      }
    } catch (err) {
      setActionError(
        err.message || "Unable to delete this user."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  // Statistics for the currently displayed page
  const activeCount = users.filter(
    (item) => Number(item.is_active) === 1
  ).length;

  const inactiveCount = users.filter(
    (item) => Number(item.is_active) !== 1
  ).length;

  const adminCount = users.filter(
    (item) => item.role === "admin"
  ).length;

  // Format date
  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Generate initials
  const getInitials = (name) => {
    return (name || "User")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  // Admin access protection
  if (user?.role !== "admin") {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <h2 className="font-semibold text-red-800">
          Access denied
        </h2>

        <p className="mt-1 text-sm text-red-700">
          Only administrators can access User Management.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <PageHeader
        title="User Management"
        description="Manage user accounts, roles and access to your workspace."
      />

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Users"
          value={pagination.total}
          description="Registered accounts"
          icon={UsersIcon}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Active Users"
          value={activeCount}
          description="Active on this page"
          icon={UserCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Inactive Users"
          value={inactiveCount}
          description="Inactive on this page"
          icon={UserX}
          iconStyle="bg-amber-50 text-amber-600"
        />

        <StatCard
          title="Administrators"
          value={adminCount}
          description="Admins on this page"
          icon={ShieldCheck}
          iconStyle="bg-violet-50 text-violet-600"
        />
      </div>

      {/* Users Panel */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Header and Filters */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Users
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View and manage registered workspace accounts.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px_auto]">
            {/* Search */}
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="search"
                value={search}
                onChange={(event) =>
                  handleSearchChange(event.target.value)
                }
                placeholder="Search name or email..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* Role Filter */}
            <select
              value={roleFilter}
              onChange={(event) =>
                handleRoleChange(event.target.value)
              }
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All roles</option>
              <option value="admin">Admin</option>
              <option value="member">Member</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(event) =>
                handleStatusChange(event.target.value)
              }
              className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All statuses</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            {/* Refresh */}
            <button
              type="button"
              onClick={loadUsers}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Action Success Message */}
        {actionSuccess && (
          <div
            role="status"
            className="mx-5 mt-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700"
          >
            {actionSuccess}
          </div>
        )}

        {/* Action Error Message */}
        {actionError && (
          <div
            role="alert"
            className="mx-5 mt-5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
          >
            {actionError}
          </div>
        )}

        {/* Loading Error */}
        {error && (
          <div
            role="alert"
            className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="font-medium">
                Unable to load users
              </p>

              <p className="mt-1 break-words">{error}</p>
            </div>

            <button
              type="button"
              onClick={loadUsers}
              className="shrink-0 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* Users Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role</th>
                <th className="px-5 py-3.5">Account status</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">User ID</th>
                <th className="px-5 py-3.5 text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-16 text-center"
                  >
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                      <LoaderCircle
                        size={25}
                        className="animate-spin text-blue-600"
                      />

                      <span className="text-sm">
                        Loading users...
                      </span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-16 text-center"
                  >
                    <div className="flex flex-col items-center">
                      <div className="mb-3 rounded-full bg-slate-100 p-3">
                        <UsersIcon
                          size={23}
                          className="text-slate-500"
                        />
                      </div>

                      <p className="font-medium text-slate-800">
                        No users found
                      </p>

                      <p className="mt-1 text-sm text-slate-500">
                        Try changing your search or filters.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((item) => {
                  const isActive =
                    Number(item.is_active) === 1;

                  const isCurrentUser =
                    Number(item.id) === Number(user.id);

                  return (
                    <tr
                      key={item.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      {/* User */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-semibold text-blue-700">
                            {getInitials(item.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">
                              {item.name}

                              {isCurrentUser && (
                                <span className="ml-2 text-xs font-normal text-blue-600">
                                  You
                                </span>
                              )}
                            </p>

                            <p className="mt-1 truncate text-sm text-slate-500">
                              {item.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Role */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${
                            item.role === "admin"
                              ? "bg-violet-50 text-violet-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {item.role === "admin" && (
                            <ShieldCheck size={13} />
                          )}

                          {item.role}
                        </span>
                      </td>

                      {/* Account Status */}
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isActive
                                ? "bg-emerald-500"
                                : "bg-red-500"
                            }`}
                          />

                          {isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      {/* Joined */}
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatDate(item.created_at)}
                      </td>

                      {/* User ID */}
                      <td className="px-5 py-4 text-sm text-slate-500">
                        #{item.id}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => openRoleEditor(item)}
                            disabled={
  isCurrentUser ||
  updatingUserId === item.id ||
  isDeleting ||
  isUpdatingRole
}
                            title="Edit role"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Pencil size={14} />
                            Edit role
                          </button>
                           
                           <button
  type="button"
  onClick={() => handleStatusToggle(item)}
  disabled={
    isCurrentUser ||
    updatingUserId === item.id ||
    isDeleting ||
    isUpdatingRole
  }
  title={isActive ? "Deactivate user" : "Activate user"}
  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium transition disabled:cursor-not-allowed disabled:opacity-40 ${
    isActive
      ? "border-amber-200 text-amber-700 hover:bg-amber-50"
      : "border-emerald-200 text-emerald-700 hover:bg-emerald-50"
  }`}
>
  {updatingUserId === item.id ? (
    <LoaderCircle size={14} className="animate-spin" />
  ) : isActive ? (
    <UserX size={14} />
  ) : (
    <UserCheck size={14} />
  )}

  {isActive ? "Deactivate" : "Activate"}
</button>

                          <button
                            type="button"
                            onClick={() => {
                              setActionError("");
                              setActionSuccess("");
                              setDeletingUser(item);
                            }}
                            disabled={
  isCurrentUser ||
  updatingUserId === item.id ||
  isDeleting ||
  isUpdatingRole
}
                            title="Delete user"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">
            Page{" "}
            <span className="font-medium text-slate-800">
              {pagination.page}
            </span>{" "}
            of{" "}
            <span className="font-medium text-slate-800">
              {pagination.totalPages}
            </span>
            {" · "}
            {pagination.total} total users
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={isLoading || pagination.page <= 1}
              onClick={() =>
                goToPage(pagination.page - 1)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              type="button"
              disabled={
                isLoading ||
                pagination.page >= pagination.totalPages
              }
              onClick={() =>
                goToPage(pagination.page + 1)
              }
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>

      {/* Edit Role Dialog */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Edit User Role
              </h2>

              <button
                type="button"
                onClick={() => setEditingUser(null)}
                disabled={isUpdatingRole}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-3 text-sm text-slate-500">
              Change the role for{" "}
              <span className="font-medium text-slate-800">
                {editingUser.name}
              </span>.
            </p>

            <label className="mt-5 block text-sm font-medium text-slate-700">
              Select role
            </label>

            <select
              value={selectedRole}
              onChange={(event) =>
                setSelectedRole(event.target.value)
              }
              disabled={isUpdatingRole}
              className="mt-2 w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            >
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                disabled={isUpdatingRole}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleRoleUpdate}
                disabled={
                  isUpdatingRole ||
                  selectedRole === editingUser.role
                }
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUpdatingRole && (
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />
                )}

                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Delete User
              </h2>

              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                disabled={isDeleting}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            <p className="mt-4 text-sm leading-6 text-slate-600">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                {deletingUser.name}
              </span>
              ? This account will no longer be available in
              the active user list.
            </p>

            <p className="mt-3 text-xs text-amber-700">
              This action cannot be undone from this screen.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                disabled={isDeleting}
                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleDeleteUser}
                disabled={isDeleting}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isDeleting && (
                  <LoaderCircle
                    size={15}
                    className="animate-spin"
                  />
                )}

                Delete User
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Users;
