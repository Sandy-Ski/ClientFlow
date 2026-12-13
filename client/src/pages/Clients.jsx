import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Building2,
  CircleAlert,
  LoaderCircle,
  Pencil,
  RefreshCw,
  UserCheck,
  Users,
  UserX,
  Trash2,
} from "lucide-react";

import PageHeader from "../components/PageHeader";
import StatCard from "../components/StatCard";
import SearchInput from "../components/SearchInput";
import StatusBadge from "../components/StatusBadge";
import ClientModal from "../components/ClientModal";

import { useAuth } from "../context/AuthContext";

import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
} from "../services/clientService";

const filters = ["All", "Active", "Inactive"];

function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState(null);

  const { user } = useAuth();

  const [clientToDelete, setClientToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadClients = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await getClients();
      setClients(response.data || []);
    } catch (err) {
      setError(err.message || "Unable to load clients.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadClients();
  }, [loadClients]);

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase();

    return clients.filter((client) => {
      const matchesSearch =
        !query ||
        [client.name, client.email, client.company, client.phone]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query));

      const matchesStatus =
        activeFilter === "All" ||
        client.status?.toLowerCase() === activeFilter.toLowerCase();

      return matchesSearch && matchesStatus;
    });
  }, [clients, search, activeFilter]);

  const activeCount = clients.filter(
    (client) => client.status === "active",
  ).length;

  const inactiveCount = clients.filter(
    (client) => client.status === "inactive",
  ).length;

  const openCreateModal = () => {
    setSelectedClient(null);
    setIsModalOpen(true);
  };

  const openEditModal = (client) => {
    setSelectedClient(client);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (isSaving) return;

    setIsModalOpen(false);
    setSelectedClient(null);
  };

  const handleSaveClient = async (clientData) => {
    setIsSaving(true);
    setError("");

    try {
      if (selectedClient) {
        await updateClient(selectedClient.id, clientData);
      } else {
        await createClient(clientData);
      }

      setIsModalOpen(false);
      setSelectedClient(null);
      await loadClients();
    } catch (err) {
      setError(err.message || "Unable to save client.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteClient = (client) => {
    setClientToDelete(client);
  };

  const confirmDeleteClient = async () => {
    if (!clientToDelete) return;

    setError("");
    setIsDeleting(true);

    try {
      await deleteClient(clientToDelete.id);
      setClientToDelete(null);
      await loadClients();
    } catch (err) {
      setError(err.message || "Unable to delete client. Please try again.");
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-7">
      <PageHeader
        title="Clients"
        description="Manage your client relationships and company details."
        actionLabel="Add Client"
        onAction={openCreateModal}
      />

      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          title="Total Clients"
          value={clients.length}
          description="All registered clients"
          icon={Users}
          iconStyle="bg-blue-50 text-blue-600"
        />

        <StatCard
          title="Active Clients"
          value={activeCount}
          description="Currently active"
          icon={UserCheck}
          iconStyle="bg-emerald-50 text-emerald-600"
        />

        <StatCard
          title="Inactive Clients"
          value={inactiveCount}
          description="Currently inactive"
          icon={UserX}
          iconStyle="bg-amber-50 text-amber-600"
        />
      </div>

      {/* Main clients panel */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Clients
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              View and manage your client directory.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="w-full sm:w-64">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search clients..."
              />
            </div>

            <button
              type="button"
              onClick={loadClients}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={isLoading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>
        </div>

        {/* Status filters */}
        <div className="flex gap-2 border-b border-slate-100 px-5 py-3">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                activeFilter === filter
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        {/* Error message */}
        {error && (
          <div
            role="alert"
            className="m-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <CircleAlert size={18} className="mt-0.5 shrink-0" />

            <div className="min-w-0 flex-1">
              <p className="font-medium">Something went wrong</p>
              <p className="mt-1 break-words">{error}</p>
              {error.toLowerCase().includes("token") ||
              error.toLowerCase().includes("unauthorized") ||
              error.includes("401") ? (
                <p className="mt-2 text-red-600">
                  Sign-in is required to access your clients. We'll connect the
                  frontend login flow next.
                </p>
              ) : null}
            </div>

            <button
              type="button"
              onClick={loadClients}
              className="shrink-0 font-semibold underline underline-offset-2"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Client</th>
                <th className="px-5 py-3.5">Company</th>
                <th className="px-5 py-3.5">Phone</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center gap-3 text-slate-500">
                      <LoaderCircle
                        size={24}
                        className="animate-spin text-blue-600"
                      />
                      <span className="text-sm">Loading clients...</span>
                    </div>
                  </td>
                </tr>
              ) : filteredClients.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-5 py-16 text-center">
                    <div className="flex flex-col items-center">
                      <div className="mb-3 rounded-full bg-slate-100 p-3">
                        <Building2 size={22} className="text-slate-500" />
                      </div>

                      <p className="font-medium text-slate-800">
                        {error ? "Clients are unavailable" : "No clients found"}
                      </p>

                      <p className="mt-1 max-w-sm text-sm text-slate-500">
                        {error
                          ? "Resolve the error above and try again."
                          : search || activeFilter !== "All"
                            ? "Try changing your search or status filter."
                            : "Add your first client to start building your directory."}
                      </p>

                      {!error && !search && activeFilter === "All" && (
                        <button
                          type="button"
                          onClick={openCreateModal}
                          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                        >
                          Add your first client
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredClients.map((client) => (
                  <tr
                    key={client.id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <div className="font-medium text-slate-900">
                        {client.name}
                      </div>
                      <div className="mt-1 text-sm text-slate-500">
                        {client.email}
                      </div>
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-700">
                      {client.company || "—"}
                    </td>

                    <td className="px-5 py-4 text-sm text-slate-600">
                      {client.phone || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={client.status} />
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(client)}
                          aria-label={`Edit ${client.name}`}
                          className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        {user?.role === "admin" && (
                          <button
                            type="button"
                            onClick={() => handleDeleteClient(client)}
                            aria-label={`Delete ${client.name}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Table footer */}
        {!isLoading && !error && clients.length > 0 && (
          <div className="border-t border-slate-100 px-5 py-3">
            <p className="text-sm text-slate-500">
              Showing{" "}
              <span className="font-medium text-slate-700">
                {filteredClients.length}
              </span>{" "}
              of{" "}
              <span className="font-medium text-slate-700">
                {clients.length}
              </span>{" "}
              clients
            </p>
          </div>
        )}
      </section>

      {clientToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={(event) => {
            if (event.target === event.currentTarget && !isDeleting) {
              setClientToDelete(null);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-client-title"
            aria-describedby="delete-client-description"
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
                <Trash2 size={23} />
              </div>

              <div>
                <h2
                  id="delete-client-title"
                  className="text-lg font-semibold text-slate-900"
                >
                  Delete client?
                </h2>

                <p
                  id="delete-client-description"
                  className="mt-2 text-sm leading-6 text-slate-500"
                >
                  Are you sure you want to delete{" "}
                  <span className="font-semibold text-slate-700">
                    "{clientToDelete.name}"
                  </span>
                  ? All projects and tasks associated with this client will also
                  be permanently deleted. This action cannot be undone.
                </p>
              </div>
            </div>

            <div className="mt-7 flex justify-end gap-3">
              <button
                type="button"
                disabled={isDeleting}
                onClick={() => setClientToDelete(null)}
                className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                disabled={isDeleting}
                onClick={confirmDeleteClient}
                className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isDeleting ? "Deleting..." : "Delete client"}
              </button>
            </div>
          </div>
        </div>
      )}

      <ClientModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleSaveClient}
        client={selectedClient}
      />
    </div>
  );
}

export default Clients;
