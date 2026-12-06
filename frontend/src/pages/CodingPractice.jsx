import { useCallback, useEffect, useState } from "react";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiCode,
  FiCpu,
  FiPlay,
  FiSend,
  FiZap,
  FiXCircle,
} from "react-icons/fi";
import Spinner from "../components/Spinner";
import {
  generateCodingProblem,
  getCodingProblems,
  getCodingSubmissions,
  submitCodingSolution,
} from "../services/codingService";
import {
  runJavaScriptInSandbox,
  runPythonInSandbox,
} from "../utils/codeSandbox";

const DIFFICULTIES = ["All", "Easy", "Medium", "Hard"];
const TOPICS = [
  "Arrays & Hashing",
  "Strings & Sliding Window",
  "Stack & Queue",
  "Trees & Graphs",
  "Dynamic Programming",
];

function CodingPractice() {
  const [difficultyFilter, setDifficultyFilter] = useState("All");
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("");
  const [testResults, setTestResults] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [latestReview, setLatestReview] = useState(null);

  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [customTopic, setCustomTopic] = useState(TOPICS[0]);
  const [customDifficulty, setCustomDifficulty] = useState("Medium");
  const [error, setError] = useState("");

  const selectProblem = useCallback((prob, lang = language) => {
    setSelectedProblem(prob);
    setCode(prob?.starter_code?.[lang] || "");
    setTestResults([]);
    setLatestReview(null);
    setError("");
  }, [language]);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [probList, subList] = await Promise.all([
        getCodingProblems(difficultyFilter === "All" ? "" : difficultyFilter),
        getCodingSubmissions(),
      ]);
      setProblems(probList);
      setSubmissions(subList);
      if (probList.length > 0) {
        setSelectedProblem((prev) => {
          const stillExists = prev && probList.find((p) => p.id === prev.id);
          const next = stillExists || probList[0];
          setCode(next.starter_code?.[language] || "");
          return next;
        });
      }
    } catch (err) {
      setError(err.message || "Failed to load coding problems.");
    } finally {
      setLoading(false);
    }
  }, [difficultyFilter, language]);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    if (selectedProblem?.starter_code?.[nextLang]) {
      setCode(selectedProblem.starter_code[nextLang]);
    }
    setTestResults([]);
  };

  const executeTests = async () => {
    if (!selectedProblem) return null;
    setError("");
    setRunning(true);
    setTestResults([]);
    try {
      const runner =
        language === "python" ? runPythonInSandbox : runJavaScriptInSandbox;
      const outcome = await runner(code, selectedProblem.test_cases || []);
      if (outcome.error) {
        setError(outcome.error);
        return null;
      }
      setTestResults(outcome.results || []);
      return outcome.results || [];
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!selectedProblem) return;
    setError("");
    let results = testResults;
    if (results.length === 0) {
      results = (await executeTests()) || [];
    }
    const passed = results.filter((r) => r.passed).length;
    const total = (selectedProblem.test_cases || []).length;

    setSubmitting(true);
    try {
      const saved = await submitCodingSolution({
        problem_id: selectedProblem.id,
        problem_title: selectedProblem.title,
        difficulty: selectedProblem.difficulty,
        language,
        code,
        passed_tests: passed,
        total_tests: total,
      });
      setLatestReview(saved);
      const refreshed = await getCodingSubmissions();
      setSubmissions(refreshed);
    } catch (err) {
      setError(err.message || "Failed to submit solution.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGenerateCustom = async () => {
    setError("");
    setGenerating(true);
    try {
      const generated = await generateCodingProblem({
        difficulty: customDifficulty,
        topic: customTopic,
      });
      setProblems((prev) => [generated, ...prev]);
      selectProblem(generated, language);
    } catch (err) {
      setError(err.message || "Could not generate a custom problem.");
    } finally {
      setGenerating(false);
    }
  };

  const difficultyBadge = (lvl) => {
    if (lvl === "Easy") return "bg-emerald-500/15 text-emerald-300";
    if (lvl === "Hard") return "bg-rose-500/15 text-rose-300";
    return "bg-amber-500/15 text-amber-300";
  };

  if (loading) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center gap-4 bg-[#0F172A] text-slate-300">
        <Spinner />
        <p className="text-sm">Loading coding interview workspace...</p>
      </div>
    );
  }

  return (
    <section className="min-h-screen bg-[#0F172A] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Top bar */}
        <div className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-slate-900/70 p-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-cyan-400">
              Sandboxed Browser Runner + AI Review
            </p>
            <h1 className="mt-1 text-2xl font-bold">
              Coding Interview Practice
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {DIFFICULTIES.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setDifficultyFilter(d)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  difficultyFilter === d
                    ? "bg-cyan-500 text-slate-950"
                    : "border border-white/10 bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {d}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Problem Bank + AI Generator */}
          <div className="space-y-5 lg:col-span-4">
            <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-300">
                Problems
              </h2>
              <ul className="mt-3 space-y-2">
                {problems.map((p) => (
                  <li key={p.id}>
                    <button
                      type="button"
                      onClick={() => selectProblem(p)}
                      className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
                        selectedProblem?.id === p.id
                          ? "border-cyan-400/50 bg-cyan-500/10"
                          : "border-white/10 bg-slate-800/50 hover:border-white/20"
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-white">{p.title}</p>
                        <p className="text-slate-400">{p.category}</p>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${difficultyBadge(
                          p.difficulty
                        )}`}
                      >
                        {p.difficulty}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
              <h2 className="flex items-center gap-2 text-sm font-semibold text-white">
                <FiZap className="h-4 w-4 text-cyan-400" />
                Generate Custom AI Problem
              </h2>
              <select
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white"
              >
                {TOPICS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <select
                value={customDifficulty}
                onChange={(e) => setCustomDifficulty(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-xs text-white"
              >
                {["Easy", "Medium", "Hard"].map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleGenerateCustom}
                disabled={generating}
                className="w-full rounded-xl border border-cyan-400/30 bg-cyan-500/10 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-60"
              >
                {generating ? "Generating Problem..." : "Generate Challenge"}
              </button>
            </div>

            {selectedProblem && (
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold">{selectedProblem.title}</h3>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${difficultyBadge(
                      selectedProblem.difficulty
                    )}`}
                  >
                    {selectedProblem.difficulty}
                  </span>
                </div>
                <p className="text-xs leading-6 text-slate-300">
                  {selectedProblem.description}
                </p>
                {selectedProblem.constraints?.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Constraints
                    </p>
                    <ul className="mt-1 space-y-1 text-xs text-slate-400">
                      {selectedProblem.constraints.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Code Editor, Test Runner & AI Feedback */}
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <FiCode className="h-4 w-4 text-cyan-400" />
                  <span className="text-sm font-semibold">Code Editor</span>
                </div>

                <div className="flex items-center gap-2">
                  {["javascript", "python"].map((lang) => (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => handleLanguageChange(lang)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                        language === lang
                          ? "bg-violet-600 text-white"
                          : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                      }`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={14}
                spellCheck={false}
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 p-4 font-mono text-xs leading-6 text-cyan-100 outline-none focus:border-cyan-400"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-400">
                  Code runs safely in an isolated browser Web Worker (never executed on the server).
                </p>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={executeTests}
                    disabled={running || !selectedProblem}
                    className="inline-flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-2 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20 disabled:opacity-60"
                  >
                    <FiPlay className="h-3.5 w-3.5" />
                    {running ? "Running Tests..." : "Run Test Cases"}
                  </button>

                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || running || !selectedProblem}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2 text-xs font-semibold text-white disabled:opacity-60"
                  >
                    <FiSend className="h-3.5 w-3.5" />
                    {submitting ? "Evaluating..." : "Submit & AI Review"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-start gap-2.5 rounded-xl border border-rose-400/20 bg-rose-500/10 p-3.5 text-xs text-rose-300">
                  <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* Test Case Results */}
            {testResults.length > 0 && (
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <h3 className="text-sm font-semibold text-white">
                  Test Case Results (
                  {testResults.filter((r) => r.passed).length}/
                  {testResults.length} Passed)
                </h3>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {testResults.map((tc) => (
                    <div
                      key={tc.index}
                      className={`rounded-2xl border p-3.5 text-xs ${
                        tc.passed
                          ? "border-emerald-400/25 bg-emerald-500/10"
                          : "border-rose-400/25 bg-rose-500/10"
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span className="flex items-center gap-1.5">
                          {tc.passed ? (
                            <FiCheckCircle className="text-emerald-400" />
                          ) : (
                            <FiXCircle className="text-rose-400" />
                          )}
                          Case #{tc.index}
                        </span>
                        <span className="text-slate-400">{tc.elapsedMs}ms</span>
                      </div>
                      <p className="mt-2 truncate font-mono text-slate-300">
                        Input: {JSON.stringify(tc.input)}
                      </p>
                      <p className="truncate font-mono text-slate-300">
                        Expected: {JSON.stringify(tc.expected)}
                      </p>
                      <p className="truncate font-mono text-slate-200">
                        Actual:{" "}
                        {tc.error ? tc.error : JSON.stringify(tc.actual)}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* AI Review Feedback */}
            {latestReview && (
              <div className="rounded-3xl border border-cyan-400/25 bg-slate-900/70 p-5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-base font-semibold text-white">
                    <FiCpu className="h-4 w-4 text-cyan-400" />
                    AI Submission Review
                  </h3>
                  <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                    {latestReview.passed_tests}/{latestReview.total_tests} Tests
                    • {latestReview.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm leading-6 text-slate-300">
                  {latestReview.ai_feedback}
                </p>
                <div className="flex flex-wrap gap-4 text-xs text-slate-300">
                  <span>
                    Time Complexity:{" "}
                    <strong className="text-cyan-300">
                      {latestReview.time_complexity}
                    </strong>
                  </span>
                  <span>
                    Space Complexity:{" "}
                    <strong className="text-violet-300">
                      {latestReview.space_complexity}
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {/* Recent Submissions */}
            {submissions.length > 0 && (
              <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
                <h3 className="text-sm font-semibold text-white">
                  Recent Submissions
                </h3>
                <div className="mt-3 space-y-2">
                  {submissions.slice(0, 5).map((sub) => (
                    <div
                      key={sub.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-slate-800/50 px-3.5 py-2.5 text-xs"
                    >
                      <div>
                        <span className="font-semibold text-white">
                          {sub.problem_title}
                        </span>{" "}
                        <span className="text-slate-400">
                          ({sub.language} • {sub.difficulty})
                        </span>
                      </div>
                      <span
                        className={`font-semibold ${
                          sub.status === "passed"
                            ? "text-emerald-300"
                            : "text-amber-300"
                        }`}
                      >
                        {sub.passed_tests}/{sub.total_tests} passed
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default CodingPractice;
