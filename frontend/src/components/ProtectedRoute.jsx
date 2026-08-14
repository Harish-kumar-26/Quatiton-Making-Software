import { Navigate, Outlet } from 'react-router-dom';
import useAuthStore from '../store/authStore';

export default function ProtectedRoute() {
  const { isAuthenticated, isTokenExpired, logout } = useAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (isTokenExpired()) {
    logout();
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}
