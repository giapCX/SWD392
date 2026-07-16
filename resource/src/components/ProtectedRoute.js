import { Navigate } from "react-router-dom";
import { useApp } from "../context/AppContext";

export default function ProtectedRoute({ children, role }) {
  const { user } = useApp();

  if (!user) return <Navigate to="/" />;

  if (role === "recruiter" && String(user.roleId) !== "2") {
    return <Navigate to="/jobs" />;
  }

  if (role === "admin" && String(user.roleId) !== "1") {
    return <Navigate to="/jobs" />;
  }

  return children;
}
