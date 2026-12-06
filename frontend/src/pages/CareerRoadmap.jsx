import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiCheckSquare,
  FiExternalLink,
  FiMap,
  FiPlus,
  FiSquare,
  FiTrash2,
} from "react-icons/fi";
import Spinner from "../components/Spinner";
import {
  deleteRoadmap,
  generateRoadmap,
  getRoadmaps,
  toggleRoadmapMilestone,
} from "../services/roadmapService";

function CareerRoadmap() {
  const [targetCareer, setTargetCareer] = useState("Backend Software Engineer");
  const [experienceLevel, setExperienceLevel] = useState("Beginner");
  const [timeframeWeeks, setTimeframeWeeks] = useState(12);
  const [roadmaps, setRoadmaps] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");

  const loadRoadmaps = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getRoadmaps();
      setRoadmaps(data);
      if (data.length > 0) {
        setActive((prev) => {
          const found = prev && data.find((r) => r.id === prev.id);
          return found || data[0];
        });
      }
    } catch (err) {
      setError(err.message || "Failed to load roadmaps.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRoadmaps();
  }, [loadRoadmaps]);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError("");
    setGenerating(true);
    try {
      const created = await generateRoadmap({
        targetCareer: targetCareer.trim(),
        experienceLevel,
        timeframeWeeks,
      });
      setActive(created);
      await loadRoadmaps();
    } catch (err) {
      setError(err.message || "Could not generate career roadmap.");
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleMilestone = async (milestoneId) => {
    if (!active) return;
    try {
      const updated = await toggleRoadmapMilestone(active.id, milestoneId);
      setActive(updated);
      setRoadmaps((prev) =>
        prev.map((r) => (r.id === updated.id ? updated : r))
      );
    } catch (err) {
      setError(err.message || "Failed to update milestone.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteRoadmap(id);
      if (active?.id === id) setActive(null);
      await loadRoadmaps();
    } catch (err) {
      setError(err.message || "Failed to delete roadmap.");
    }
  };

  return (
    <section className="min-h-screen bg-[#0F172A] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 xl:flex-row">
        {/* Left: Generator & Saved Roadmaps */}
        <div className="w-full space-y-6 xl:max-w-sm">
          <form
            onSubmit={handleGenerate}
            className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 space-y-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Personalized Career Roadmap
            </p>
            <h1 className="text-2xl font-bold">Plan Your Path</h1>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Target Career
              </label>
              <input
                type="text"
                value={targetCareer}
                onChange={(e) => setTargetCareer(e.target.value)}
                placeholder="e.g. AI/ML Engineer, Cloud Architect"
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Current Level
                </label>
                <select
                  value={experienceLevel}
                  onChange={(e) => setExperienceLevel(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white"
                >
                  {["Beginner", "Intermediate", "Advanced"].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Timeline (Weeks)
                </label>
                <input
                  type="number"
                  min={4}
                  max={52}
                  value={timeframeWeeks}
                  onChange={(e) => setTimeframeWeeks(Number(e.target.value))}
                  className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2.5 text-sm text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={generating}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              <FiPlus className="h-4 w-4" />
              {generating ? "Generating Roadmap..." : "Generate Roadmap"}
            </button>
          </form>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <h2 className="text-base font-semibold">Saved Roadmaps</h2>
            {loading ? (
              <p className="mt-3 text-xs text-slate-400">Loading...</p>
            ) : roadmaps.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No roadmaps created yet.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {roadmaps.map((rm) => (
                  <li
                    key={rm.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                      active?.id === rm.id
                        ? "border-cyan-400/50 bg-cyan-500/10"
                        : "border-white/10 bg-slate-800/50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActive(rm)}
                      className="flex-1 text-left"
                    >
                      <p className="font-semibold text-white">
                        {rm.target_career}
                      </p>
                      <p className="text-slate-400">
                        {rm.experience_level} • {rm.progress_percent}% complete
                      </p>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${rm.target_career}`}
                      onClick={() => handleDelete(rm.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <FiTrash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Right: Stage-by-Stage Roadmap */}
        <div className="flex-1 rounded-3xl border border-white/10 bg-slate-900/70 p-6 sm:p-8">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-300">
              <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {generating ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center gap-4 text-slate-300">
              <Spinner />
              <p className="text-sm">
                Building staged milestones for {targetCareer}...
              </p>
            </div>
          ) : !active ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-800/40 p-8 text-center text-slate-400">
              <FiMap className="h-10 w-10 text-cyan-400" />
              <p className="mt-3 text-sm">
                Select a target career and generate your personalized milestone roadmap.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border-b border-white/10 pb-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                      {active.experience_level} Track
                    </p>
                    <h2 className="mt-1 text-2xl font-bold">
                      {active.target_career}
                    </h2>
                  </div>
                  <span className="rounded-full bg-cyan-500/15 px-4 py-1.5 text-sm font-semibold text-cyan-300">
                    {active.progress_percent}% Complete
                  </span>
                </div>
                {active.summary && (
                  <p className="mt-3 text-sm leading-6 text-slate-300">
                    {active.summary}
                  </p>
                )}
                <div className="mt-4 h-2.5 rounded-full bg-slate-800">
                  <div
                    className="h-2.5 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all"
                    style={{ width: `${active.progress_percent}%` }}
                  />
                </div>
              </div>

              <div className="space-y-5">
                {(active.stages || []).map((stage, idx) => (
                  <div
                    key={stage.id || idx}
                    className="rounded-2xl border border-white/10 bg-slate-800/50 p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold text-white">
                        Stage {idx + 1}: {stage.title}
                      </h3>
                      {stage.duration && (
                        <span className="rounded-full border border-white/10 bg-slate-900 px-3 py-1 text-xs text-cyan-300">
                          {stage.duration}
                        </span>
                      )}
                    </div>

                    {stage.description && (
                      <p className="text-sm text-slate-300">
                        {stage.description}
                      </p>
                    )}

                    {stage.skills?.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {stage.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs text-cyan-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {stage.milestones?.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Milestones
                        </p>
                        {stage.milestones.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => handleToggleMilestone(m.id)}
                            className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm transition ${
                              m.completed
                                ? "border-emerald-400/30 bg-emerald-500/10 text-emerald-200"
                                : "border-white/10 bg-slate-900/60 text-slate-200 hover:border-cyan-400/40"
                            }`}
                          >
                            {m.completed ? (
                              <FiCheckSquare className="h-4 w-4 shrink-0 text-emerald-400" />
                            ) : (
                              <FiSquare className="h-4 w-4 shrink-0 text-slate-400" />
                            )}
                            <span
                              className={m.completed ? "line-through opacity-80" : ""}
                            >
                              {m.title}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}

                    {stage.resources?.length > 0 && (
                      <div className="flex flex-wrap gap-2.5 pt-1">
                        {stage.resources.map((res, rIdx) => (
                          <a
                            key={`${res.title}-${rIdx}`}
                            href={res.url || "#"}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-slate-900 px-3 py-1.5 text-xs text-slate-300 hover:border-cyan-400/40 hover:text-cyan-300"
                          >
                            <span>{res.title}</span>
                            <FiExternalLink className="h-3 w-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default CareerRoadmap;
