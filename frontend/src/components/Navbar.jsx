import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FaBars, FaGraduationCap, FaTimes } from "react-icons/fa";
import { FiLogOut, FiUser } from "react-icons/fi";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/useAuth";

const publicLinks = [
  { name: "Home", to: "/" },
  { name: "Features", to: "/#features" },
  { name: "About", to: "/#stats" },
  { name: "Contact", to: "/#contact" },
];

const appLinks = [
  { name: "Dashboard", to: "/dashboard" },
  { name: "Resume AI", to: "/resume-analyzer" },
  { name: "Mock Interview", to: "/mock-interview" },
  { name: "Coding", to: "/coding-practice" },
  { name: "Skill Gap", to: "/skill-gap" },
  { name: "Roadmap", to: "/career-roadmap" },
  { name: "Internships", to: "/internships" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setIsOpen(false);
    navigate("/login");
  };

  const navLinks = isAuthenticated ? appLinks : publicLinks;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-slate-950/90 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          to={isAuthenticated ? "/dashboard" : "/"}
          className="flex items-center gap-3 text-lg font-semibold text-white transition duration-200 hover:text-cyan-400"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-cyan-500 to-violet-600 shadow-lg shadow-cyan-500/20">
            <FaGraduationCap className="h-5 w-5" />
          </span>
          <span className="tracking-wide">CareerPilot AI</span>
        </Link>

        <div className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) =>
            link.to.includes("#") ? (
              <a
                key={link.name}
                href={link.to}
                className="text-sm font-medium text-slate-300 transition duration-200 hover:text-white"
              >
                {link.name}
              </a>
            ) : (
              <NavLink
                key={link.name}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm font-medium transition duration-200 ${
                    isActive
                      ? "text-cyan-400"
                      : "text-slate-300 hover:text-white"
                  }`
                }
              >
                {link.name}
              </NavLink>
            )
          )}
        </div>

        <div className="hidden items-center gap-3 lg:flex">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-sm text-slate-200">
                <FiUser className="h-4 w-4 text-cyan-400" />
                <span className="max-w-[140px] truncate font-medium">
                  {user?.full_name}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-rose-400/40 hover:bg-rose-500/10 hover:text-rose-300"
              >
                <FiLogOut className="h-4 w-4" />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition duration-200 hover:scale-[1.03] hover:shadow-cyan-500/40"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label="Toggle navigation"
          onClick={() => setIsOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-full border border-white/10 bg-white/5 p-2 text-slate-200 transition duration-200 hover:bg-white/10 hover:text-white lg:hidden"
        >
          {isOpen ? (
            <FaTimes className="h-5 w-5" />
          ) : (
            <FaBars className="h-5 w-5" />
          )}
        </button>
      </nav>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-white/10 bg-slate-950/95 lg:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 sm:px-6">
              {navLinks.map((link) =>
                link.to.includes("#") ? (
                  <a
                    key={link.name}
                    href={link.to}
                    onClick={() => setIsOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
                  >
                    {link.name}
                  </a>
                ) : (
                  <NavLink
                    key={link.name}
                    to={link.to}
                    onClick={() => setIsOpen(false)}
                    className={({ isActive }) =>
                      `rounded-lg px-3 py-2 text-sm font-medium transition duration-200 ${
                        isActive
                          ? "bg-cyan-500/10 text-cyan-400"
                          : "text-slate-300 hover:bg-white/10 hover:text-white"
                      }`
                    }
                  >
                    {link.name}
                  </NavLink>
                )
              )}

              <div className="mt-2 flex flex-col gap-2 border-t border-white/10 pt-3">
                {isAuthenticated ? (
                  <>
                    <div className="px-3 py-1 text-xs text-slate-400">
                      Signed in as{" "}
                      <span className="font-semibold text-white">
                        {user?.full_name}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-300 hover:bg-rose-500/10"
                    >
                      <FiLogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setIsOpen(false)}
                      className="rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition duration-200 hover:bg-white/10 hover:text-white"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsOpen(false)}
                      className="rounded-lg bg-gradient-to-r from-cyan-500 to-violet-600 px-3 py-2 text-center text-sm font-semibold text-white shadow-lg shadow-cyan-500/20"
                    >
                      Get Started
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
