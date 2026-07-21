import { useState } from "react";
import { motion } from "framer-motion";
import { FiUploadCloud, FiFileText, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import Spinner from "../components/Spinner";
import { uploadResume } from "../services/resumeService";

const ACCEPTED_TYPES = ["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];

function ResumeAnalyzer() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [analysis, setAnalysis] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const resetStatus = () => {
    setError("");
    setMessage("");
    setProgress(0);
  };

  const validateFile = (file) => {
    if (!file) return "Please select a PDF or DOCX resume.";
    if (!ACCEPTED_TYPES.includes(file.type) && ![".pdf", ".docx"].some((ext) => file.name.toLowerCase().endsWith(ext))) {
      return "Only PDF and DOCX files are supported.";
    }
    return "";
  };

  const handleFileSelection = (file) => {
    const validationError = validateFile(file);
    if (validationError) {
      setSelectedFile(null);
      setAnalysis(null);
      setError(validationError);
      return;
    }

    resetStatus();
    setSelectedFile(file);
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0] || null;
    handleFileSelection(file);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0] || null;
    handleFileSelection(file);
  };

  const uploadAndAnalyze = async () => {
    if (!selectedFile) {
      setError("Please select a resume file first.");
      return;
    }

    resetStatus();
    setUploading(true);
    setAnalyzing(false);
    setAnalysis(null);
    setProgress(15);

    try {
      const analysisResult = await uploadResume(selectedFile);

setProgress(100);
setUploading(false);
setAnalyzing(false);

setAnalysis(analysisResult);

setMessage("Resume analyzed successfully!");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
      setProgress(0);
    } finally {
      setUploading(false);
      setAnalyzing(false);
    }
  };

  const renderList = (items) =>
    items?.length ? (
      <ul className="mt-3 space-y-2 text-sm text-slate-300">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <span className="mt-1 h-2 w-2 rounded-full bg-cyan-400" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    ) : (
      <p className="mt-3 text-sm text-slate-400">No items recorded.</p>
    );

  return (
    <div className="min-h-screen bg-[#0F172A] px-6 py-20 text-white sm:px-8 lg:px-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 xl:flex-row">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1 rounded-[2rem] border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl"
        >
          <div className="mb-6 inline-flex items-center rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300">
            AI Resume Analysis
          </div>
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Resume Analyzer
          </h1>
          <p className="mt-4 text-lg leading-8 text-slate-300">
            Upload your resume and get actionable ATS insights, skill gaps, and recommendations in seconds.
          </p>

          <motion.div
            onDrop={handleDrop}
            onDragOver={(event) => {
              event.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            className={`mt-8 rounded-[1.75rem] border-2 border-dashed p-8 text-center transition ${isDragging ? "border-cyan-400 bg-cyan-500/10" : "border-cyan-400/30 bg-slate-800/60"}`}
          >
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/20">
              <FiUploadCloud className="h-8 w-8" />
            </div>
            <h2 className="mt-5 text-xl font-semibold">Drag & drop your resume</h2>
            <p className="mt-3 text-sm text-slate-400">PDF or DOCX files only</p>

            <label className="mt-6 inline-flex cursor-pointer rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-cyan-500/20">
              Browse File
              <input type="file" accept=".pdf,.docx" className="hidden" onChange={handleFileChange} />
            </label>

            {selectedFile && (
              <div className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
                <FiFileText className="h-5 w-5" />
                <span>{selectedFile.name}</span>
              </div>
            )}
          </motion.div>

          <button
            onClick={uploadAndAnalyze}
            disabled={!selectedFile || uploading || analyzing}
            className="mt-8 w-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-6 py-3 font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {uploading ? "Uploading..." : analyzing ? "Analyzing..." : "Analyze Resume"}
          </button>

          {(uploading || analyzing) && (
            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-800/70 p-5">
              <div className="flex items-center justify-center gap-3 text-cyan-300">
                <Spinner />
                <span>{uploading ? "Uploading your resume..." : "AI is analyzing your resume..."}</span>
              </div>
              <div className="mt-4 h-2 rounded-full bg-slate-700">
                <div className="h-2 rounded-full bg-gradient-to-r from-cyan-400 to-violet-500 transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {message && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
              <FiCheckCircle className="mt-0.5 h-5 w-5" />
              <span>{message}</span>
            </div>
          )}

          {error && (
            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-300">
              <FiAlertCircle className="mt-0.5 h-5 w-5" />
              <span>{error}</span>
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="w-full max-w-2xl rounded-[2rem] border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl"
        >
          <h2 className="text-2xl font-semibold text-white">Analysis Results</h2>
          <p className="mt-2 text-sm leading-7 text-slate-400">
            Your resume insights will appear here once the upload and AI analysis are complete.
          </p>

          {!analysis ? (
            <div className="mt-8 rounded-3xl border border-white/10 bg-slate-800/50 p-8 text-center text-slate-400">
              No results yet. Upload a resume to begin.
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              <div className="rounded-3xl border border-cyan-400/20 bg-cyan-500/10 p-5">
                <p className="text-sm uppercase tracking-[0.25em] text-cyan-300">ATS Score</p>
                <p className="mt-2 text-4xl font-semibold text-white">{analysis.ats_score}</p>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-800/60 p-5">
                <h3 className="text-lg font-semibold text-white">Resume Summary</h3>
                <p className="mt-3 text-sm leading-7 text-slate-300">{analysis.resume_summary}</p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div className="rounded-3xl border border-white/10 bg-slate-800/60 p-5">
                  <h3 className="text-lg font-semibold text-white">Missing Skills</h3>
                  {renderList(analysis.missing_skills)}
                </div>
                <div className="rounded-3xl border border-white/10 bg-slate-800/60 p-5">
                  <h3 className="text-lg font-semibold text-white">Technical Skills</h3>
                  {renderList(analysis.technical_skills)}
                </div>
                <div className="rounded-3xl border border-white/10 bg-slate-800/60 p-5">
                  <h3 className="text-lg font-semibold text-white">Soft Skills</h3>
                  {renderList(analysis.soft_skills)}
                </div>
                <div className="rounded-3xl border border-white/10 bg-slate-800/60 p-5">
                  <h3 className="text-lg font-semibold text-white">Suggested Improvements</h3>
                  {renderList(analysis.suggested_improvements)}
                </div>
              </div>

              <div className="rounded-3xl border border-white/10 bg-slate-800/60 p-5">
                <h3 className="text-lg font-semibold text-white">Recommended Certifications</h3>
                {renderList(analysis.recommended_certifications)}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

export default ResumeAnalyzer;
