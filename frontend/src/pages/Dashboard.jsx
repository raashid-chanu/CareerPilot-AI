import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FiAlertCircle,
  FiArrowRight,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiCode,
  FiCpu,
  FiEdit2,
  FiFileText,
  FiGithub,
  FiGlobe,
  FiLinkedin,
  FiMap,
  FiMic,
  FiRefreshCw,
  FiTarget,
  FiUser,
  FiX,
} from "react-icons/fi";
import { useAuth } from "../context/useAuth";
import {
  getDashboardSummary,
  updateStudentProfile,
} from "../services/dashboardService";
import Spinner from "../components/Spinner";

const formatDate = (value) => {
  if (!value) return "—";
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;
  return parsed.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export default function Dashboard() {
  const { user: authUser } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingProfile, setEditingProfile] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileNotice, setProfileNotice] = useState("");
  const [profileForm, setProfileForm] = useState({
    target_role: "",
    headline: "",
    bio: "",
    skillsText: "",
    cgpa: "",
    graduation_year: "",
    github_url: "",
    linkedin_url: "",
    portfolio_url: "",
  });

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getDashboardSummary();
      setSummary(data);
      const p = data.profile;
      setProfileForm({
        target_role: p.target_role || "Software Engineer",
        headline: p.headline || "",
        bio: p.bio || "",
        skillsText: (p.skills || []).join(", "),
        cgpa: p.cgpa ?? "",
        graduation_year: p.graduation_year ?? "",
        github_url: p.github_url || "",
        linkedin_url: p.linkedin_url || "",
        portfolio_url: p.portfolio_url || "",
      });
    } catch (err) {
      setError(err.message || "Failed to load dashboard summary.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileNotice("");
    setError("");
    try {
      const payload = {
        target_role: profileForm.target_role.trim() || "Software Engineer",
        headline: profileForm.headline.trim(),
        bio: profileForm.bio.trim(),
        skills: profileForm.skillsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        cgpa: profileForm.cgpa === "" ? null : Number(profileForm.cgpa),
        graduation_year:
          profileForm.graduation_year === ""
            ? null
            : Number(profileForm.graduation_year),
        github_url: profileForm.github_url.trim(),
        linkedin_url: profileForm.linkedin_url.trim(),
        portfolio_url: profileForm.portfolio_url.trim(),
        preferred_locations: summary?.profile?.preferred_locations || [],
      };
      await updateStudentProfile(payload);
      setEditingProfile(false);
      setProfileNotice("Profile updated successfully.");
      await loadSummary();
    } catch (err) {
      setError(err.message || "Unable to update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center gap-4 bg-[#0F172A] text-slate-300">
        <Spinner />
        <p className="text-sm">Loading your placement dashboard...</p>
      </div>
    );
  }

  const student = summary?.user || authUser;
  const profile = summary?.profile;
  const resume = summary?.resume;
  const interviews = summary?.interviews;
  const coding = summary?.coding;
  const skills = summary?.skills;
  const roadmap = summary?.roadmap;
  const internships = summary?.internships;
  const activities = summary?.recent_activity || [];

  const quickTools = [
    {
      title: "AI Resume Analyzer",
      desc: "Upload PDF/DOCX for transparent ATS scoring & JD matching.",
      to: "/resume-analyzer",
      icon: FiFileText,
      cta: resume?.analyses_count ? "Analyze Again" : "Upload Resume",
    },
    {
      title: "AI Mock Interview",
      desc: "Practice text, audio, and video interviews with AI evaluation.",
      to: "/mock-interview",
      icon: FiMic,
      cta: interviews?.total_sessions ? "New Session" : "Start Interview",
    },
    {
      title: "Coding Practice",
      desc: "Solve placement coding challenges with test cases & AI review.",
      to: "/coding-practice",
      icon: FiCode,
      cta: coding?.total_submissions ? "Continue Coding" : "Solve Problems",
    },
    {
      title: "Skill Gap Analyzer",
      desc: "Benchmark your skills against target engineering roles.",
      to: "/skill-gap",
      icon: FiCpu,
      cta: skills?.readiness_score !== null ? "Update Skills" : "Check Gaps",
    },
    {
      title: "Career Roadmap",
      desc: "Follow stage-by-stage milestones tailored to your career goal.",
      to: "/career-roadmap",
      icon: FiMap,
      cta: roadmap?.active_career ? "View Roadmap" : "Build Roadmap",
    },
    {
      title: "Internship Tracker",
      desc: "Track saved roles, applications, interviews, and deadlines.",
      to: "/internships",
      icon: FiBriefcase,
      cta: internships?.total_count ? "Manage Tracker" : "Add Internship",
    },
  ];

  return (
    <section className="min-h-screen bg-[#0F172A] px-4 py-10 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {error && (
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-rose-400/20 bg-rose-500/10 p-4 text-sm text-rose-300">
            <div className="flex items-center gap-3">
              <FiAlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={loadSummary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/30 px-3 py-1 text-xs font-medium hover:bg-rose-500/20"
            >
              <FiRefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {profileNotice && (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 p-4 text-sm text-emerald-300">
            <FiCheckCircle className="h-5 w-5 shrink-0" />
            <span>{profileNotice}</span>
          </div>
        )}

        {/* Header & Student Profile Card */}
        <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur-xl sm:p-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-cyan-300">
                <FiTarget className="h-3.5 w-3.5" />
                Target: {profile?.target_role || "Software Engineer"}
              </div>
              <h1 className="text-3xl font-bold tracking-tight">
                Welcome back, {student?.full_name}
              </h1>
              <p className="text-sm text-slate-300">
                {profile?.headline ||
                  `${student?.branch} • Semester ${student?.semester}`}
              </p>
              <p className="text-xs text-slate-400">
                {student?.college} • {student?.branch} • Semester{" "}
                {student?.semester}
                {profile?.cgpa ? ` • CGPA ${profile.cgpa}` : ""}
                {profile?.graduation_year
                  ? ` • Class of ${profile.graduation_year}`
                  : ""}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-slate-800/70 px-4 py-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 text-white">
                  <FiUser className="h-5 w-5" />
                </div>
                <div className="text-sm">
                  <p className="font-semibold text-white">{student?.full_name}</p>
                  <p className="text-xs text-slate-400">{student?.email}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setEditingProfile(true)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl border border-cyan-400/30 bg-cyan-500/10 px-4 py-3 text-sm font-medium text-cyan-300 transition hover:bg-cyan-500/20"
              >
                <FiEdit2 className="h-4 w-4" />
                Edit Profile
              </button>
            </div>
          </div>

          {(profile?.skills?.length > 0 ||
            profile?.github_url ||
            profile?.linkedin_url ||
            profile?.portfolio_url) && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap gap-2">
                {(profile?.skills || []).slice(0, 8).map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-300">
                {profile?.github_url && (
                  <a
                    href={profile.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-cyan-300"
                  >
                    <FiGithub className="h-4 w-4" /> GitHub
                  </a>
                )}
                {profile?.linkedin_url && (
                  <a
                    href={profile.linkedin_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-cyan-300"
                  >
                    <FiLinkedin className="h-4 w-4" /> LinkedIn
                  </a>
                )}
                {profile?.portfolio_url && (
                  <a
                    href={profile.portfolio_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-cyan-300"
                  >
                    <FiGlobe className="h-4 w-4" /> Portfolio
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Live Progress Metrics Grid */}
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Resume ATS
              </span>
              <FiFileText className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {resume?.latest_score !== null && resume?.latest_score !== undefined
                ? `${resume.latest_score}/100`
                : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {resume?.analyses_count
                ? `${resume.analyses_count} analysis saved`
                : "No resume analyzed yet"}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Mock Interviews
              </span>
              <FiMic className="h-4 w-4 text-violet-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {interviews?.completed_sessions || 0}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {interviews?.average_score !== null &&
              interviews?.average_score !== undefined
                ? `Avg score: ${interviews.average_score}%`
                : "No completed sessions yet"}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Coding Solved
              </span>
              <FiCode className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {coding?.solved_count || 0}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {coding?.total_submissions
                ? `${coding.total_submissions} submissions (${coding.average_pass_rate ?? 0}% pass)`
                : "No coding submissions yet"}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Skill Readiness
              </span>
              <FiCpu className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {skills?.readiness_score !== null &&
              skills?.readiness_score !== undefined
                ? `${skills.readiness_score}%`
                : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {skills?.latest_target_role
                ? `${skills.latest_target_role} (${skills.missing_count} gaps)`
                : "Run skill gap analysis"}
            </p>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase tracking-wider">
                Roadmap Progress
              </span>
              <FiMap className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-3 text-3xl font-bold text-white">
              {roadmap?.active_career ? `${roadmap.progress_percent}%` : "—"}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {roadmap?.active_career
                ? `${roadmap.completed_milestones}/${roadmap.total_milestones} milestones`
                : "Generate your roadmap"}
            </p>
          </div>
        </div>

        {/* Internship Pipeline + Recent Activity */}
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  Internship Pipeline
                </h2>
                <p className="text-xs text-slate-400">
                  Live application status and upcoming deadlines
                </p>
              </div>
              <Link
                to="/internships"
                className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
              >
                Open Tracker →
              </Link>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-3 text-center">
              {[
                { label: "Saved", value: internships?.saved_count || 0 },
                { label: "Applied", value: internships?.applied_count || 0 },
                { label: "Interview", value: internships?.interview_count || 0 },
                { label: "Offers", value: internships?.offer_count || 0 },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-white/10 bg-slate-800/60 p-3"
                >
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="mt-1 text-xs text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Upcoming Deadlines
              </h3>
              {internships?.upcoming_deadlines?.length ? (
                <ul className="mt-3 space-y-2.5">
                  {internships.upcoming_deadlines.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-800/50 px-3.5 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-white">
                          {item.company} — {item.role}
                        </p>
                        <p className="text-xs capitalize text-slate-400">
                          Status: {item.status}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-300">
                        <FiCalendar className="h-3.5 w-3.5" />
                        {formatDate(item.deadline)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 rounded-xl border border-white/10 bg-slate-800/40 p-4 text-xs text-slate-400">
                  No upcoming internship deadlines recorded yet. Add applications in the Internship Tracker.
                </p>
              )}
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6">
            <h2 className="text-lg font-semibold text-white">Recent Activity</h2>
            <p className="text-xs text-slate-400">
              Your latest milestones across CareerPilot AI
            </p>

            {activities.length ? (
              <ul className="mt-5 space-y-3">
                {activities.map((act) => (
                  <li
                    key={act.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-slate-800/50 px-4 py-3 text-sm"
                  >
                    <div>
                      <p className="font-medium text-white">{act.title}</p>
                      <p className="text-xs uppercase tracking-wider text-slate-400">
                        {act.category} • {formatDate(act.created_at)}
                      </p>
                    </div>
                    {act.score !== null && act.score !== undefined && (
                      <span className="rounded-full bg-cyan-500/15 px-3 py-1 text-xs font-semibold text-cyan-300">
                        {act.score}%
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            ) : (
              <div className="mt-5 rounded-2xl border border-white/10 bg-slate-800/40 p-6 text-center text-sm text-slate-400">
                No activity recorded yet. Start by analyzing your resume, completing a mock interview, or building your career roadmap.
              </div>
            )}
          </div>
        </div>

        {/* Quick Access Platform Tools */}
        <div>
          <h2 className="mb-4 text-lg font-semibold text-white">
            Platform Workspace
          </h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Link
                  key={tool.to}
                  to={tool.to}
                  className="group flex flex-col justify-between rounded-3xl border border-white/10 bg-slate-900/70 p-6 transition hover:border-cyan-400/40 hover:bg-slate-900"
                >
                  <div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-400 transition group-hover:bg-cyan-500/20">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="mt-4 text-lg font-semibold text-white">
                      {tool.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-400">{tool.desc}</p>
                  </div>
                  <div className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-cyan-400 group-hover:text-cyan-300">
                    <span>{tool.cta}</span>
                    <FiArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {editingProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/10 bg-slate-900 p-6 shadow-2xl sm:p-8">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">
                Edit Student Profile
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setEditingProfile(false)}
                className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Target Role
                </label>
                <input
                  type="text"
                  value={profileForm.target_role}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, target_role: e.target.value }))
                  }
                  placeholder="e.g. AI/ML Engineer, Backend Developer"
                  className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Headline
                </label>
                <input
                  type="text"
                  value={profileForm.headline}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, headline: e.target.value }))
                  }
                  placeholder="e.g. Pre-final year CS student passionate about distributed systems"
                  className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    CGPA (0 - 10)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="10"
                    value={profileForm.cgpa}
                    onChange={(e) =>
                      setProfileForm((p) => ({ ...p, cgpa: e.target.value }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Graduation Year
                  </label>
                  <input
                    type="number"
                    min="2020"
                    max="2035"
                    value={profileForm.graduation_year}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        graduation_year: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={profileForm.skillsText}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, skillsText: e.target.value }))
                  }
                  placeholder="Python, React, FastAPI, PostgreSQL, Docker"
                  className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Bio
                </label>
                <textarea
                  rows={3}
                  value={profileForm.bio}
                  onChange={(e) =>
                    setProfileForm((p) => ({ ...p, bio: e.target.value }))
                  }
                  placeholder="Short summary about your projects and career goals"
                  className="w-full rounded-xl border border-white/10 bg-slate-800 px-3.5 py-2.5 text-sm text-white outline-none focus:border-cyan-400"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    GitHub URL
                  </label>
                  <input
                    type="url"
                    value={profileForm.github_url}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        github_url: e.target.value,
                      }))
                    }
                    placeholder="https://github.com/..."
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    LinkedIn URL
                  </label>
                  <input
                    type="url"
                    value={profileForm.linkedin_url}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        linkedin_url: e.target.value,
                      }))
                    }
                    placeholder="https://linkedin.com/in/..."
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Portfolio URL
                  </label>
                  <input
                    type="url"
                    value={profileForm.portfolio_url}
                    onChange={(e) =>
                      setProfileForm((p) => ({
                        ...p,
                        portfolio_url: e.target.value,
                      }))
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/10 bg-slate-800 px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProfile(false)}
                  className="rounded-xl border border-white/10 px-4 py-2 text-sm text-slate-300 hover:bg-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
