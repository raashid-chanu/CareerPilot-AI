import { motion } from "framer-motion";
import { FaGraduationCap } from "react-icons/fa";
import { FiPlayCircle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";

const highlights = [
  "8-Criterion ATS Rubric",
  "Text, Audio & Video Practice",
  "Sandboxed Coding Runner",
];

const dashboardStats = [
  { label: "ATS Breakdown", value: "8 Rules" },
  { label: "Interview Modes", value: "3 Modes" },
  { label: "Coding Sandbox", value: "JS & Py" },
  { label: "Placement Tools", value: "All-in-1" },
];

export default function Hero() {
  const navigate = useNavigate();

  return (
    <section className="relative overflow-hidden bg-[#0F172A] text-white">
      {/* Background */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"></div>

      <div className="mx-auto flex min-h-[calc(100vh-80px)] max-w-7xl flex-col items-center justify-center gap-16 px-6 py-20 lg:flex-row">

        {/* Left */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="max-w-2xl"
        >
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-cyan-300">
            <FaGraduationCap className="text-lg" />
            <span>AI Powered Career Coaching</span>
          </div>

          <h1 className="text-5xl font-bold leading-tight lg:text-7xl">
            Launch Your Career with{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-violet-500 bg-clip-text text-transparent">
              AI
            </span>
          </h1>

          <p className="mt-6 text-lg text-slate-300 leading-8">
            CareerPilot AI helps engineering students build ATS-friendly
            resumes, prepare for interviews, identify skill gaps and secure
            internships using Artificial Intelligence.
          </p>

          <div className="mt-8 flex flex-wrap gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate("/register")}
              className="rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-8 py-3 font-semibold"
            >
              Get Started
            </motion.button>

            <motion.a
              href="#features"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-8 py-3 font-semibold backdrop-blur-md"
            >
              <FiPlayCircle className="text-xl" />
              Explore Features
            </motion.a>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            {highlights.map((item) => (
              <div
                key={item}
                className="rounded-full bg-white/10 px-4 py-2 text-sm border border-white/10"
              >
                ⭐ {item}
              </div>
            ))}
          </div>
        </motion.div>

        {/* Right Dashboard */}
        <motion.div
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
          className="w-full max-w-lg"
        >
          <div className="rounded-3xl border border-white/10 bg-slate-900/70 p-6 backdrop-blur-xl shadow-2xl">

            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold">Practice Workspace</h2>
                <p className="text-slate-400">AI Placement Preparation</p>
              </div>

              <div className="rounded-full bg-cyan-500/20 px-3 py-1 text-xs font-bold text-cyan-300">
                PREVIEW
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {dashboardStats.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4"
                >
                  <p className="text-sm text-slate-400">{item.label}</p>

                  <h3 className="mt-2 text-2xl font-bold text-cyan-400">
                    {item.value}
                  </h3>
                </div>
              ))}
            </div>

            <div className="mt-8">
              <div className="mb-2 flex justify-between">
                <span>Sample Readiness Progress</span>
                <span>82%</span>
              </div>

              <div className="h-3 rounded-full bg-slate-700">
                <div className="h-3 w-[82%] rounded-full bg-gradient-to-r from-cyan-400 to-violet-500"></div>
              </div>
            </div>

          </div>
        </motion.div>

      </div>
    </section>
  );
}