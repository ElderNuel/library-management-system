import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Frontend route guard for UX redirection; backend NestJS JwtAuthGuard/guards
// remain the actual enforcement boundary on protected API endpoints.
export default function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const hasStoredToken =
    Boolean(window.localStorage.getItem('token')) ||
    Boolean(window.localStorage.getItem('library_jwt_token'));

  if (!isAuthenticated && !hasStoredToken) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}