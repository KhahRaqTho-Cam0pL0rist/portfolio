import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowDown, ArrowUp } from '@phosphor-icons/react';
import { apiClient } from '@/services/api-client';
import { type PortfolioSectionConfig } from '@/types/portfolio';

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero / Mở đầu',
  projects: 'Tuyển tập dự án (Screening Room)',
  about: 'Giới thiệu & Định hướng',
  workflow: 'Quy trình sáng tạo',
  skills: 'Kỹ năng & Công cụ',
  experience: 'Kinh nghiệm thực tế',
  education: 'Học vấn',
  contact: 'Liên hệ',
};

export function SectionsPage() {
  const qc = useQueryClient();
  const [notice, setNotice] = useState<string | null>(null);

  const { data: sections = [] } = useQuery({
    queryKey: ['admin', 'sections'],
    queryFn: () => apiClient.get<PortfolioSectionConfig[]>('/admin/sections'),
  });

  const updateSection = useMutation({
    mutationFn: ({ key, payload }: { key: string; payload: Partial<PortfolioSectionConfig> }) =>
      apiClient.patch(`/admin/sections/${key}`, payload),
    onSuccess: () => {
      setNotice('Đã cập nhật cấu hình Section.');
      void qc.invalidateQueries({ queryKey: ['admin', 'sections'] });
      void qc.invalidateQueries({ queryKey: ['admin', 'dashboard'] });
      void qc.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (ordered: PortfolioSectionConfig[]) =>
      apiClient.patch('/admin/sections/reorder', {
        sections: ordered.map((s, idx) => ({ section_key: s.section_key, sort_order: idx + 1 })),
      }),
    onSuccess: () => {
      setNotice('Đã lưu thứ tự Section mới.');
      void qc.invalidateQueries({ queryKey: ['admin', 'sections'] });
      void qc.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });

  const move = (idx: number, dir: -1 | 1) => {
    const nextIdx = idx + dir;
    if (nextIdx < 0 || nextIdx >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(nextIdx, 0, moved);
    reorderMutation.mutate(copy);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[24px] font-bold text-[#18201E]">Quản lý Portfolio Sections</h1>
        <p className="text-[14px] text-[#52605C]">
          Bật/tắt và thay đổi thứ tự các Section trên Public Portfolio. Tắt Section không làm mất dữ liệu bên trong.
        </p>
      </div>

      {notice && (
        <div role="status" className="rounded-lg border border-[#BBF7D0] bg-[#ECFDF3] px-4 py-2.5 text-[13px] font-medium text-[#15803D]">
          {notice}
        </div>
      )}

      <div className="rounded-xl border border-[#E4E7EC] bg-white divide-y divide-[#E4E7EC]">
        {sections.map((s, idx) => (
          <div key={s.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[12px] text-[#667085]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <p className="font-semibold text-[15px] text-[#18201E]">
                  {SECTION_LABELS[s.section_key] || s.section_key}
                </p>
              </div>
              {s.title_override && (
                <p className="text-[12px] text-[#52605C]">Tiêu đề hiển thị: {s.title_override}</p>
              )}
            </div>

            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => move(idx, -1)}
                  aria-label={`Đẩy ${s.section_key} lên`}
                  className="flex h-8 w-8 items-center justify-center rounded border border-[#D0D5DD] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowUp size={14} />
                </button>
                <button
                  type="button"
                  disabled={idx === sections.length - 1}
                  onClick={() => move(idx, 1)}
                  aria-label={`Đẩy ${s.section_key} xuống`}
                  className="flex h-8 w-8 items-center justify-center rounded border border-[#D0D5DD] disabled:opacity-40 cursor-pointer"
                >
                  <ArrowDown size={14} />
                </button>
              </div>

              <label className="inline-flex items-center gap-2 text-[13px] font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={s.is_enabled}
                  disabled={s.section_key === 'hero'}
                  onChange={(e) =>
                    updateSection.mutate({
                      key: s.section_key,
                      payload: { is_enabled: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#1E7A69]"
                />
                <span>{s.is_enabled ? 'Đang bật' : 'Đang tắt'}</span>
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
