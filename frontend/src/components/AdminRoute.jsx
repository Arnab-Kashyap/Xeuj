import { Navigate, useLocation } from "react-router-dom";
import { getAdminToken } from "../utils/adminAuth";

function AdminRoute({ children }) {
  const location = useLocation();

  if (!getAdminToken()) {
    return (
      <Navigate to="/login" replace state={{ from: location.pathname }} />
    );
  }

  return children;
}

export default AdminRoute;