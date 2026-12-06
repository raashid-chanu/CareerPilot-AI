import { motion } from 'framer-motion';
import {
  FiBriefcase,
  FiCpu,
  FiFileText,
  FiMap,
  FiMic,
  FiZap,
} from 'react-icons/fi';

const features = [
  {
    icon: FiFileText,
    title: 'AI Resume Analyzer',
    description:
      'Analyze resumes, calculate ATS score, detect missing keywords and suggest improvements.',
  },
  {
    icon: FiCpu,
    title: 'Skill Gap Analysis',
    description:
      'Identify missing technical and soft skills based on your dream job.',
  },
  {
    icon: FiMic,
    title: 'AI Mock Interview',
    description:
      'Practice HR and technical interviews with real-time AI feedback.',
  },
  {
    icon: FiMap,
    title: 'Career Roadmap',
    description:
      'Generate a personalized learning roadmap powered by AI.',
  },
  {
    icon: FiBriefcase,
    title: 'Internship Tracker',
    description:
      'Track applications, interviews, and internship status.',
  },
  {
    icon: FiZap,
    title: 'AI Career Assistant',
    description:
      'Chat with an AI mentor for career guidance and placement preparation.',
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-[#0F172A] px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-400/10 px-3 py-1 text-sm font-medium text-cyan-300 backdrop-blur">
            <FiZap className="h-4 w-4" />
            Built for placement success
          </div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Everything You Need to Land Your Dream Job
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-300">
            CareerPilot AI combines powerful AI tools into one intelligent career platform.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.article
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -8, scale: 1.01 }}
                className="group rounded-3xl border border-white/10 bg-slate-900/70 p-6 shadow-lg shadow-cyan-950/30 backdrop-blur-xl transition duration-300 hover:border-cyan-400/30 hover:bg-slate-900"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500/20 to-violet-500/20 text-cyan-300 transition duration-300 group-hover:scale-110 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {feature.description}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
