import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { RootState } from '@/features/store';
import React from 'react';

interface ProtectedRouteProps {
  adminOnly?: boolean;
}

type Props = ProtectedRouteProps & React.PropsWithChildren;

const ProtectedRoute = ({ adminOnly = false, children }: Props) => {
  const { userInfo } = useSelector((state: RootState) => state.auth);
  const location = useLocation();

  if (!userInfo) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && userInfo.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export default ProtectedRoute;