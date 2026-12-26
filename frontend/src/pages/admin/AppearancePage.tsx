import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Desktop, DeviceMobile, Warning } from '@phosphor-icons/react';
import { apiClient } from '@/services/api-client';
import {
  type ColorConfig,
  type PortfolioSettings,
  type PublicPortfolioPayload,
  type TemplateKey,
  type ThemeKey,
} from '@/types/portfolio';
import { contrastRatio } from '@/utils/contrast';

const TEMPLATES: { key: TemplateKey; title: string; desc: string }[] = [
  {
    key: 'editorial-mint',
    title: 'Editorial Mint (Cinema Monograph)',
    desc: 'Hero sáng Editorial Mint + Screening Room nền tối cho dự án.',
  },
  {
    key: 'cinematic-dark',
    title: "Cinematic Dark (Director's Cut)",
    desc: 'Bố cục tối điện ảnh, khung hình widescreen tràn viền.',
  },
  {
    key: 'creative-grid',
    title: 'Creative Grid (Print Magazine)',
    desc: 'Bố cục tạp chí bất đối xứng, contact sheet & lưới hairline.',
  },
];

const THEMES: { key: ThemeKey; label: string; bg: string; primary: string }[] = [
  { key: 'editorial-mint', label: 'Editorial Mint', bg: '#F6F7F3', primary: '#1E7A69' },
  { key: 'cinematic-dark', label: 'Cinematic Dark', bg: '#101413', primary: '#4EC4AC' },
  { key: 'warm-neutral', label: 'Warm Neutral', bg: '#FAF7F2', primary: '#9E4A2C' },
  { key: 'bold-creative', label: 'Bold Creative', bg: '#F8F7F4', primary: '#1D4ED8' },
];

