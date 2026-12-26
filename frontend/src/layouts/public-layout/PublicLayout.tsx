import { type CSSProperties, type ReactNode } from 'react';
import { type PortfolioSettings } from '@/types/portfolio';
import { PublicHeader, type NavItem } from './PublicHeader';
import { PublicFooter } from './PublicFooter';

interface PublicLayoutProps {
  displayName: string;
  settings: PortfolioSettings;
  navItems: NavItem[];
  activeSectionId: string | null;
  isScrolled: boolean;
  hasContactSection: boolean;
  isDemo?: boolean;
  isSubPage?: boolean;
  children: ReactNode;
}

export function PublicLayout({
  displayName,
  settings,
  navItems,
  activeSectionId,
  isScrolled,
  hasContactSection,
  isDemo,
  isSubPage = false,
  children,
}: PublicLayoutProps) {
  const customVars: CSSProperties = {};
  const cc = settings.color_config;
  if (cc.background) (customVars as Record<string, string>)['--color-bg'] = cc.background;
  if (cc.surface) (customVars as Record<string, string>)['--color-surface'] = cc.surface;
  if (cc.primary) (customVars as Record<string, string>)['--color-primary'] = cc.primary;
  if (cc.heading) (customVars as Record<string, string>)['--color-heading'] = cc.heading;
  if (cc.body) (customVars as Record<string, string>)['--color-body'] = cc.body;
  if (cc.muted) (customVars as Record<string, string>)['--color-muted'] = cc.muted;
  if (cc.border) (customVars as Record<string, string>)['--color-border'] = cc.border;

  return (
    <div
      data-template={settings.template_key}
      data-theme={settings.theme_key}
      style={customVars}
      className="min-h-screen bg-[var(--color-bg)] text-[var(--color-body)] transition-colors duration-[var(--duration-ui)]"
    >
      <a
        href="#main-content"
        className="fixed left-4 top-4 z-[90] -translate-y-[200%] rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 py-2 text-[length:var(--text-sm)] font-medium text-[var(--color-on-primary)] transition-transform focus:translate-y-0"
      >
        Chuyển đến nội dung chính
      </a>

      <PublicHeader
        displayName={displayName}
        navItems={navItems}
        activeSectionId={activeSectionId}
        isScrolled={isScrolled}
        hasContactSection={hasContactSection}
        isSubPage={isSubPage}
      />

      <main id="main-content">{children}</main>

      <PublicFooter displayName={displayName} isDemo={isDemo} />
    </div>
  );
}
