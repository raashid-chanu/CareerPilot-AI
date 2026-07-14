import { motion } from "framer-motion";
import {
  FaGoogle,
  FaMicrosoft,
  FaAmazon,
  FaRobot,
} from "react-icons/fa";

const companies = [
  {
    name: "Google",
    icon: FaGoogle,
    accent: "from-[#4285F4] to-[#34A853]",
  },
  {
    name: "Microsoft",
    icon: FaMicrosoft,
    accent: "from-[#F65314] to-[#7CBB00]",
  },
  {
    name: "Amazon",
    icon: FaAmazon,
    accent: "from-[#FF9900] to-[#146EB4]",
  },
  {
    name: "NVIDIA",
    icon: FaRobot,
    accent: "from-[#76B900] to-[#00BFA5]",
  },
  {
    name: "OpenAI",
    icon: FaRobot,
    accent: "from-[#7C3AED] to-[#22D3EE]",
  },
  {
    name: "IBM",
    icon: FaRobot,
    accent: "from-[#0062D0] to-[#00A8FF]",
  },
];

export default function TrustedCompanies() {
  return (
    <section className="relative overflow-hidden bg-[#0F172A] text-white">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"></div>

      <div className="mx-auto max-w-7xl px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mx-auto max-w-3xl text-center"
        >
          <p className="mb-4 inline-flex rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300">
            Trusted by Students Preparing for Careers at
          </p>

          <h2 className="text-4xl font-bold">
            Top Tech Companies
          </h2>

          <p className="mt-4 text-slate-300">
            CareerPilot AI helps students prepare for placements in the world's
            leading technology companies.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {companies.map((company, index) => {
            const Icon = company.icon;

            return (
              <motion.div
                key={company.name}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.1,
                }}
                whileHover={{
                  y: -8,
                  scale: 1.03,
                }}
                className="rounded-3xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl"
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${company.accent}`}
                >
                  <Icon className="text-3xl text-white" />
                </div>

                <h3 className="mt-6 text-2xl font-semibold">
                  {company.name}
                </h3>

                <p className="mt-3 text-slate-400">
                  Prepare yourself for placement opportunities with AI-powered
                  resume analysis, mock interviews, coding practice and career
                  guidance.
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
