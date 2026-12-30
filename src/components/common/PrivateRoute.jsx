// src/components/common/PrivateRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const PrivateRoute = ({ children, requireCategoryManager = false }) => {
  const { isAuthenticated, loading, user } = useAuth();
  
  if (loading) {
    return <div>Loading...</div>; // 
  }
  
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (requireCategoryManager && !user?.can_manage_categories) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

export default PrivateRoute;
