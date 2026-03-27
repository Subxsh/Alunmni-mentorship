import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute, PublicRoute } from './routes/ProtectedRoute';

// Pages
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import Logout from './pages/Logout';

// Student Pages
import StudentDashboard from './pages/StudentDashboard';
import StudentAlumniPage from './pages/StudentAlumniPage';
import StudentMessages from './pages/StudentMessages';

// Alumni Pages
import AlumniDashboard from './pages/AlumniDashboard';
import AlumniProfilePage from './pages/AlumniProfilePage';
import AlumniMentorshipRequests from './pages/AlumniMentorshipRequests';
import AlumniMessages from './pages/AlumniMessages';

// Admin Pages
import AdminDashboard from './pages/AdminDashboard';

// Legacy Pages
import Profile from './pages/Profile';
import AlumniList from './pages/AlumniList';
import AlumniProfile from './pages/AlumniProfile';

import './styles/global.css';
import './styles/layout.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/"
            element={
              <PublicRoute>
                <Home />
              </PublicRoute>
            }
          />
          
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
          
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />

          {/* ============================================ */}
          {/*          STUDENT ROUTES                      */}
          {/* ============================================ */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/profile"
            element={
              <ProtectedRoute requiredRole="student">
                <Profile />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/alumni"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentAlumniPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/alumni-directory"
            element={
              <ProtectedRoute requiredRole="student">
                <Navigate to="/student/alumni" replace />
              </ProtectedRoute>
            }
          />

          <Route
            path="/student/requests"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentDashboard />
              </ProtectedRoute>
            }
          />


          <Route
            path="/student/messages"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentMessages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/messages/:userId"
            element={
              <ProtectedRoute requiredRole="student">
                <StudentMessages />
              </ProtectedRoute>
            }
          />

          {/* ============================================ */}
          {/*          ALUMNI ROUTES                       */}
          {/* ============================================ */}
          <Route
            path="/alumni/dashboard"
            element={
              <ProtectedRoute requiredRole="alumni">
                <AlumniDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/alumni/profile"
            element={
              <ProtectedRoute requiredRole="alumni">
                <AlumniProfilePage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/alumni/requests"
            element={
              <ProtectedRoute requiredRole="alumni">
                <AlumniMentorshipRequests />
              </ProtectedRoute>
            }
          />

          <Route
            path="/alumni/messages"
            element={
              <ProtectedRoute requiredRole="alumni">
                <AlumniMessages />
              </ProtectedRoute>
            }
          />

          <Route
            path="/alumni/messages/:userId"
            element={
              <ProtectedRoute requiredRole="alumni">
                <AlumniMessages />
              </ProtectedRoute>
            }
          />

          {/* ============================================ */}
          {/*          ADMIN ROUTES                        */}
          {/* ============================================ */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/students"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/alumni"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/requests"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/resources"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/feedback"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ============================================ */}
          {/*          LEGACY ROUTES (Backward Compat)     */}
          {/* ============================================ */}
          <Route path="/student-dashboard" element={<Navigate to="/student/dashboard" replace />} />
          <Route path="/alumni-dashboard" element={<Navigate to="/alumni/dashboard" replace />} />
          <Route path="/admin-dashboard" element={<Navigate to="/admin/dashboard" replace />} />

          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            }
          />

          {/* Alumni Directory - STUDENTS ONLY (alumni cannot view other alumni) */}
          <Route
            path="/alumni"
            element={
              <ProtectedRoute requiredRole="student">
                <AlumniList />
              </ProtectedRoute>
            }
          />

          <Route
            path="/alumni/:id"
            element={
              <ProtectedRoute requiredRole="student">
                <AlumniProfile />
              </ProtectedRoute>
            }
          />

          <Route path="/logout" element={<Logout />} />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
