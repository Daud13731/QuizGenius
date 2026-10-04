import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import QuizGeniusLogo from "./QuizGeniusLogo";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileMenuOpen]);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsMobileMenuOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  useEffect(() => {
    const desktopQuery = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setIsMobileMenuOpen(false);
    };
    desktopQuery.addEventListener("change", handleChange);
    return () => desktopQuery.removeEventListener("change", handleChange);
  }, []);

  const isTeacher = user?.role === "teacher";
  const isStudent = user?.role === "student";

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Features", path: "/features" },
    { name: "Pricing", path: "/pricing" },
    { name: "About QuizGenius", path: "/about" },
    { name: "Contact Us", path: "/contact" },
  ];

  return (
    <header className="fixed inset-x-0 top-0 z-[60] px-4 pt-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 -z-10 bg-[#070709]/70 lg:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}

        <nav className="flex h-16 w-full items-center justify-between rounded-[18px] border border-white/15 bg-[#12121A]/90 px-3 shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9),0_10px_40px_-16px_rgba(99,102,241,0.35)] backdrop-blur-xl sm:px-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center"
            aria-label="QuizGenius home"
          >
            <QuizGeniusLogo />
          </Link>

          {/* Desktop navigation */}
          <div className="hidden items-center gap-0.5 lg:flex">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.name}
                  to={link.path}
                  className={`rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? "bg-white/[0.06] text-[#F8FAFC]"
                      : "text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </div>

          {/* Right actions */}
          <div className="hidden items-center gap-2 lg:flex">
            {user ? (
              <>
                {(isTeacher || isStudent) && (
                  <Link
                    to={isTeacher ? "/teacher/dashboard" : "/student/dashboard"}
                    className="rounded-lg px-3.5 py-2 text-sm font-medium text-[#94A3B8] transition-colors duration-200 hover:bg-white/[0.04] hover:text-[#F8FAFC]"
                  >
                    Dashboard
                  </Link>
                )}
                <Link
                  to="/quiz/join"
                  className="rounded-xl border border-[#6366F1]/35 px-4 py-2 text-sm font-semibold text-[#818CF8] transition-colors duration-200 hover:border-[#6366F1]/60 hover:bg-[#6366F1]/10 hover:text-[#A5B4FC]"
                >
                  Join Quiz
                </Link>
                <button
                  onClick={logout}
                  className="rounded-xl p-2 text-[#94A3B8] transition-colors duration-200 hover:bg-white/5 hover:text-[#F8FAFC]"
                  title="Logout"
                  aria-label="Logout"
                >
                  <LogOut className="h-5 w-5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="rounded-xl px-4 py-2 text-sm font-medium text-[#F8FAFC] transition-colors duration-200 hover:bg-white/5"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_30px_-12px_rgba(99,102,241,0.9)] transition-all duration-200 hover:brightness-110 hover:shadow-[0_12px_34px_-10px_rgba(99,102,241,1)]"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 text-[#E2E8F0] transition-colors duration-200 hover:bg-white/5 lg:hidden"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </nav>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div
            id="mobile-menu"
            className="mt-3 overflow-hidden rounded-[18px] border border-white/10 bg-[#0D0D14] shadow-[0_18px_50px_-20px_rgba(0,0,0,0.9)] lg:hidden"
          >
            <div className="max-h-[calc(100vh-7rem)] overflow-y-auto p-3">
              <div className="flex flex-col gap-1">
                {navLinks.map((link) => {
                  const isActive = location.pathname === link.path;
                  return (
                    <Link
                      key={link.name}
                      to={link.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`rounded-xl px-4 py-3 text-sm font-medium transition-colors duration-200 ${
                        isActive
                          ? "bg-white/[0.06] text-[#F8FAFC]"
                          : "text-[#94A3B8] hover:bg-white/[0.04] hover:text-[#F8FAFC]"
                      }`}
                    >
                      {link.name}
                    </Link>
                  );
                })}
                <hr className="my-2 border-white/10" />
                {user ? (
                  <>
                    {isTeacher && (
                      <Link
                        to="/teacher/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="rounded-xl px-4 py-3 text-sm font-medium text-[#94A3B8] transition-colors duration-200 hover:bg-white/[0.04] hover:text-[#F8FAFC]"
                      >
                        Teacher Dashboard
                      </Link>
                    )}
                    {isStudent && (
                      <Link
                        to="/student/dashboard"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="rounded-xl px-4 py-3 text-sm font-medium text-[#94A3B8] transition-colors duration-200 hover:bg-white/[0.04] hover:text-[#F8FAFC]"
                      >
                        Student Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setIsMobileMenuOpen(false);
                      }}
                      className="rounded-xl px-4 py-3 text-left text-sm font-medium text-[#EF4444] transition-colors duration-200 hover:bg-[#EF4444]/10"
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="rounded-xl border border-white/10 px-4 py-3 text-center text-sm font-medium text-[#F8FAFC] transition-colors duration-200 hover:bg-white/5"
                    >
                      Login
                    </Link>
                    <Link
                      to="/register"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] px-4 py-3 text-center text-sm font-semibold text-white transition-[filter] duration-200 hover:brightness-110"
                    >
                      Get Started Free
                    </Link>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}