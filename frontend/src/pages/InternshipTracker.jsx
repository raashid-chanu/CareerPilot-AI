import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiBriefcase,
  FiCalendar,
  FiExternalLink,
  FiPlus,
  FiSearch,
  FiTrash2,
} from "react-icons/fi";
import Spinner from "../components/Spinner";
import {
  createInternship,
  deleteInternship,
  getInternships,
  updateInternship,
} from "../services/internshipService";

const STATUSES = ["saved", "applied", "interview", "offer", "rejected"];

const STATUS_BADGES = {
  saved: "bg-slate-700 text-slate-200",
  applied: "bg-cyan-500/15 text-cyan-300",
  interview: "bg-violet-500/20 text-violet-300",
  offer: "bg-emerald-500/20 text-emerald-300",
  rejected: "bg-rose-500/15 text-rose-300",
};

const emptyForm = {
  company: "",
  role: "",
  location: "Remote",
  stipend: "",
  apply_url: "",
  status: "saved",
  deadline: "",
  applied_date: "",
  notes: "",
};

function InternshipTracker() {
  const [items, setItems] = useState([]);
  const [statusFilter, setStatusFilter] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadInternships = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getInternships({
        status: statusFilter,
        q: searchQuery,
      });
      setItems(data);
    } catch (err) {
      setError(err.message || "Failed to load internships.");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    loadInternships();
  }, [loadInternships]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.company.trim() || !form.role.trim()) {
      setError("Company and role are required.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      await createInternship({
        ...form,
        deadline: form.deadline || null,
        applied_date: form.applied_date || null,
      });
      setForm(emptyForm);
      await loadInternships();
    } catch (err) {
      setError(err.message || "Failed to save internship.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, nextStatus) => {
    try {
      const updated = await updateInternship(id, { status: nextStatus });
      setItems((prev) =>
        prev.map((item) => (item.id === id ? updated : item))
      );
    } catch (err) {
      setError(err.message || "Failed to update status.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteInternship(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      setError(err.message || "Failed to delete internship.");
    }
  };

  return (
    <section className="min-h-screen bg-[#0F172A] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 xl:flex-row">
        {/* Left: Add Internship Form */}
        <form
          onSubmit={handleCreate}
          className="w-full space-y-4 rounded-3xl border border-white/10 bg-slate-900/70 p-6 xl:max-w-md xl:self-start"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
            Internship Tracker
          </p>
          <h1 className="text-2xl font-bold">Add Opportunity</h1>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Company *
            </label>
            <input
              type="text"
              value={form.company}
              onChange={(e) =>
                setForm((p) => ({ ...p, company: e.target.value }))
              }
              placeholder="e.g. Microsoft"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              required
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Role *
            </label>
            <input
              type="text"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              placeholder="e.g. Software Engineering Intern"
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Location
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) =>
                  setForm((p) => ({ ...p, location: e.target.value }))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Stipend / Pay
              </label>
              <input
                type="text"
                value={form.stipend}
                onChange={(e) =>
                  setForm((p) => ({ ...p, stipend: e.target.value }))
                }
                placeholder="e.g. ₹50,000/mo"
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) =>
                  setForm((p) => ({ ...p, status: e.target.value }))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm capitalize text-white"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Deadline
              </label>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) =>
                  setForm((p) => ({ ...p, deadline: e.target.value }))
                }
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Application Link
            </label>
            <input
              type="url"
              value={form.apply_url}
              onChange={(e) =>
                setForm((p) => ({ ...p, apply_url: e.target.value }))
              }
              placeholder="https://careers.company.com/..."
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-slate-300">
              Notes
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) =>
                setForm((p) => ({ ...p, notes: e.target.value }))
              }
              placeholder="Referral details, assessment link, or prep notes..."
              className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2 text-sm text-white"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            <FiPlus className="h-4 w-4" />
            {saving ? "Saving..." : "Add Internship"}
          </button>
        </form>

        {/* Right: Filter & Tracked Applications */}
        <div className="flex-1 space-y-6">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <FiSearch className="absolute left-3.5 top-3 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by company, role, or location..."
                  className="w-full rounded-xl border border-white/10 bg-slate-800 py-2.5 pl-10 pr-4 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setStatusFilter("")}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                    statusFilter === ""
                      ? "bg-cyan-500 text-slate-950"
                      : "bg-slate-800 text-slate-300"
                  }`}
                >
                  All
                </button>
                {STATUSES.map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                      statusFilter === st
                        ? "bg-cyan-500 text-slate-950"
                        : "bg-slate-800 text-slate-300"
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-rose-400/20 bg-rose-500/10 p-3.5 text-sm text-rose-300">
                <FiAlertCircle className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {loading ? (
              <div className="py-12">
                <Spinner />
              </div>
            ) : items.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-white/10 bg-slate-800/40 p-10 text-center text-slate-400">
                <FiBriefcase className="mx-auto h-9 w-9 text-cyan-400" />
                <p className="mt-3 text-sm">
                  No internship applications found. Add your first target company on the left.
                </p>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-white/10 bg-slate-800/50 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-lg font-semibold text-white">
                            {item.company}
                          </h3>
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                              STATUS_BADGES[item.status] ||
                              STATUS_BADGES.saved
                            }`}
                          >
                            {item.status}
                          </span>
                        </div>
                        <p className="mt-1 text-sm text-cyan-300">{item.role}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {item.location}
                          {item.stipend ? ` • ${item.stipend}` : ""}
                          {item.deadline ? (
                            <span className="ml-2 inline-flex items-center gap-1 text-amber-300">
                              <FiCalendar className="h-3 w-3" />
                              Due {item.deadline}
                            </span>
                          ) : null}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Update status for ${item.company}`}
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value)
                          }
                          className="rounded-xl border border-white/10 bg-slate-900 px-3 py-1.5 text-xs capitalize text-white"
                        >
                          {STATUSES.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>

                        {item.apply_url && (
                          <a
                            href={item.apply_url}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`Open link for ${item.company}`}
                            className="rounded-xl border border-white/10 bg-slate-900 p-2 text-cyan-300 hover:border-cyan-400/40"
                          >
                            <FiExternalLink className="h-4 w-4" />
                          </a>
                        )}

                        <button
                          type="button"
                          aria-label={`Delete ${item.company}`}
                          onClick={() => handleDelete(item.id)}
                          className="rounded-xl border border-white/10 bg-slate-900 p-2 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    {item.notes && (
                      <p className="mt-3 rounded-xl bg-slate-900/60 p-3 text-xs leading-5 text-slate-300">
                        {item.notes}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default InternshipTracker;
