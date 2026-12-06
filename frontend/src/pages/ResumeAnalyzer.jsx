import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  FiAlertCircle,
  FiCheckCircle,
  FiClock,
  FiFileText,
  FiTrash2,
  FiUploadCloud,
} from "react-icons/fi";
import Spinner from "../components/Spinner";
import {
  deleteResumeAnalysis,
  getResumeAnalysisById,
  getResumeHistory,
  uploadResume,
} from "../services/resumeService";

const ACCEPTED_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];
const MAX_FILE_SIZE = 5 * 1024 * 1024;

function ResumeAnalyzer() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [targetRole, setTargetRole] = useState("Software Engineer");
  const [jobDescription, setJobDescription] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    try {
      const items = await getResumeHistory();
      setHistory(items);
    } catch {
      // ignore initial history load error
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const validateFile = (file) => {
    if (!file) return "Please select a PDF or DOCX resume.";
    const validExt = [".pdf", ".docx"].some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );
    if (!ACCEPTED_TYPES.includes(file.type) && !validExt) {
      return "Only PDF and DOCX files are supported.";
    }
    if (file.size > MAX_FILE_SIZE) {
      return "File size exceeds 5 MB limit.";
    }
    return "";
  };

  const handleFileSelection = (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setSelectedFile(null);
      setError(validationError);
      return;
    }
    setError("");
    setMessage("");
    setSelectedFile(file);
  };

  const handleFileChange = (event) => {
    handleFileSelection(event.target.files?.[0] || null);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    handleFileSelection(event.dataTransfer.files?.[0] || null);
  };

  const uploadAndAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select a resume file first.");
      return;
    }

    setError("");
    setMessage("");
    setAnalyzing(true);

    try {
      const result = await uploadResume(selectedFile, {
        targetRole,
        jobDescription,
      });
      setAnalysis(result);
      setMessage("Resume analyzed and saved to your profile!");
      await loadHistory();
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadFromHistory = async (id) => {
    setError("");
    try {
      const item = await getResumeAnalysisById(id);
      setAnalysis(item);
      setMessage(`Loaded saved report for ${item.original_filename}.`);
    } catch (err) {
      setError(err.message || "Could not load saved analysis.");
    }
  };

  const handleDeleteHistory = async (id) => {
    try {
      await deleteResumeAnalysis(id);
      if (analysis?.id === id) {
        setAnalysis(null);
      }
      await loadHistory();
    } catch (err) {
      setError(err.message || "Could not delete analysis.");
    }
  };

  const renderBadgeList = (items, tone = "cyan") => {
    if (!items?.length) {
      return <p className="mt-3 text-sm text-slate-400">None detected.</p>;
    }
    const toneClass =
      tone === "rose"
        ? "border-rose-400/20 bg-rose-500/10 text-rose-300"
        : tone === "emerald"
        ? "border-emerald-400/20 bg-emerald-500/10 text-emerald-300"
        : "border-cyan-400/20 bg-cyan-500/10 text-cyan-200";

    return (
      <div className="mt-3 flex flex-wrap gap-2">
        {items.map((item) => (
          <span
            key={item}
            className={`rounded-full border px-3 py-1 text-xs font-medium ${toneClass}`}
          >
            {item}
          </span>
        ))}
      </div>
    );
  };

  const renderBulletList = (items) =>
    items?.length ? (
      <ul className="mt-3 space-y-2 text-sm text-slate-300">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-3 text-sm text-slate-400">No items recorded.</p>
    );

  return (
    <div className="min-h-screen bg-[#0F172A] px-4 py-12 text-white sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 xl:flex-row">
        {/* Left column: Upload & History */}
        <div className="w-full space-y-6 xl:max-w-md">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-2xl backdrop-blur-xl sm:p-7"
          >
            <div className="mb-4 inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              AI Resume Analyzer
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Upload & Benchmark
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Get a transparent 100-point ATS breakdown and optional job description keyword match.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Target Role
                </label>
                <input
                  type="text"
                  value={targetRole}
                  onChange={(e) => setTargetRole(e.target.value)}
                  placeholder="e.g. Software Engineer, AI/ML Intern"
                  className="w-full rounded-xl border border-white/10 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Job Description (optional, for keyword comparison)
                </label>
                <textarea
                  rows={4}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste the job description to compare required skills and keywords..."
                  className="w-full rounded-xl border border-white/10 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            <div
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              className={`mt-5 rounded-2xl border-2 border-dashed p-6 text-center transition ${
                isDragging
                  ? "border-cyan-400 bg-cyan-500/10"
                  : "border-cyan-400/30 bg-slate-800/50"
              }`}
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 text-white">
                <FiUploadCloud className="h-6 w-6" />
              </div>
              <p className="mt-3 text-sm font-semibold">
                Drag & drop your resume
              </p>
              <p className="mt-1 text-xs text-slate-400">
                PDF or DOCX • max 5 MB
              </p>

              <label className="mt-4 inline-flex cursor-pointer rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2 text-xs font-semibold text-white">
                Browse File
                <input
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={handleFileChange}
                />
              </label>

              {selectedFile && (
                <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                  <FiFileText className="h-4 w-4 shrink-0" />
                  <span className="truncate">{selectedFile.name}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={uploadAndAnalyze}
              disabled={!selectedFile || analyzing}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {analyzing ? "Analyzing Resume..." : "Analyze Resume"}
            </button>

            {analyzing && (
              <div className="mt-4 flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-slate-800/70 p-4 text-xs text-cyan-300">
                <Spinner />
                <span>Extracting text and computing transparent ATS score...</span>
              </div>
            )}

            {message && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-emerald-400/20 bg-emerald-500/10 p-3.5 text-xs text-emerald-300">
                <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            {error && (
              <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-400/20 bg-rose-500/10 p-3.5 text-xs text-rose-300">
                <FiAlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </motion.div>

          {/* Saved History */}
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <h2 className="flex items-center gap-2 text-base font-semibold text-white">
              <FiClock className="h-4 w-4 text-cyan-400" />
              Past Analyses
            </h2>
            {loadingHistory ? (
              <p className="mt-3 text-xs text-slate-400">Loading history...</p>
            ) : history.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                Your saved resume reports will appear here.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {history.map((item) => (
                  <li
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs transition ${
                      analysis?.id === item.id
                        ? "border-cyan-400/40 bg-cyan-500/10"
                        : "border-white/10 bg-slate-800/50 hover:border-white/20"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadFromHistory(item.id)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <p className="truncate font-semibold text-white">
                        {item.original_filename}
                      </p>
                      <p className="text-slate-400">
                        {item.target_role} • Score {item.ats_score}/100
                      </p>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.original_filename}`}
                      onClick={() => handleDeleteHistory(item.id)}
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

        {/* Right column: Detailed Report */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1 rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-white">Analysis Report</h2>
              <p className="mt-1 text-sm text-slate-400">
                {analysis
                  ? `${analysis.original_filename} • Target: ${analysis.target_role}`
                  : "Upload a resume or pick a past report to inspect ATS scoring."}
              </p>
            </div>
            {analysis && (
              <div className="rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-5 py-3 text-center">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                  ATS Score
                </p>
                <p className="text-3xl font-bold text-white">
                  {analysis.ats_score}
                  <span className="text-base font-normal text-slate-400">
                    /100
                  </span>
                </p>
              </div>
            )}
          </div>

          {!analysis ? (
            <div className="mt-10 rounded-3xl border border-white/10 bg-slate-800/40 p-10 text-center text-sm text-slate-400">
              No analysis selected yet. Upload a PDF or DOCX resume to generate your transparent rubric score and feedback.
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {/* Transparent Rubric Breakdown */}
              {analysis.score_breakdown?.length > 0 && (
                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <h3 className="text-base font-semibold text-white">
                    Transparent ATS Score Breakdown
                  </h3>
                  <div className="mt-4 space-y-3.5">
                    {analysis.score_breakdown.map((item) => {
                      const pct = Math.round(
                        (item.score / Math.max(1, item.max_score)) * 100
                      );
                      return (
                        <div key={item.criterion}>
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-200">
                              {item.criterion}
                            </span>
                            <span className="font-semibold text-cyan-300">
                              {item.score} / {item.max_score}
                            </span>
                          </div>
                          <div className="mt-1.5 h-2 rounded-full bg-slate-700">
                            <div
                              className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          {item.reason && (
                            <p className="mt-1 text-xs text-slate-400">
                              {item.reason}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Summary */}
              <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                <h3 className="text-base font-semibold text-white">
                  Executive Summary
                </h3>
                <p className="mt-2 text-sm leading-7 text-slate-300">
                  {analysis.resume_summary}
                </p>
              </div>

              {/* JD Keyword Match */}
              {(analysis.keyword_match_details?.matched_keywords?.length > 0 ||
                analysis.keyword_match_details?.missing_keywords?.length >
                  0) && (
                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-white">
                      Job Description Keyword Match
                    </h3>
                    <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                      {analysis.keyword_match_details.match_percentage}% Match
                    </span>
                  </div>
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        Matched Keywords
                      </p>
                      {renderBadgeList(
                        analysis.keyword_match_details.matched_keywords,
                        "emerald"
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-rose-300">
                        Missing Keywords
                      </p>
                      {renderBadgeList(
                        analysis.keyword_match_details.missing_keywords,
                        "rose"
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Skills & Suggestions */}
              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <h3 className="text-base font-semibold text-white">
                    Technical Skills Detected
                  </h3>
                  {renderBadgeList(analysis.technical_skills, "cyan")}
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <h3 className="text-base font-semibold text-white">
                    Missing / Recommended Skills
                  </h3>
                  {renderBadgeList(analysis.missing_skills, "rose")}
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <h3 className="text-base font-semibold text-white">
                    Soft Skills
                  </h3>
                  {renderBadgeList(analysis.soft_skills, "emerald")}
                </div>

                <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                  <h3 className="text-base font-semibold text-white">
                    Recommended Certifications
                  </h3>
                  {renderBulletList(analysis.recommended_certifications)}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-slate-800/50 p-5">
                <h3 className="text-base font-semibold text-white">
                  Actionable Improvements
                </h3>
                {renderBulletList(analysis.suggested_improvements)}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default ResumeAnalyzer;
