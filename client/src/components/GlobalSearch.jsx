import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  X,
  Users,
  FolderKanban,
  CheckSquare,
  LoaderCircle,
  ArrowUpRight,
  Command,
} from "lucide-react";
import { apiRequest } from "../services/api";

const categories = [
  {
    key: "clients",
    label: "Clients",
    icon: Users,
    path: "/clients",
  },
  {
    key: "projects",
    label: "Projects",
    icon: FolderKanban,
    path: "/projects",
  },
  {
    key: "tasks",
    label: "Tasks",
    icon: CheckSquare,
    path: "/tasks",
  },
];

const emptyResults = {
  clients: [],
  projects: [],
  tasks: [],
};

function GlobalSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({
    clients: [],
    projects: [],
    tasks: [],
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const inputRef = useRef(null);
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  const navigate = useNavigate();

const closeSearch = useCallback(() => {
  setIsOpen(false);
  setQuery("");
  setResults(emptyResults);
  setError("");
  setIsLoading(false);
}, []);

  const clearSearch = useCallback(() => {
    setQuery("");
    setResults(emptyResults);
    setError("");
    setIsLoading(false);
    inputRef.current?.focus();
  }, []);

  const openSearch = useCallback(() => {
    previousFocusRef.current = document.activeElement;
    setIsOpen(true);
  }, []);

  // Keyboard shortcut: Ctrl + K or Cmd + K.
  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openSearch();
      }
    };

    document.addEventListener("keydown", handleShortcut);

    return () => {
      document.removeEventListener("keydown", handleShortcut);
    };
  }, [openSearch]);

  // Focus management and background scroll lock.
  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    inputRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeSearch();
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = dialogRef.current?.querySelectorAll(
        "input:not([disabled]), button:not([disabled])",
      );

      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, closeSearch]);

  // Debounced API search.
  useEffect(() => {
    const trimmedQuery = query.trim();

    if (trimmedQuery.length < 2) {
  setResults(emptyResults);
  setError("");
  setIsLoading(false);
  return;
}

if (!isOpen) return;

    const controller = new AbortController();

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setError("");

      try {
  const response = await apiRequest(
    `/api/search?q=${encodeURIComponent(trimmedQuery)}`,
    { signal: controller.signal },
  );

  

  setResults({
    clients: response.data?.clients || [],
    projects: response.data?.projects || [],
    tasks: response.data?.tasks || [],
  });
} catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to search right now.");
          setResults({ clients: [], projects: [], tasks: [] });
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, isOpen]);

  const totalResults =
    results.clients.length + results.projects.length + results.tasks.length;


  const handleResultClick = (path) => {
    closeSearch();
    navigate(path);
  };

  const handleBackdropClick = (event) => {
  if (!dialogRef.current?.contains(event.target)) {
    closeSearch();
  }
};

  return (
    <>
      {/* Search trigger */}
      <button
        type="button"
        onClick={openSearch}
        aria-label="Open global search"
        className="hidden items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left transition hover:border-slate-300 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:flex"
      >
        <Search size={17} className="text-slate-400" />

        <span className="w-40 text-sm text-slate-400 lg:w-52">
          Search clients, projects...
        </span>

        <span className="flex items-center gap-1 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-[10px] text-slate-400">
          <Command size={10} />K
        </span>
      </button>

      {/* Mobile search trigger */}
      <button
        type="button"
        onClick={openSearch}
        aria-label="Open global search"
        className="rounded-xl p-2.5 text-slate-500 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 md:hidden"
      >
        <Search size={20} />
      </button>

      {/* Search modal */}
      {isOpen &&
  createPortal(
    <div
      className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-slate-950/60 px-4 pb-8 pt-[12vh] backdrop-blur-sm sm:pt-[15vh]"
      onMouseDown={handleBackdropClick}
    >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="global-search-title"
            className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
          >
            <h2 id="global-search-title" className="sr-only">
              Search ClientFlow
            </h2>

            {/* Search input */}
            <div className="flex shrink-0 items-center gap-3 border-b border-slate-100 px-4 sm:px-5">
              <Search size={21} className="shrink-0 text-slate-400" />

              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search clients, projects, tasks..."
                aria-label="Search clients, projects, and tasks"
                maxLength={100}
                autoComplete="off"
                className="h-[68px] min-w-0 flex-1 bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
              />

              {query.length > 0 && (
  <button
    type="button"
    onClick={clearSearch}
    aria-label="Clear search query"
    className="shrink-0 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
  >
    <X size={17} />
  </button>
)}
            </div>
            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto p-4">
              {query.trim().length < 2 ? (
                <div className="py-10 text-center">
                  <Search size={28} className="mx-auto mb-3 text-slate-300" />
                  <p className="text-sm font-medium text-slate-700">
                    Search your workspace
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Enter at least 2 characters to find records.
                  </p>
                </div>
              ) : isLoading ? (
                <div className="flex flex-col items-center py-10">
                  <LoaderCircle
                    size={25}
                    className="animate-spin text-blue-600"
                  />
                  <p className="mt-3 text-sm text-slate-500">
                    Searching your workspace...
                  </p>
                </div>
              ) : error ? (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 px-4 py-4 text-center"
                >
                  <p className="text-sm font-medium text-red-700">
                    Search failed
                  </p>
                  <p className="mt-1 text-xs text-red-600">{error}</p>
                </div>
              ) : totalResults === 0 ? (
                <div className="py-10 text-center">
                  <Search size={28} className="mx-auto mb-3 text-slate-300" />
                  <p className="text-sm font-medium text-slate-700">
                    No results found
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Try another name or keyword.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Search results
                    </p>
                    <span className="text-xs text-slate-400">
                      {totalResults} found
                    </span>
                  </div>

                  {categories.map((category) => {
                    const items = results[category.key];
                    const Icon = category.icon;

                    if (items.length === 0) return null;

                    return (
                      <section key={category.key}>
                        <div className="mb-2 flex items-center gap-2">
                          <Icon size={15} className="text-slate-400" />
                          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            {category.label}
                          </h3>
                          <span className="text-xs text-slate-400">
                            ({items.length})
                          </span>
                        </div>

                        <div className="space-y-1">
                          {items.map((item) => {
                            const title =
                              item.name || item.title || item.company;

                            const subtitle =
                              category.key === "clients"
                                ? item.email || item.company || "Client"
                                : category.key === "projects"
                                  ? item.clientName || "Project"
                                  : item.projectName || "Task";

                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => handleResultClick(category.path)}
                                className="group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-3 text-left transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                              >
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-800">
                                    {title}
                                  </p>
                                  <p className="mt-0.5 truncate text-xs text-slate-500">
                                    {subtitle}
                                  </p>
                                </div>

                                <ArrowUpRight
                                  size={16}
                                  className="shrink-0 text-slate-300 transition group-hover:text-blue-600"
                                />
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex shrink-0 items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-5">
              <p className="text-[11px] text-slate-400">
                Search across your ClientFlow workspace
              </p>

              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-sans">
                  ESC
                </kbd>
                <span>to close</span>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

export default GlobalSearch;
