import { motion } from "framer-motion";
import { FiPlayCircle } from "react-icons/fi";
import { Link } from "react-router-dom";

export default function CTA() {
  return (
    <section className="relative overflow-hidden bg-[#0F172A] px-6 py-20 text-white sm:px-8 lg:px-10">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
      <div className="absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500/15 blur-3xl" />
      <div className="absolute right-10 top-10 -z-10 h-56 w-56 rounded-full bg-violet-500/15 blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mx-auto max-w-6xl"
      >
        <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/70 p-8 shadow-2xl shadow-cyan-950/30 backdrop-blur-2xl sm:p-10 lg:p-14">
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/15 via-violet-500/10 to-slate-900/0" />
          <div className="relative mx-auto max-w-3xl text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300">
              <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
              Launch your career faster
            </div>

            <h2 className="text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ready to Launch Your Tech Career?
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-300">
              Practice technical interviews, sharpen coding skills, analyze your resume, and track internship applications in one AI-powered workspace.
            </p>

            <div className="mt-8 flex flex-col justify-center gap-4 sm:flex-row">
              <motion.div whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }}>
                <Link
                  to="/register"
                  className="inline-block w-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-8 py-3 text-center font-semibold text-white shadow-lg shadow-cyan-500/20 transition"
                >
                  Start Free
                </Link>
              </motion.div>

              <motion.a
                href="#features"
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={{ scale: 0.97 }}
                className="flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/10 px-8 py-3 font-semibold text-slate-100 backdrop-blur-md transition"
              >
                <FiPlayCircle className="text-lg" />
                Explore Features
              </motion.a>
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
