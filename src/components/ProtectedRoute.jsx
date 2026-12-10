import { Navigate } from "react-router-dom";
import { useAuth } from "./auth";

const AuthLoading = () => (
  <div className="container py-5 text-center">
    <div className="spinner-border text-primary" role="status">
      <span className="visually-hidden">Checking session...</span>
    </div>
  </div>
);

export const ProtectedRoute = ({ children }) => {
  const { user, initializing } = useAuth();
  if (initializing) return <AuthLoading />;
  return user ? children : <Navigate to="/signin" replace />;
};

export const AdminRoute = ({ children }) => {
  const { user, initializing } = useAuth();
  if (initializing) return <AuthLoading />;
  if (!user) return <Navigate to="/signin" replace />;
  return user.role === "admin" ? children : <Navigate to="/" replace />;
};
