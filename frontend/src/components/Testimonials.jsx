import { motion } from "framer-motion";
import { FaStar } from "react-icons/fa";

const testimonials = [
  {
    name: "Rahul Sharma",
    college: "NIT Surathkal",
    initials: "RS",
    review:
      "CareerPilot AI helped me turn my resume into a recruiter-ready profile and boosted my confidence before interviews. The mock interview experience felt incredibly real.",
  },
  {
    name: "Ayesha Khan",
    college: "PA College of Engineering",
    initials: "AK",
    review:
      "The personalized feedback and roadmap made my placement prep much more focused. I finally felt prepared for internships and technical interviews.",
  },
  {
    name: "Arjun Reddy",
    college: "RV College",
    initials: "AR",
    review:
      "I loved how practical and structured everything felt. The AI suggestions were sharp, actionable, and helped me improve quickly.",
  },
];

export default function Testimonials() {
  return (
    <section className="relative overflow-hidden bg-[#0F172A] px-6 py-20 text-white sm:px-8 lg:px-10">
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950" />
      <div className="absolute left-10 top-10 -z-10 h-56 w-56 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="absolute bottom-0 right-10 -z-10 h-64 w-64 rounded-full bg-violet-500/10 blur-3xl" />

      <div className="mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mx-auto max-w-3xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-500/10 px-4 py-2 text-sm font-medium text-cyan-300 backdrop-blur">
            <span className="h-2.5 w-2.5 rounded-full bg-cyan-400" />
            Loved by students
          </div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl lg:text-5xl">
            Students Love CareerPilot AI
          </h2>
          <p className="mt-4 text-lg leading-8 text-slate-300">
            Designed to help engineering students structure their placement practice and build real interview confidence.
          </p>
        </motion.div>

        <div className="mt-14 grid gap-6 lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <motion.article
              key={testimonial.name}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: index * 0.08, ease: "easeOut" }}
              whileHover={{ y: -8, scale: 1.01 }}
              className="group rounded-[2rem] border border-white/10 bg-slate-900/70 p-7 shadow-2xl shadow-cyan-950/30 backdrop-blur-xl"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 text-lg font-semibold text-white shadow-lg shadow-cyan-500/20">
                  {testimonial.initials}
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{testimonial.name}</h3>
                  <p className="text-sm text-slate-400">{testimonial.college}</p>
                </div>
              </div>

              <div className="mt-5 flex gap-1 text-yellow-400">
                {Array.from({ length: 5 }).map((_, starIndex) => (
                  <FaStar key={starIndex} className="h-4 w-4" />
                ))}
              </div>

              <p className="mt-5 text-sm leading-7 text-slate-300">
                “{testimonial.review}”
              </p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