export function AppearancePage() {
  const qc = useQueryClient();
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');
  const [notice, setNotice] = useState<string | null>(null);

  const { data: settings } = useQuery({
    queryKey: ['admin', 'settings'],
    queryFn: () => apiClient.get<PortfolioSettings>('/admin/settings'),
  });

  const { data: preview } = useQuery({
    queryKey: ['admin', 'preview'],
    queryFn: () => apiClient.get<PublicPortfolioPayload>('/admin/preview'),
  });

  const [templateKey, setTemplateKey] = useState<TemplateKey>('editorial-mint');
  const [themeKey, setThemeKey] = useState<ThemeKey>('editorial-mint');
  const [colors, setColors] = useState<ColorConfig>({});

  useEffect(() => {
    if (!settings) return;
    setTemplateKey(settings.template_key);
    setThemeKey(settings.theme_key);
    setColors(settings.color_config || {});
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: () =>
      apiClient.patch<PortfolioSettings>('/admin/settings', {
        template_key: templateKey,
        theme_key: themeKey,
        color_config: colors,
      }),
    onSuccess: () => {
      setNotice('Đã lưu cấu hình giao diện. Thay đổi không ảnh hưởng dữ liệu nội dung.');
      void qc.invalidateQueries({ queryKey: ['admin', 'settings'] });
      void qc.invalidateQueries({ queryKey: ['public', 'portfolio'] });
    },
  });

  const bodyBgRatio = contrastRatio(colors.body, colors.background);
  const lowContrastWarning = bodyBgRatio !== null && bodyBgRatio < 4.5;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-[24px] font-bold text-[#18201E]">
            Giao diện, Theme & Xem trước
          </h1>
          <p className="text-[14px] text-[#52605C]">
            Tách biệt hoàn toàn Template (bố cục) và Theme (màu sắc). Giao diện Admin luôn giữ tông trung tính.
          </p>
        </div>
        <button
          type="button"
          onClick={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          className="min-h-[42px] rounded-lg bg-[#1E7A69] px-5 py-2 text-[14px] font-semibold text-white hover:bg-[#176254] cursor-pointer"
        >
          {saveMutation.isPending ? 'Đang lưu...' : 'Lưu cấu hình giao diện'}
        </button>
      </div>

      {notice && (
        <div role="status" className="rounded-lg border border-[#BBF7D0] bg-[#ECFDF3] px-4 py-2.5 text-[13px] font-medium text-[#15803D]">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-3">
            <h2 className="font-display text-[16px] font-bold">1. Chọn Template (3 mẫu hoàn chỉnh)</h2>
            {TEMPLATES.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTemplateKey(t.key)}
                className={`w-full rounded-lg border-2 p-3.5 text-left transition-colors cursor-pointer ${
                  templateKey === t.key
                    ? 'border-[#1E7A69] bg-[#F4FAF8]'
                    : 'border-[#E4E7EC] hover:border-[#98A2B3]'
                }`}
              >
                <p className="text-[14px] font-bold text-[#18201E]">{t.title}</p>
                <p className="mt-0.5 text-[12px] text-[#52605C]">{t.desc}</p>
              </button>
            ))}
          </div>

          <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4">
            <h2 className="font-display text-[16px] font-bold">2. Chọn Theme Preset</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {THEMES.map((th) => (
                <button
                  key={th.key}
                  type="button"
                  onClick={() => {
                    setThemeKey(th.key);
                    setColors({});
                  }}
                  className={`flex items-center gap-2.5 rounded-lg border-2 p-2.5 text-left cursor-pointer ${
                    themeKey === th.key ? 'border-[#1E7A69] bg-[#F4FAF8]' : 'border-[#E4E7EC]'
                  }`}
                >
                  <span
                    className="h-5 w-5 rounded-full border border-black/15"
                    style={{ backgroundColor: th.primary }}
                  />
                  <span className="text-[13px] font-medium">{th.label}</span>
                </button>
              ))}
            </div>

            <div className="border-t border-[#E4E7EC] pt-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[13px] font-semibold">Tùy chỉnh màu sắc (tùy chọn)</h3>
                <button
                  type="button"
                  onClick={() => setColors({})}
                  className="text-[12px] font-medium text-[#1E7A69] hover:underline cursor-pointer"
                >
                  Khôi phục mặc định
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3 text-[12px]">
                {(
                  [
                    ['background', 'Nền (Background)'],
                    ['surface', 'Bề mặt (Surface)'],
                    ['primary', 'Màu chính (Primary)'],
                    ['heading', 'Tiêu đề (Heading)'],
                    ['body', 'Văn bản (Body)'],
                    ['border', 'Đường viền (Border)'],
                  ] as const
                ).map(([field, label]) => (
                  <label key={field} className="flex flex-col gap-1">
                    <span className="text-[#52605C]">{label}</span>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={colors[field] || '#1E7A69'}
                        onChange={(e) => setColors({ ...colors, [field]: e.target.value })}
                        className="h-8 w-10 rounded border border-[#D0D5DD] cursor-pointer"
                      />
                      <span className="font-mono text-[11px] text-[#344054]">
                        {colors[field] || 'Mặc định'}
                      </span>
                    </div>
                  </label>
                ))}
              </div>

              {lowContrastWarning && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] p-3 text-[12px] text-[#B45309]"
                >
                  <Warning size={16} className="mt-0.5 shrink-0" />
                  <span>
                    Cảnh báo tương phản thấp ({bodyBgRatio}:1, chuẩn WCAG AA cần ≥ 4.5:1 giữa màu chữ và nền).
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Desktop / Mobile Preview Pane */}
        <div className="rounded-xl border border-[#E4E7EC] bg-white p-5 space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4E7EC] pb-3">
            <h2 className="font-display text-[16px] font-bold">Xem trước trực tiếp (Preview)</h2>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                  viewport === 'desktop' ? 'bg-[#18201E] text-white' : 'border border-[#D0D5DD]'
                }`}
              >
                <Desktop size={14} /> Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                  viewport === 'mobile' ? 'bg-[#18201E] text-white' : 'border border-[#D0D5DD]'
                }`}
              >
                <DeviceMobile size={14} /> Mobile
              </button>
            </div>
          </div>

          <div className="flex justify-center overflow-x-auto rounded-lg bg-[#EAECF0] p-4">
            <div
              data-template={templateKey}
              data-theme={themeKey}
              style={{
                width: viewport === 'mobile' ? '375px' : '100%',
                ...(colors.background ? { '--color-bg': colors.background } : {}),
                ...(colors.surface ? { '--color-surface': colors.surface } : {}),
                ...(colors.primary ? { '--color-primary': colors.primary } : {}),
                ...(colors.heading ? { '--color-heading': colors.heading } : {}),
                ...(colors.body ? { '--color-body': colors.body } : {}),
                ...(colors.border ? { '--color-border': colors.border } : {}),
              } as React.CSSProperties}
              className="overflow-hidden rounded-lg border border-black/10 bg-[var(--color-bg)] text-[var(--color-body)] shadow-md transition-all"
            >
              <div className="p-6 space-y-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-primary)]">
                  PREVIEW · {templateKey.toUpperCase()} / {themeKey.toUpperCase()}
                </p>
                <h3 className="font-display text-[28px] font-extrabold leading-[1.1] text-[var(--color-heading)]">
                  {preview?.profile.display_name || 'Creative Student Portfolio'}
                </h3>
                <p className="text-[14px] text-[var(--color-body)]">
                  {preview?.profile.headline || 'Tuyên ngôn định vị cá nhân'}
                </p>
                {preview?.profile.show_career_direction && preview?.profile.career_direction && (
                  <p className="text-[12px] font-semibold text-[var(--color-primary)]">
                    Định hướng: {preview.profile.career_direction}
                  </p>
                )}
              </div>
              <div className="bg-[var(--color-screening-bg)] p-6 text-[var(--color-screening-body)]">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-screening-accent)]">
                  SCREENING ROOM · {preview?.projects.length ?? 0} DỰ ÁN (BAO GỒM NHÁP)
                </p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {(preview?.projects || []).slice(0, 2).map((p) => (
                    <div
                      key={p.id}
                      className="rounded border border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] p-3"
                    >
                      <p className="text-[13px] font-bold text-[var(--color-screening-heading)]">
                        {p.title}
                      </p>
                      <p className="mt-1 text-[11px] text-[var(--color-screening-muted)]">
                        {p.publication_status.toUpperCase()} · {p.tags.map((t) => t.name).join(', ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
