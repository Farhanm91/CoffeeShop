import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { Coffee } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import type { UserRole } from '../types';

export function ProtectedRoute({
  allowedRoles = ['super_admin', 'admin', 'staff'],
  children,
}: {
  allowedRoles?: UserRole[];
  children: ReactNode;
}) {
  const { currentUser, hasRole, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-coffee-black text-coffee-cream">
        <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-coffee-charcoal px-5 py-4">
          <Coffee className="h-5 w-5 animate-pulse text-coffee-gold" aria-hidden="true" />
          <span className="text-sm font-semibold">Checking dashboard access</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!hasRole(allowedRoles)) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
