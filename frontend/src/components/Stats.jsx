import { motion } from 'framer-motion';

const stats = [
  { value: '7+', label: 'Practice Modules' },
  { value: '8-Point', label: 'Transparent ATS Rubric' },
  { value: '3 Modes', label: 'Text, Audio & Video' },
  { value: 'JS & Py', label: 'Sandboxed Coding' },
];

export default function Stats() {
  return (
    <section id="stats" className="bg-[#0F172A] px-4 py-20 text-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          className="mx-auto max-w-3xl text-center"
        >
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Built for Focused Placement Practice
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-300">
            Practice mock interviews, test your resume against real rubrics, and track every placement milestone in one place.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.article
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              whileHover={{ y: -8, scale: 1.01 }}
              className="rounded-3xl border border-white/10 bg-slate-900/70 p-8 text-center shadow-lg shadow-cyan-950/30 backdrop-blur-xl"
            >
              <p className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                {stat.value}
              </p>
              <p className="mt-3 text-sm font-medium uppercase tracking-[0.24em] text-slate-400">
                {stat.label}
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
