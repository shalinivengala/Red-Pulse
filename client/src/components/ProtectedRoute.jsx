import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { getDashboardPath } from '../utils/constants';

export const ProtectedRoute = ({ children, roles }) => {
  const { user, token } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!token || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
};

export const PublicRoute = ({ children }) => {
  const { user, token } = useSelector((state) => state.auth);

  if (token && user) {
    return <Navigate to={getDashboardPath(user.role)} replace />;
  }

  return children;
};
