import { Navigate } from "react-router-dom";
import { isAdminAuthenticated } from "../../lib/adminAuth";
export function ProtectedRoute({ children }) {
    if (!isAdminAuthenticated()) {
        return <Navigate to="/admin/login" replace/>;
    }
    return <>{children}</>;
}
