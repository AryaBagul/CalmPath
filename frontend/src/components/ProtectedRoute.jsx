import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children }) => {
    // In a real app, check for authentication token here.
    // For this prototype, we'll assume the user is "authenticated" 
    // if they navigate to these routes, or we could simple pass through.
    // To simulate "Auth UI Only", we will just render children.
    const isAuthenticated = true;

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
};

export default ProtectedRoute;
