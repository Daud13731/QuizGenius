import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import CookiePolicy from "./pages/CookiePolicy";
import FAQs from "./pages/FAQs";
import Blog from "./pages/Blog";
import Features from "./pages/Features";
import TeacherSettings from "./pages/teacher/Settings";
import TeacherDashboard from "./pages/teacher/Dashboard";
import TeacherUpload from "./pages/teacher/Upload";
import TeacherQuizzes from "./pages/teacher/Quizzes";
import TeacherAnalytics from "./pages/teacher/Analytics";
import TeacherStudentResults from "./pages/teacher/StudentResults";
import TeacherStudents from "./pages/teacher/Students";
import StudentDashboard from "./pages/student/Dashboard";
import QuizAttempt from "./pages/student/QuizAttempt";
import QuizResults from "./pages/student/QuizResults";
import JoinQuiz from "./pages/JoinQuiz";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DocumentationPage from "./pages/DocumentationPage";
import ApiPage from "./pages/ApiPage";
import SystemStatusPage from "./pages/SystemStatusPage";
import CareersPage from "./pages/CareersPage";

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          {/* Pages with Layout (Navbar + Footer) */}
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="pricing" element={<Pricing />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="privacy" element={<PrivacyPolicy />} />
            <Route path="terms" element={<TermsOfService />} />
            <Route path="cookies" element={<CookiePolicy />} />
            <Route path="blog" element={<Blog />} />
            <Route path="features" element={<Features />} />
            <Route path="documentation" element={<DocumentationPage />} />
            <Route path="api" element={<ApiPage />} />
            <Route path="status" element={<SystemStatusPage />} />
            <Route path="careers" element={<CareersPage />} />
            <Route path="faq" element={<FAQs />} />
            <Route path="teacher/dashboard" element={<TeacherDashboard />} />
            <Route path="teacher/upload" element={<TeacherUpload />} />
            <Route path="teacher/quizzes" element={<TeacherQuizzes />} />
            <Route path="teacher/analytics" element={<TeacherAnalytics />} />
            <Route path="teacher/students" element={<TeacherStudents />} />
            <Route path="teacher/results" element={<TeacherStudentResults />} />
            <Route path="teacher/settings" element={<TeacherSettings />} />
            <Route path="student/dashboard" element={<StudentDashboard />} />
            <Route path="quiz/:id" element={<QuizAttempt />} />
            <Route path="quiz/:id/results" element={<QuizResults />} />
          </Route>

          {/* Auth pages - full page design without Layout */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/quiz/join" element={<JoinQuiz />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
