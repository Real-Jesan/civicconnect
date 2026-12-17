import { Navigate } from "react-router-dom";
import { getStoredToken, getStoredUser } from "../utils/api";

function ProtectedRoute({ children, allowedRoles }) {
  const token = getStoredToken();
  const user = getStoredUser();

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "Admin") return <Navigate to="/admin" replace />;
    if (user.role === "Authority") return <Navigate to="/authority" replace />;
    return <Navigate to="/citizen" replace />;
  }

  return children;
}

export default ProtectedRoute;