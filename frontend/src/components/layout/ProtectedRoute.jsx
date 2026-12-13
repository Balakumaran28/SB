import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Spinner } from '../ui/FeedbackUI';

export function getRoleHomePath(role) {
  switch (role) {
    case 'school_management':
      return '/school/dashboard';
    case 'college_management':
      return '/college/dashboard';
    case 'government_oversight':
      return '/oversight/dashboard';
    case 'platform_admin':
      return '/admin/dashboard';
    default:
      return '/';
  }
}

export function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Spinner />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  return children;
}
