
import { Navigate } from 'react-router-dom';
import { useAuth } from './AuthContext';

function ProtectedRoute({ children }) {

    const { user } = useAuth();

    // If user is not logged in, redirect to Login
    if (!user) {
        return <Navigate to="/login" replace />;
    }

    // If user is logged in, display the protected page
    return children;
}

export default ProtectedRoute;
