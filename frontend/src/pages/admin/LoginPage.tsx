import { type FormEvent, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeSlash, LockKey } from '@phosphor-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient, ApiClientError } from '@/services/api-client';

export function LoginPage() {
  const [accessCode, setAccessCode] = useState('');
  const [showCode, setShowCode] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const from = (location.state as { from?: string } | null)?.from || '/admin';

  const loginMutation = useMutation({
    mutationFn: (code: string) => apiClient.post('/auth/login', { access_code: code }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      navigate(from, { replace: true });
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!accessCode.trim()) return;
    loginMutation.mutate(accessCode.trim());
  };

  const errorMessage =
    loginMutation.error instanceof ApiClientError
      ? loginMutation.error.message
      : loginMutation.error
        ? 'Không thể kết nối đến máy chủ xác thực.'
        : null;

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F8F9FA] px-4 text-[#18201E]">
      <div className="w-full max-w-[400px] rounded-xl border border-[#E4E7EC] bg-white p-7 shadow-xs">
        <div className="mb-6 space-y-2 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F2EC] text-[#1E7A69]">
            <LockKey size={22} weight="regular" aria-hidden="true" />
          </div>
          <h1 className="font-display text-[22px] font-bold text-[#18201E]">
            Đăng nhập Quản trị Portfolio
          </h1>
          <p className="text-[13px] text-[#52605C]">
            Nhập mã truy cập Owner để quản lý nội dung, media và giao diện.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="owner-access-code"
              className="mb-1.5 block text-[13px] font-medium text-[#344054]"
            >
              Mã truy cập Owner
            </label>
            <div className="relative">
              <input
                id="owner-access-code"
                type={showCode ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={accessCode}
                onChange={(e) => setAccessCode(e.target.value)}
                placeholder="Nhập mã truy cập..."
                className="w-full rounded-lg border border-[#D0D5DD] bg-white py-2.5 pl-3.5 pr-11 text-[14px] text-[#18201E] focus:border-[#1E7A69] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCode((s) => !s)}
                aria-label={showCode ? 'Ẩn mã truy cập' : 'Hiện mã truy cập'}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded text-[#667085] hover:text-[#18201E] cursor-pointer"
              >
                {showCode ? <EyeSlash size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-[13px] text-[#B91C1C]"
            >
              {errorMessage}
            </div>
          )}

          <button
            type="submit"
            disabled={loginMutation.isPending}
            className="min-h-[44px] w-full rounded-lg bg-[#1E7A69] px-4 py-2.5 text-[14px] font-semibold text-white hover:bg-[#176254] transition-colors cursor-pointer disabled:opacity-60"
          >
            {loginMutation.isPending ? 'Đang xác thực...' : 'Đăng nhập'}
          </button>
        </form>

        <div className="mt-6 border-t border-[#E4E7EC] pt-4 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52605C] hover:text-[#1E7A69]"
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>Quay lại Public Portfolio</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
