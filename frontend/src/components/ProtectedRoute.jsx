import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { getDefaultRouteForRole, normalizeRole } from '../utils/auth.js';

export default function ProtectedRoute({ children, allowedRoles = null }) {
  const { user, token } = useAuth();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const currentRole = normalizeRole(user.role);
    const acceptedRoles = allowedRoles.map(normalizeRole);

    if (!acceptedRoles.includes(currentRole)) {
      return <Navigate to={getDefaultRouteForRole(currentRole)} replace />;
    }
  }

  return children;
}
