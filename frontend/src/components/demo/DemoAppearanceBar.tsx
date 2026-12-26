import { useState } from 'react';
import { Palette, X } from '@phosphor-icons/react';
import { clsx } from 'clsx';
import { type TemplateKey, type ThemeKey } from '@/types/portfolio';
import { useDemoPortfolio } from '@/app/DemoContext';

const TEMPLATES: { key: TemplateKey; label: string }[] = [
  { key: 'editorial-mint', label: 'Editorial Mint' },
  { key: 'cinematic-dark', label: 'Cinematic Dark' },
  { key: 'creative-grid', label: 'Creative Grid' },
];

const THEMES: { key: ThemeKey; label: string; swatch: string }[] = [
  { key: 'editorial-mint', label: 'Editorial Mint', swatch: '#1E7A69' },
  { key: 'cinematic-dark', label: 'Cinematic Dark', swatch: '#101413' },
  { key: 'warm-neutral', label: 'Warm Neutral', swatch: '#9E4A2C' },
  { key: 'bold-creative', label: 'Bold Creative', swatch: '#1D4ED8' },
];

/**
 * Prototype-only floating control (starts collapsed) so reviewers can verify
 * Template/Theme separation and opt-in Career Direction visibility in Phase C.
 */
export function DemoAppearanceBar() {
  const [open, setOpen] = useState(false);
  const { portfolio, setTemplate, setTheme, toggleCareerDirection } = useDemoPortfolio();

  return (
    <aside
      aria-label="Bộ chuyển đổi giao diện bản thử nghiệm DEMO"
      className="fixed bottom-4 right-4 z-[45]"
    >
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)]/95 px-4 py-2 text-[length:var(--text-xs)] font-semibold text-[var(--color-heading)] shadow-lg hover:border-[var(--color-primary)] cursor-pointer"
        >
          <Palette size={16} weight="regular" className="text-[var(--color-primary)]" aria-hidden="true" />
          <span>Demo Preview</span>
        </button>
      ) : (
        <div className="w-[316px] rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[var(--color-heading)] shadow-[var(--shadow-dialog)]">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
            <span className="text-[length:var(--text-xs)] font-bold uppercase tracking-[0.06em] text-[var(--color-primary)]">
              Phase C Demo Controls
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Đóng bảng chọn demo"
              className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-muted)] hover:bg-[var(--color-surface-soft)] cursor-pointer"
            >
              <X size={16} weight="regular" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3.5 space-y-4">
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
                Template (Bố cục)
              </p>
              <div className="grid grid-cols-1 gap-1.5">
                {TEMPLATES.map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTemplate(t.key)}
                    aria-pressed={portfolio.settings.template_key === t.key}
                    className={clsx(
                      'min-h-[36px] rounded-[var(--radius-sm)] px-3 py-1.5 text-left text-[length:var(--text-xs)] font-medium transition-colors cursor-pointer',
                      portfolio.settings.template_key === t.key
                        ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-heading)] hover:border-[var(--color-primary)]'
                    )}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
                Theme Preset (Màu sắc)
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {THEMES.map((th) => (
                  <button
                    key={th.key}
                    type="button"
                    onClick={() => setTheme(th.key)}
                    aria-pressed={portfolio.settings.theme_key === th.key}
                    className={clsx(
                      'inline-flex min-h-[36px] items-center gap-2 rounded-[var(--radius-sm)] px-2.5 py-1.5 text-[11px] font-medium transition-colors cursor-pointer',
                      portfolio.settings.theme_key === th.key
                        ? 'border-2 border-[var(--color-primary)] bg-[var(--color-surface-soft)] text-[var(--color-heading)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                      style={{ backgroundColor: th.swatch }}
                    />
                    <span className="truncate">{th.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-3">
              <span className="text-[length:var(--text-xs)] font-medium text-[var(--color-body)]">
                Hiển thị Career Direction
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={portfolio.profile.show_career_direction}
                onClick={toggleCareerDirection}
                className={clsx(
                  'relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer',
                  portfolio.profile.show_career_direction
                    ? 'bg-[var(--color-primary)]'
                    : 'bg-[var(--color-border)]'
                )}
              >
                <span
                  className={clsx(
                    'inline-block h-4 w-4 transform rounded-full bg-white transition-transform',
                    portfolio.profile.show_career_direction ? 'translate-x-6' : 'translate-x-1'
                  )}
                />
              </button>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}
