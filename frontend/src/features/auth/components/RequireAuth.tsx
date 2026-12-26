import { type ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '@/services/api-client';

interface OwnerSession {
  id: string;
  email: string | null;
  career_direction: string | null;
}

export function RequireAuth({ children }: { children: ReactNode }) {
  const location = useLocation();

  const { data, isLoading, isError } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () => apiClient.get<OwnerSession>('/auth/me'),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F8F9FA] text-[#52605C]">
        <div className="text-[14px] font-medium">Đang kiểm tra phiên đăng nhập...</div>
      </div>
    );
  }

  if (isError || !data) {
    return <Navigate to="/admin/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}
