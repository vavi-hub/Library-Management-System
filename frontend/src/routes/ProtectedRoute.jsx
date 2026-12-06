import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProtectedRoute = ({ allowedRoles }) => {

    const { user, loading } = useAuth();

    // Wait until authentication restoration finishes.
    if (loading) {
        return <div>Loading...</div>;
    }

    // Redirect unauthenticated users.
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // Check whether the user's role is permitted.
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <Outlet />;
};

export default ProtectedRoute;

