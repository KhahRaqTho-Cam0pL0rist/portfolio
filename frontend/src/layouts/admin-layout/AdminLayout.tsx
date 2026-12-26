import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Briefcase,
  Eye,
  FolderOpen,
  GearSix,
  GraduationCap,
  Images,
  Layout,
  List,
  Palette,
  Path,
  SignOut,
  SlidersHorizontal,
  Sparkle,
  UserCircle,
  X,
} from '@phosphor-icons/react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clsx } from 'clsx';
import { apiClient } from '@/services/api-client';

const NAV_GROUPS = [
  {
    label: 'Tổng quan',
    items: [{ to: '/admin', label: 'Dashboard', icon: Layout, end: true }],
  },
  {
    label: 'Nội dung Portfolio',
    items: [
      { to: '/admin/profile', label: 'Hồ sơ & Định hướng', icon: UserCircle },
      { to: '/admin/projects', label: 'Dự án & Tags', icon: FolderOpen },
      { to: '/admin/skills', label: 'Kỹ năng', icon: Sparkle },
      { to: '/admin/experience', label: 'Kinh nghiệm', icon: Briefcase },
      { to: '/admin/education', label: 'Học vấn', icon: GraduationCap },
      { to: '/admin/workflow', label: 'Quy trình', icon: Path },
    ],
  },
  {
    label: 'Tài nguyên & Hiển thị',
    items: [
      { to: '/admin/media', label: 'Media Library', icon: Images },
      { to: '/admin/sections', label: 'Quản lý Section', icon: SlidersHorizontal },
      { to: '/admin/appearance', label: 'Giao diện & Theme', icon: Palette },
    ],
  },
  {
    label: 'Hệ thống',
    items: [{ to: '/admin/settings', label: 'Cài đặt tài khoản', icon: GearSix }],
  },
];

/**
 * Isolated Operate-Mode Admin Shell.
 * Deliberately decoupled from Public Portfolio themes so editing stays legible and calm.
 */
export function AdminLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    document.title = 'Portfolio Studio CMS — Quản trị';
  }, []);

  const logoutMutation = useMutation({
    mutationFn: () => apiClient.post('/auth/logout'),
    onSuccess: () => {
      queryClient.clear();
      navigate('/admin/login', { replace: true });
    },
  });

  const navContent = (
    <div className="flex h-full flex-col bg-white text-[#18201E]">
      <div className="flex h-15 items-center justify-between border-b border-[#E4E7EC] px-5">
        <Link to="/admin" className="font-display flex items-center gap-2.5 font-bold text-[#18201E]">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#1E7A69] text-[11px] font-bold text-white">
            CMS
          </span>
          <span className="text-[15px]">Portfolio Studio</span>
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Đóng thanh điều hướng"
          className="flex h-9 w-9 items-center justify-center rounded-md text-[#52605C] hover:bg-[#F2F4F7] lg:hidden cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <nav aria-label="Điều hướng quản trị" className="flex-1 space-y-5 overflow-y-auto p-3.5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#667085]">
              {group.label}
            </p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      end={'end' in item ? item.end : false}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        clsx(
                          'flex min-h-[40px] items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors',
                          isActive
                            ? 'bg-[#E8F2EC] text-[#176254] font-semibold'
                            : 'text-[#344054] hover:bg-[#F2F4F7] hover:text-[#18201E]'
                        )
                      }
                    >
                      <Icon size={18} weight="regular" aria-hidden="true" />
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-[#E4E7EC] p-3.5">
        <button
          type="button"
          onClick={() => logoutMutation.mutate()}
          disabled={logoutMutation.isPending}
          className="flex min-h-[40px] w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer disabled:opacity-50"
        >
          <SignOut size={18} aria-hidden="true" />
          <span>{logoutMutation.isPending ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div data-surface="admin" className="min-h-screen bg-[#F8F9FA] text-[#18201E]">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[252px] border-r border-[#E4E7EC] lg:block">
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="absolute inset-y-0 left-0 w-[264px] shadow-xl">{navContent}</aside>
        </div>
      )}

      {/* Main Column */}
      <div className="lg:pl-[252px]">
        <header className="sticky top-0 z-20 flex h-15 items-center justify-between gap-4 border-b border-[#E4E7EC] bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Mở menu quản trị"
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#D0D5DD] text-[#344054] lg:hidden cursor-pointer"
            >
              <List size={20} />
            </button>
            <span className="text-[14px] font-semibold text-[#18201E]">
              Khu vực quản trị Owner
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/admin/appearance"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D0D5DD] bg-white px-3.5 py-1.5 text-[13px] font-medium text-[#344054] hover:border-[#1E7A69] hover:text-[#1E7A69] transition-colors"
            >
              <Eye size={16} aria-hidden="true" />
              <span>Xem trước</span>
            </Link>
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#1E7A69] px-3.5 py-1.5 text-[13px] font-medium text-white hover:bg-[#176254] transition-colors"
            >
              <span>Xem trang Public</span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1120px] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
