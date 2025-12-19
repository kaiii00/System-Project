import { Navigate } from "react-router-dom";

export default function PrivateRoute({ rolesAllowed, children }) {
  const role = localStorage.getItem("role");

  if (!role) {
    // Not logged in
    return <Navigate to="/" />;
  }

  if (!rolesAllowed.includes(role)) {
    // Logged in but role not allowed
    return <Navigate to="/dashboard" />;
  }

  return children;
}
