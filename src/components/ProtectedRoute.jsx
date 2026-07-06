import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles = [], requiresApproval = false }) => {
  const { user, loading, isInitialized } = useAuth();
  const location = useLocation();

  // Show loading while authentication is being initialized
  if (loading || !isInitialized) {
    return <div className="loading">Loading...</div>;
  }

  // If no user is authenticated, redirect to home page
  if (!user) {
    return <Navigate to="/" state={{ from: location }} replace />;
  }

  // Check if user has required role
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  // For service provider routes that require approval (only for dashboard)
  if (user && user.role === 'service_provider' && requiresApproval) {
    if (user.applicationStatus === 'approved') {
      // Allow through to dashboard
      return children;
    } else if (user.applicationStatus === 'pending' || user.applicationStatus === 'rejected') {
      return <Navigate to="/application-status" replace />;
    } else {
      // applicationStatus === 'none' - they haven't applied yet
      return <Navigate to="/service-provider-application" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;