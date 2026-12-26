import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  FolderOpen,
  Images,
  Palette,
  SlidersHorizontal,
  Sparkle,
  UserCircle,
} from '@phosphor-icons/react';
import { apiClient } from '@/services/api-client';

interface DashboardMetrics {
  projects_published: number;
  projects_draft: number;
  skills_published: number;
  skills_draft: number;
  media_count: number;
  sections_enabled: number;
  is_public: boolean;
  display_name: string;
}

export function DashboardPage() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: () => apiClient.get<DashboardMetrics>('/admin/dashboard'),
  });

  if (isLoading) {
    return <div className="py-12 text-[14px] text-[#52605C]">Đang tải số liệu tổng quan...</div>;
  }

  if (isError || !data) {
    return (
      <div className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-[14px] text-[#B91C1C]">
        Không thể tải dữ liệu Dashboard từ API.
      </div>
    );
  }

  const statCards = [
    {
      label: 'Dự án đã công khai',
      value: data.projects_published,
      sub: `${data.projects_draft} bản nháp`,
      icon: FolderOpen,
      to: '/admin/projects',
    },
    {
      label: 'Kỹ năng công khai',
      value: data.skills_published,
      sub: `${data.skills_draft} bản nháp`,
      icon: Sparkle,
      to: '/admin/skills',
    },
    {
      label: 'Tài nguyên Media',
      value: data.media_count,
      sub: 'Ảnh & Video ngoài',
      icon: Images,
      to: '/admin/media',
    },
    {
      label: 'Section đang bật',
      value: `${data.sections_enabled}/8`,
      sub: 'Tùy chỉnh thứ tự',
      icon: SlidersHorizontal,
      to: '/admin/sections',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-[24px] font-bold text-[#18201E]">
            Xin chào, {data.display_name || 'Owner'}
          </h1>
          <p className="text-[14px] text-[#52605C]">
            Tổng quan nội dung thực tế và trạng thái hiển thị của Portfolio.
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 self-start rounded-full px-3.5 py-1.5 text-[12px] font-semibold ${
            data.is_public
              ? 'bg-[#ECFDF3] text-[#15803D] border border-[#BBF7D0]'
              : 'bg-[#FFFBEB] text-[#B45309] border border-[#FDE68A]'
          }`}
        >
          <span
            className={`h-2 w-2 rounded-full ${data.is_public ? 'bg-[#15803D]' : 'bg-[#B45309]'}`}
          />
          {data.is_public ? 'Portfolio đang công khai' : 'Portfolio đang ẩn (Nháp)'}
        </span>
      </div>

      {/* Real Database Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="rounded-xl border border-[#E4E7EC] bg-white p-5 transition-colors hover:border-[#1E7A69]"
            >
              <div className="flex items-center justify-between text-[#52605C]">
                <span className="text-[13px] font-medium">{card.label}</span>
                <Icon size={20} className="text-[#1E7A69]" aria-hidden="true" />
              </div>
              <p className="mt-3 font-display text-[28px] font-bold tabular-nums text-[#18201E]">
                {card.value}
              </p>
              <p className="mt-1 text-[12px] text-[#667085]">{card.sub}</p>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="rounded-xl border border-[#E4E7EC] bg-white p-6">
        <h2 className="font-display text-[17px] font-bold text-[#18201E]">Lối tắt quản trị</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              to: '/admin/projects/new',
              title: 'Thêm dự án mới',
              desc: 'Gắn nhiều tag, ảnh bìa & video',
              icon: FolderOpen,
            },
            {
              to: '/admin/profile',
              title: 'Hồ sơ & Định hướng',
              desc: 'Cập nhật users.career_direction',
              icon: UserCircle,
            },
            {
              to: '/admin/media',
              title: 'Tải lên Media',
              desc: 'Upload ảnh & lưu link video',
              icon: Images,
            },
            {
              to: '/admin/appearance',
              title: 'Giao diện & Preview',
              desc: 'Đổi Template, Theme & màu sắc',
              icon: Palette,
            },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="group flex flex-col justify-between rounded-lg border border-[#E4E7EC] bg-[#F8F9FA] p-4 transition-colors hover:border-[#1E7A69] hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <Icon size={20} className="text-[#1E7A69]" aria-hidden="true" />
                  <ArrowRight
                    size={16}
                    className="text-[#667085] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1E7A69]"
                  />
                </div>
                <div className="mt-3">
                  <p className="text-[14px] font-semibold text-[#18201E]">{action.title}</p>
                  <p className="mt-0.5 text-[12px] text-[#667085]">{action.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
