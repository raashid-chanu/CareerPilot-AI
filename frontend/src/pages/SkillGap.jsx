import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiBookOpen,
  FiCheckCircle,
  FiCpu,
  FiExternalLink,
  FiPlus,
  FiTrash2,
} from "react-icons/fi";
import Spinner from "../components/Spinner";
import {
  analyzeSkillGap,
  deleteSkillAssessment,
  getSkillAssessments,
  toggleSkillCompletion,
} from "../services/skillService";

const PRESET_ROLES = [
  "Full-Stack Engineer",
  "Backend Developer",
  "AI / ML Engineer",
  "Data Scientist",
  "Frontend React Developer",
  "Cloud & DevOps Engineer",
];

function SkillGap() {
  const [targetRole, setTargetRole] = useState("Full-Stack Engineer");
  const [skillsInput, setSkillsInput] = useState(
    "Python, JavaScript, React, SQL, Git"
  );
  const [assessments, setAssessments] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState("");

  const loadAssessments = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getSkillAssessments();
      setAssessments(data);
      if (data.length > 0) {
        setActive((prev) => {
          const found = prev && data.find((a) => a.id === prev.id);
          return found || data[0];
        });
      }
    } catch (err) {
      setError(err.message || "Failed to load skill assessments.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAssessments();
  }, [loadAssessments]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError("");
    const parsedSkills = skillsInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (!targetRole.trim()) {
      setError("Please enter a target job role.");
      return;
    }

    setAnalyzing(true);
    try {
      const created = await analyzeSkillGap({
        targetRole: targetRole.trim(),
        currentSkills: parsedSkills,
      });
      setActive(created);
      await loadAssessments();
    } catch (err) {
      setError(err.message || "Skill gap analysis failed.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleToggleSkill = async (skill) => {
    if (!active) return;
    try {
      const updated = await toggleSkillCompletion(active.id, skill);
      setActive(updated);
      setAssessments((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item))
      );
    } catch (err) {
      setError(err.message || "Could not update skill progress.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteSkillAssessment(id);
      if (active?.id === id) setActive(null);
      await loadAssessments();
    } catch (err) {
      setError(err.message || "Failed to delete assessment.");
    }
  };

  return (
    <section className="min-h-screen bg-[#0F172A] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 xl:flex-row">
        {/* Left: Input & Saved Assessments */}
        <div className="w-full space-y-6 xl:max-w-md">
          <form
            onSubmit={handleAnalyze}
            className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 space-y-4"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Skill Gap Analyzer
            </p>
            <h1 className="text-2xl font-bold">Benchmark Your Stack</h1>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Target Role
              </label>
              <input
                type="text"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                list="role-presets"
                placeholder="e.g. AI / ML Engineer"
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                required
              />
              <datalist id="role-presets">
                {PRESET_ROLES.map((r) => (
                  <option key={r} value={r} />
                ))}
              </datalist>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Your Current Skills (comma-separated)
              </label>
              <textarea
                rows={4}
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="Python, FastAPI, React, Docker, Git..."
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
              />
            </div>

            <button
              type="submit"
              disabled={analyzing}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-semibold text-white disabled:opacity-60"
            >
              <FiPlus className="h-4 w-4" />
              {analyzing ? "Analyzing Skill Gaps..." : "Analyze Skill Gap"}
            </button>
          </form>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <h2 className="text-base font-semibold">Saved Assessments</h2>
            {loading ? (
              <p className="mt-3 text-xs text-slate-400">Loading...</p>
            ) : assessments.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                Run an analysis above to compare your skills against a target role.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {assessments.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs ${
                      active?.id === item.id
                        ? "border-cyan-400/50 bg-cyan-500/10"
                        : "border-white/10 bg-slate-800/50"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setActive(item)}
                      className="flex-1 text-left"
                    >
                      <p className="font-semibold text-white">
                        {item.target_role}
                      </p>
                      <p className="text-slate-400">
                        Readiness: {item.readiness_score}% •{" "}
                        {item.missing_skills?.length || 0} gaps left
                      </p>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.target_role}`}
                      onClick={() => handleDelete(item.id)}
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

        {/* Right: Report & Learning Progress */}
        <div className="flex-1 rounded-3xl border border-white/10 bg-slate-900/70 p-6 sm:p-8">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-300">
              <FiAlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {analyzing ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center gap-4 text-slate-300">
              <Spinner />
              <p className="text-sm">
                Benchmarking your skills for {targetRole}...
              </p>
            </div>
          ) : !active ? (
            <div className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-white/10 bg-slate-800/40 p-8 text-center text-slate-400">
              <FiCpu className="h-10 w-10 text-cyan-400" />
              <p className="mt-3 text-sm">
                Enter your skills and target role to identify missing technologies and track your learning progress.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
                    Role Readiness
                  </p>
                  <h2 className="mt-1 text-2xl font-bold">
                    {active.target_role}
                  </h2>
                </div>
                <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-5 py-3 text-center">
                  <p className="text-xs uppercase text-cyan-300">Readiness</p>
                  <p className="text-3xl font-bold text-white">
                    {active.readiness_score}%
                  </p>
                </div>
              </div>

              {/* Interactive Checklist of Required Skills */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                <h3 className="text-base font-semibold">
                  Required Skills Checklist
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Click any missing skill once you have learned it to update your readiness score.
                </p>

                <div className="mt-4 flex flex-wrap gap-2.5">
                  {(active.required_skills || []).map((skill) => {
                    const hasAlready = (active.current_skills || []).some(
                      (s) => s.toLowerCase() === skill.toLowerCase()
                    );
                    const completedLater = (active.completed_skills || []).some(
                      (s) => s.toLowerCase() === skill.toLowerCase()
                    );
                    const covered = hasAlready || completedLater;

                    return (
                      <button
                        key={skill}
                        type="button"
                        disabled={hasAlready}
                        onClick={() => handleToggleSkill(skill)}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                          covered
                            ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                            : "border-rose-400/30 bg-rose-500/10 text-rose-200 hover:border-cyan-400/50"
                        } ${hasAlready ? "cursor-default" : "cursor-pointer"}`}
                      >
                        {covered && <FiCheckCircle className="h-3.5 w-3.5" />}
                        <span>{skill}</span>
                        {!covered && (
                          <span className="text-[10px] opacity-70">(Missing)</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Prioritized Recommendations */}
              {active.recommendations?.length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <h3 className="text-base font-semibold">
                    Recommended Technologies to Learn
                  </h3>
                  <div className="mt-4 space-y-3">
                    {active.recommendations.map((rec, idx) => (
                      <div
                        key={`${rec.skill}-${idx}`}
                        className="rounded-xl border border-white/10 bg-slate-900/60 p-4 text-sm"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-white">
                            {rec.skill}
                          </span>
                          <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                            {rec.priority || "Recommended"}
                          </span>
                        </div>
                        <p className="mt-1.5 text-xs leading-5 text-slate-300">
                          {rec.why}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Learning Resources */}
              {active.learning_resources?.length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <h3 className="flex items-center gap-2 text-base font-semibold">
                    <FiBookOpen className="h-4 w-4 text-cyan-400" />
                    Suggested Learning Resources
                  </h3>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {active.learning_resources.map((res, idx) => (
                      <a
                        key={`${res.title}-${idx}`}
                        href={res.url || "#"}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-slate-900/60 p-3.5 text-xs transition hover:border-cyan-400/40"
                      >
                        <div>
                          <p className="font-semibold text-white">
                            {res.title}
                          </p>
                          <p className="mt-1 text-slate-400">
                            {res.skill} • {res.provider} ({res.type})
                          </p>
                        </div>
                        <FiExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default SkillGap;
