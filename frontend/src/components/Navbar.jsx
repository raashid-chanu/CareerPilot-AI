import { useState } from 'react';
import { Link } from 'react-router-dom';
import { FaBars, FaGraduationCap, FaTimes } from 'react-icons/fa';
import { AnimatePresence, motion } from 'framer-motion';

const navLinks = [
  { name: 'Home', to: '/' },
  { name: 'Features', to: '/features' },
  { name: 'About', to: '/about' },
  { name: 'Contact', to: '/contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="flex items-center gap-3 text-lg font-semibold text-white transition duration-200 hover:text-cyan-400"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-cyan-500/20">
            <FaGraduationCap className="h-5 w-5" />
          </span>
          <span className="tracking-wide">CareerPilot AI</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.name}
              to={link.to}
              className="text-sm font-medium text-slate-300 transition duration-200 hover:text-white"
            >
              {link.name}
            </Link>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/login"
            className="rounded-full px-4 py-2 font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
          >
            Login
          </Link>
          <Link
            to="/get-started"
            className="rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2.5 font-semibold text-white shadow-lg shadow-cyan-500/20 transition duration-200 hover:scale-[1.03] hover:shadow-cyan-500/40"
          >
            Get Started
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-slate-200 transition duration-200 hover:bg-white/10 hover:text-white md:hidden"
        >
          {isOpen ? <FaTimes className="h-5 w-5" /> : <FaBars className="h-5 w-5" />}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 bg-slate-950/95 md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.to}
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
                >
                  {link.name}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
                >
                  Login
                </Link>
                <Link
                  to="/get-started"
                  onClick={() => setIsOpen(false)}
                  className="rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-lg shadow-cyan-500/20"
                >
                  Get Started
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
