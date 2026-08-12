import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, LogOut } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isMobileMenuOpen]);

  const isTeacher = user?.role === "teacher";
  const isStudent = user?.role === "student";

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Features", path: "/features" },
    { name: "Pricing", path: "/pricing" },
    { name: "About Us", path: "/about" },
    { name: "Contact Us", path: "/contact" },
  ];

  return (
    <nav
      className={`fixed w-full z-50 transition-all duration-300 animate-slide-down ${
        isScrolled ? "navbar-premium" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[68px]">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3">
            <div className="w-9 h-9 bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <svg
                className="w-5 h-5 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
            </div>
            <span className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-cyan-400 bg-clip-text text-transparent">
              QuizGenius
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  location.pathname === link.path
                    ? "text-[#818CF8]"
                    : "text-[#94A3B8] hover:text-[#F8FAFC]"
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          {/* Right actions */}
          <div className="hidden lg:flex items-center space-x-3">
            {user ? (
              <>
                {isTeacher && (
                  <Link
                    to="/teacher/dashboard"
                    className="px-5 py-2.5 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-all"
                  >
                    Dashboard
                  </Link>
                )}
                {isStudent && (
                  <Link
                    to="/student/dashboard"
                    className="px-5 py-2.5 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] transition-all"
                  >
                    Dashboard
                  </Link>
                )}
                <Link
                  to="/quiz/join"
                  className="px-5 py-2.5 text-sm font-semibold text-[#6366F1] border border-[#6366F1]/30 rounded-xl hover:bg-[#6366F1]/10 transition-all"
                >
                  Join Quiz
                </Link>
                <button
                  onClick={logout}
                  className="p-2.5 rounded-xl hover:bg-white/5 transition-all"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5 text-[#94A3B8]" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/quiz/join"
                  className="px-5 py-2.5 text-sm font-semibold text-[#6366F1] border border-[#6366F1]/30 rounded-xl hover:bg-[#6366F1]/10 transition-all"
                >
                  Join Quiz
                </Link>
                <Link
                  to="/login"
                  className="px-5 py-2.5 text-sm font-medium border border-white/15 text-[#F8FAFC] rounded-xl hover:bg-white/5 transition-all"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 text-sm font-semibold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-xl hover:brightness-110 hover:-translate-y-0.5 transition-all shadow-lg shadow-indigo-500/25"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="lg:hidden flex items-center space-x-2">
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2.5 rounded-xl hover:bg-white/5"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-white" />
              ) : (
                <Menu className="w-6 h-6 text-white" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden bg-[#0A0A0F] border-t border-white/5 px-4 py-6 overflow-y-auto max-h-[calc(100vh-68px)]">
          <div className="flex flex-col space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 rounded-xl transition-all"
              >
                {link.name}
              </Link>
            ))}
            <hr className="border-white/10 my-2" />
            {user ? (
              <>
                {isTeacher && (
                  <Link
                    to="/teacher/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-4 py-3 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 rounded-xl"
                  >
                    Teacher Dashboard
                  </Link>
                )}
                {isStudent && (
                  <Link
                    to="/student/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="px-4 py-3 text-sm font-medium text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-white/5 rounded-xl"
                  >
                    Student Dashboard
                  </Link>
                )}
                <button
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-4 py-3 text-sm font-medium text-[#EF4444] hover:bg-[#EF4444]/10 rounded-xl text-left"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 text-sm font-medium text-[#F8FAFC] border border-white/10 rounded-xl text-center hover:bg-white/5"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="px-4 py-3 text-sm font-semibold bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white rounded-xl text-center"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
