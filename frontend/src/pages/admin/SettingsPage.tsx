import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/services/api-client';

export function SettingsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: owner } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: () =>
      apiClient.get<{ id: string; email: string | null; career_direction: string | null; last_login_at: string | null }>(
        '/auth/me'
      ),
  });

  const logoutMut = useMutation({
    mutationFn: () => apiClient.post('/auth/logout'),
    onSuccess: () => {
      qc.clear();
      navigate('/admin/login', { replace: true });
    },
  });

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-display text-[24px] font-bold text-[#18201E]">Cài đặt tài khoản</h1>
        <p className="text-[14px] text-[#52605C]">
          Thông tin phiên xác thực Owner duy nhất cho MVP.
        </p>
      </div>

      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6 space-y-4">
        <dl className="divide-y divide-[#E4E7EC] text-[14px]">
          <div className="py-3 flex justify-between">
            <dt className="text-[#52605C]">Email tài khoản</dt>
            <dd className="font-medium text-[#18201E]">{owner?.email || 'Chưa cấu hình'}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#52605C]">Định hướng (`users.career_direction`)</dt>
            <dd className="font-medium text-[#18201E]">{owner?.career_direction || 'Chưa nhập (NULL)'}</dd>
          </div>
          <div className="py-3 flex justify-between">
            <dt className="text-[#52605C]">Đăng nhập gần nhất</dt>
            <dd className="font-mono text-[13px] text-[#344054]">
              {owner?.last_login_at ? new Date(owner.last_login_at).toLocaleString('vi-VN') : '—'}
            </dd>
          </div>
        </dl>

        <div className="pt-2">
          <button
            type="button"
            onClick={() => logoutMut.mutate()}
            className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-2 text-[13px] font-semibold text-[#B91C1C] hover:bg-[#FEE2E2] cursor-pointer"
          >
            Đăng xuất phiên hiện tại
          </button>
        </div>
      </div>
    </div>
  );
}
