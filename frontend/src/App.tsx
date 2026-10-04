import type { ReactNode } from "react";
import { Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./contexts/ThemeContext";
import { AuthProvider } from "./contexts/AuthContext";
import Layout from "./components/Layout";
import MobileDashboardGuard from "./components/MobileDashboardGuard";
import RoleBasedRouteGuard from "./components/RoleBasedRouteGuard";
import Home from "./pages/Home";
import Pricing from "./pages/Pricing";
import About from "./pages/About";
import Contact from "./pages/Contact";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import TermsOfService from "./pages/TermsOfService";
import CookiePolicy from "./pages/CookiePolicy";
import FAQs from "./pages/FAQs";
import Features from "./pages/Features";
import TeacherSettings from "./pages/teacher/Settings";
import TeacherDashboard from "./pages/teacher/Dashboard";
import TeacherUpload from "./pages/teacher/Upload";
import TeacherQuizzes from "./pages/teacher/Quizzes";
import TeacherAnalytics from "./pages/teacher/Analytics";
import TeacherStudentResults from "./pages/teacher/StudentResults";
import TeacherStudents from "./pages/teacher/Students";
import TeacherCourses from "./pages/teacher/Courses";
import TeacherCourseDetail from "./pages/teacher/CourseDetail";
import TeacherSubscription from "./pages/teacher/Subscription";
import StudentDashboard from "./pages/student/Dashboard";
import StudentCourses from "./pages/student/Courses";
import StudentCourseDetail from "./pages/student/CourseDetail";
import StudentAvailableQuizzes from "./pages/student/AvailableQuizzes";
import StudentMyResults from "./pages/student/MyResults";
import StudentSubscription from "./pages/student/Subscription";
import StudentSettings from "./pages/student/Settings";
import QuizAttempt from "./pages/student/QuizAttempt";
import QuizResults from "./pages/student/QuizResults";
import JoinQuiz from "./pages/JoinQuiz";
import Login from "./pages/Login";
import Register from "./pages/Register";
import DocumentationPage from "./pages/DocumentationPage";
import ApiPage from "./pages/ApiPage";
import MobileNotice from "./pages/MobileNotice";
import { MOBILE_NOTICE_PATH } from "./hooks/useMobileViewport";

/**
 * Mobile-only layer. On a phone, a signed-in user sees the "works best on desktop"
 * notice instead of a dashboard; on a laptop/desktop this renders the page unchanged.
 */
function withMobileNotice(element: ReactNode) {
  return <MobileDashboardGuard>{element}</MobileDashboardGuard>;
}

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
            <Route path="features" element={<Features />} />
            <Route path="documentation" element={<DocumentationPage />} />
            <Route path="api" element={<ApiPage />} />
            <Route path="faq" element={<FAQs />} />
            <Route path="teacher/dashboard" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherDashboard />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/upload" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherUpload />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/quizzes" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherQuizzes />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/analytics" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherAnalytics />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/subscription" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherSubscription />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/students" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherStudents />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/courses" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherCourses />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/courses/:courseId" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherCourseDetail />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/results" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherStudentResults />)}
              </RoleBasedRouteGuard>
            } />
            <Route path="teacher/settings" element={
              <RoleBasedRouteGuard allowedRoles={['teacher']}>
                {withMobileNotice(<TeacherSettings />)}
              </RoleBasedRouteGuard>
            } />
          </Route>

          {/* Quiz attempt + results - standalone (no public Navbar/Footer) */}
          <Route path="/quiz/:id" element={<QuizAttempt />} />
          <Route path="/quiz/:id/results" element={<QuizResults />} />

{/* Student dashboard - DashboardShell (shared Navbar + sidebar), no Footer */}
           <Route path="/student/dashboard" element={
             <RoleBasedRouteGuard allowedRoles={['student']}>
               {withMobileNotice(<StudentDashboard />)}
             </RoleBasedRouteGuard>
           } />
           <Route path="/student/courses" element={
             <RoleBasedRouteGuard allowedRoles={['student']}>
               {withMobileNotice(<StudentCourses />)}
             </RoleBasedRouteGuard>
           } />
           <Route path="/student/courses/:courseId" element={
             <RoleBasedRouteGuard allowedRoles={['student']}>
               {withMobileNotice(<StudentCourseDetail />)}
             </RoleBasedRouteGuard>
           } />
           <Route path="/student/quizzes" element={
             <RoleBasedRouteGuard allowedRoles={['student']}>
               {withMobileNotice(<StudentAvailableQuizzes />)}
             </RoleBasedRouteGuard>
           } />
           <Route path="/student/results" element={
             <RoleBasedRouteGuard allowedRoles={['student']}>
               {withMobileNotice(<StudentMyResults />)}
             </RoleBasedRouteGuard>
           } />
           <Route path="/student/subscription" element={
             <RoleBasedRouteGuard allowedRoles={['student']}>
               {withMobileNotice(<StudentSubscription />)}
             </RoleBasedRouteGuard>
           } />
           <Route path="/student/settings" element={
             <RoleBasedRouteGuard allowedRoles={['student']}>
               {withMobileNotice(<StudentSettings />)}
             </RoleBasedRouteGuard>
           } />

          {/* Auth pages - full page design without Layout */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/quiz/join" element={<JoinQuiz />} />

          {/* Mobile notice - replaces the dashboard hand-off for signed-in phones */}
          <Route path={MOBILE_NOTICE_PATH} element={<MobileNotice />} />
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
