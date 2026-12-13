import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { SchoolDashboard } from './pages/SchoolDashboard';
import { SchoolProfilePage } from './pages/SchoolProfilePage';
import { CollegeDashboard } from './pages/CollegeDashboard';
import { CollegeProfilePage } from './pages/CollegeProfilePage';
import { ClubsPage } from './pages/ClubsPage';
import { RequestsPage } from './pages/RequestsPage';
import { OfferingsPage } from './pages/OfferingsPage';
import { ProposalsPage } from './pages/ProposalsPage';
import { NegotiationWorkspacePage } from './pages/NegotiationWorkspacePage';
import { SessionsPage } from './pages/SessionsPage';
import { SessionDetailPage } from './pages/SessionDetailPage';
import { OversightDashboard } from './pages/OversightDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { NotificationsPage } from './pages/NotificationsPage';

function WithLayout({ children }) {
  return <AppLayout>{children}</AppLayout>;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* School Management */}
          <Route
            path="/school/dashboard"
            element={
              <ProtectedRoute allowedRoles={['school_management']}>
                <WithLayout><SchoolDashboard /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/school/profile"
            element={
              <ProtectedRoute allowedRoles={['school_management']}>
                <WithLayout><SchoolProfilePage /></WithLayout>
              </ProtectedRoute>
            }
          />

          {/* College Management */}
          <Route
            path="/college/dashboard"
            element={
              <ProtectedRoute allowedRoles={['college_management']}>
                <WithLayout><CollegeDashboard /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/college/profile"
            element={
              <ProtectedRoute allowedRoles={['college_management']}>
                <WithLayout><CollegeProfilePage /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/college/clubs"
            element={
              <ProtectedRoute allowedRoles={['college_management']}>
                <WithLayout><ClubsPage /></WithLayout>
              </ProtectedRoute>
            }
          />

          {/* Shared Authenticated Workflows */}
          <Route
            path="/requests"
            element={
              <ProtectedRoute>
                <WithLayout><RequestsPage /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/offerings"
            element={
              <ProtectedRoute>
                <WithLayout><OfferingsPage /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/proposals"
            element={
              <ProtectedRoute allowedRoles={['school_management', 'college_management', 'platform_admin']}>
                <WithLayout><ProposalsPage /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/negotiations/:proposalId"
            element={
              <ProtectedRoute>
                <WithLayout><NegotiationWorkspacePage /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sessions"
            element={
              <ProtectedRoute>
                <WithLayout><SessionsPage /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/sessions/:id"
            element={
              <ProtectedRoute>
                <WithLayout><SessionDetailPage /></WithLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <WithLayout><NotificationsPage /></WithLayout>
              </ProtectedRoute>
            }
          />

          {/* Government Oversight */}
          <Route
            path="/oversight/dashboard"
            element={
              <ProtectedRoute allowedRoles={['government_oversight', 'platform_admin']}>
                <WithLayout><OversightDashboard /></WithLayout>
              </ProtectedRoute>
            }
          />

          {/* Platform Admin */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['platform_admin']}>
                <WithLayout><AdminDashboard /></WithLayout>
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
