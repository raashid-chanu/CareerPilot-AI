import { FaGithub, FaLinkedin, FaRocket } from "react-icons/fa";

const quickLinks = ["Home", "Features", "Dashboard", "Contact"];
const aiTools = ["Resume Analyzer", "Mock Interview", "Skill Gap Analyzer", "Career Roadmap"];

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#0F172A] px-6 py-16 text-slate-300 sm:px-8 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/20">
                <FaRocket className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">CareerPilot AI</h3>
            </div>
            <p className="mt-4 text-sm leading-7 text-slate-400">
              AI-powered career coaching for engineering students focused on resumes, interviews, skill growth, and internship success.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.25em] text-white">Quick Links</h4>
            <ul className="mt-4 space-y-3 text-sm">
              {quickLinks.map((link) => (
                <li key={link}>
                  <a href="#" className="transition hover:text-cyan-300">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.25em] text-white">AI Tools</h4>
            <ul className="mt-4 space-y-3 text-sm">
              {aiTools.map((tool) => (
                <li key={tool}>
                  <span className="text-slate-400">{tool}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-[0.25em] text-white">Contact</h4>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a href="mailto:hello@careerpilot.ai" className="transition hover:text-cyan-300">
                  hello@careerpilot.ai
                </a>
              </li>
              <li>
                <a href="https://www.linkedin.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 transition hover:text-cyan-300">
                  <FaLinkedin className="h-4 w-4" />
                  LinkedIn
                </a>
              </li>
              <li>
                <a href="https://github.com" target="_blank" rel="noreferrer" className="flex items-center gap-2 transition hover:text-cyan-300">
                  <FaGithub className="h-4 w-4" />
                  GitHub
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 text-center text-sm text-slate-500">
          © 2026 CareerPilot AI. Built with React, FastAPI & AI.
        </div>
      </div>
    </footer>
  );
}
