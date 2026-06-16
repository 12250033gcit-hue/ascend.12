import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import Layout from './components/Layout'
import LandingPage        from './pages/LandingPage'
import Login              from './pages/Login'
import SignupIndex        from './pages/SignupIndex'
import SignupConfirm      from './pages/SignupConfirm'
import OTPVerification    from './pages/OTPVerification'
import SetCredentials     from './pages/SetCredentials'
import SignupLoading      from './pages/SignupLoading'
import ForgotPassword     from './pages/ForgotPassword'
import Home               from './pages/Home'
import Courses            from './pages/Courses'
import CourseDetail       from './pages/CourseDetail'
import Scholarships       from './pages/Scholarships'
import Applications       from './pages/Applications'
import ApplicationDetail  from './pages/ApplicationDetail'
import Apply              from './pages/Apply'
import ApplicationSuccess from './pages/ApplicationSuccess'
import EligibleCourses      from './pages/EligibleCourses'
import EligibleScholarships from './pages/EligibleScholarships'
import Profile            from './pages/Profile'
import Notifications      from './pages/Notifications'
import Favourites         from './pages/Favourites'

/* Admin */
import AdminLogin         from './pages/admin/AdminLogin'
import AdminDashboard     from './pages/admin/AdminDashboard'

/* Super Admin */
import SuperAdminLogin    from './pages/superadmin/SuperAdminLogin'
import SuperAdminDashboard from './pages/superadmin/SuperAdminDashboard'

function ProtectedRoute({ children }) {
  const { user } = useAuth()
  return user ? children : <Navigate to="/login" replace />
}

function AdminRoute({ children }) {
  const ok = !!localStorage.getItem('ascend_admin')
  return ok ? children : <Navigate to="/admin-login" replace />
}

function SuperAdminRoute({ children }) {
  const ok = !!localStorage.getItem('ascend_superadmin')
  return ok ? children : <Navigate to="/superadmin-login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* ── Public ── */}
        <Route path="/"                    element={<LandingPage />} />
        <Route path="/login"               element={<Login />} />
        <Route path="/signup"              element={<SignupIndex />} />
        <Route path="/signup/confirm"      element={<SignupConfirm />} />
        <Route path="/signup/otp"          element={<OTPVerification />} />
        <Route path="/signup/credentials"  element={<SetCredentials />} />
        <Route path="/signup/loading"      element={<SignupLoading />} />
        <Route path="/forgot-password"     element={<ForgotPassword />} />

        {/* ── Student app ── */}
        <Route path="/home"             element={<ProtectedRoute><Layout><Home /></Layout></ProtectedRoute>} />
        <Route path="/eligible-courses"      element={<ProtectedRoute><Layout><EligibleCourses /></Layout></ProtectedRoute>} />
        <Route path="/eligible-scholarships" element={<ProtectedRoute><Layout><EligibleScholarships /></Layout></ProtectedRoute>} />
        <Route path="/courses"          element={<ProtectedRoute><Layout><Courses /></Layout></ProtectedRoute>} />
        <Route path="/courses/:id"      element={<ProtectedRoute><Layout><CourseDetail /></Layout></ProtectedRoute>} />
        <Route path="/scholarships"     element={<ProtectedRoute><Layout><Scholarships /></Layout></ProtectedRoute>} />
        <Route path="/applications"     element={<ProtectedRoute><Layout><Applications /></Layout></ProtectedRoute>} />
        <Route path="/applications/:id" element={<ProtectedRoute><Layout><ApplicationDetail /></Layout></ProtectedRoute>} />
        <Route path="/apply/:id/success" element={<ProtectedRoute><Layout><ApplicationSuccess /></Layout></ProtectedRoute>} />
        <Route path="/apply/:id/:step"  element={<ProtectedRoute><Layout><Apply /></Layout></ProtectedRoute>} />
        <Route path="/marks"            element={<Navigate to="/profile" replace />} />
        <Route path="/profile"          element={<ProtectedRoute><Layout><Profile /></Layout></ProtectedRoute>} />
        <Route path="/notifications"    element={<ProtectedRoute><Layout><Notifications /></Layout></ProtectedRoute>} />
        <Route path="/favourites"       element={<ProtectedRoute><Layout><Favourites /></Layout></ProtectedRoute>} />

        {/* ── College Admin ── */}
        <Route path="/admin-login"      element={<AdminLogin />} />
        <Route path="/admin"            element={<AdminRoute><AdminDashboard /></AdminRoute>} />

        {/* ── Super Admin ── */}
        <Route path="/superadmin-login" element={<SuperAdminLogin />} />
        <Route path="/superadmin"       element={<SuperAdminRoute><SuperAdminDashboard /></SuperAdminRoute>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
