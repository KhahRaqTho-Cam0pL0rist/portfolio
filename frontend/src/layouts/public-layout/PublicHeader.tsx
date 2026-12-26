import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, List, X } from '@phosphor-icons/react';
import { AnimatePresence, motion } from 'motion/react';
import { clsx } from 'clsx';
import { useReducedMotion } from '@/hooks/useReducedMotion';

export interface NavItem {
  id: string;
  label: string;
}

interface PublicHeaderProps {
  displayName: string;
  navItems: NavItem[];
  activeSectionId: string | null;
  isScrolled: boolean;
  hasContactSection: boolean;
  isSubPage?: boolean;
}

export function PublicHeader({
  displayName,
  navItems,
  activeSectionId,
  isScrolled,
  hasContactSection,
  isSubPage = false,
}: PublicHeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  const effectiveScrolled = isSubPage || isScrolled;

  return (
    <>
      <header
        data-scrolled={effectiveScrolled ? 'true' : 'false'}
        className="public-header"
      >
        <div className="portfolio-container flex h-full items-center justify-between gap-4">
          {/* Brand mark / Display name */}
          <Link
            to="/"
            className={clsx(
              'font-display inline-flex shrink-0 items-center gap-2.5 text-[15px] font-bold tracking-[-0.02em] text-[var(--color-heading)] transition-opacity duration-[var(--duration-nav)]',
              !effectiveScrolled && 'opacity-90 hover:opacity-100'
            )}
          >
            <span
              aria-hidden="true"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-primary)] text-[11px] font-bold tracking-[0.04em] text-[var(--color-on-primary)]"
            >
              {displayName
                .split(/[\s—-]+/)
                .filter((part) => part && !part.startsWith('['))
                .slice(0, 2)
                .map((part) => part[0])
                .join('')
                .toUpperCase()}
            </span>
            <span className="truncate max-w-[190px] sm:max-w-[240px]">{displayName}</span>
          </Link>

          {/* Desktop Navigation — subdued in Hero state, full sticky reveal after scroll */}
          <nav
            aria-label="Điều hướng chính"
            className={clsx(
              'hidden lg:flex items-center gap-5 xl:gap-6 transition-all duration-[var(--duration-nav)] ease-[var(--ease-standard)]',
              effectiveScrolled
                ? 'opacity-100 translate-y-0'
                : 'opacity-90 hover:opacity-100'
            )}
          >
            {navItems.map((item) => {
              const isActive = !isSubPage && activeSectionId === item.id;
              const href = isSubPage ? `/#${item.id}` : `#${item.id}`;
              return (
                <a
                  key={item.id}
                  href={href}
                  aria-current={isActive ? 'location' : undefined}
                  className={clsx(
                    'nav-link-indicator whitespace-nowrap py-1 text-[length:var(--text-sm)] font-medium transition-colors duration-[var(--duration-quick)]',
                    isActive
                      ? 'text-[var(--color-primary)]'
                      : 'text-[var(--color-body)] hover:text-[var(--color-heading)]'
                  )}
                >
                  {item.label}
                </a>
              );
            })}

            {hasContactSection && (
              <a
                href={isSubPage ? '/#contact' : '#contact'}
                className={clsx(
                  'inline-flex shrink-0 whitespace-nowrap min-h-[38px] items-center gap-1.5 rounded-[var(--radius-md)] px-4 py-1.5 text-[length:var(--text-sm)] font-medium transition-all duration-[var(--duration-nav)]',
                  effectiveScrolled
                    ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]'
                    : 'border border-[var(--color-border)] bg-[var(--color-surface)]/80 text-[var(--color-heading)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                )}
              >
                <span>Liên hệ</span>
                <ArrowUpRight size={15} weight="regular" aria-hidden="true" />
              </a>
            )}
          </nav>

          {/* Mobile & Tablet Menu Trigger (>= 44x44px touch target) */}
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Mở menu điều hướng"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)]/85 text-[var(--color-heading)] lg:hidden cursor-pointer"
          >
            <List size={22} weight="regular" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Mobile & Tablet Touch Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-[var(--z-mobile-drawer)] lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reducedMotion ? 0 : 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="absolute inset-0 bg-black/45"
              aria-hidden="true"
            />
            <motion.nav
              id="mobile-nav-drawer"
              aria-label="Điều hướng di động"
              initial={reducedMotion ? { opacity: 1 } : { x: '100%' }}
              animate={reducedMotion ? { opacity: 1 } : { x: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { x: '100%' }}
              transition={{ duration: reducedMotion ? 0 : 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="absolute inset-y-0 right-0 flex w-[82vw] max-w-[320px] flex-col bg-[var(--color-surface)] border-l border-[var(--color-border)] shadow-2xl"
            >
              <div className="flex h-14 items-center justify-between border-b border-[var(--color-border)] px-5">
                <span className="font-display text-[15px] font-bold text-[var(--color-heading)] truncate">
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Đóng menu điều hướng"
                  className="flex h-11 w-11 items-center justify-center rounded-[var(--radius-md)] text-[var(--color-heading)] hover:bg-[var(--color-surface-soft)] cursor-pointer"
                >
                  <X size={20} weight="regular" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-1 flex-col gap-1 overflow-y-auto p-4">
                {navItems.map((item) => {
                  const isActive = !isSubPage && activeSectionId === item.id;
                  const href = isSubPage ? `/#${item.id}` : `#${item.id}`;
                  return (
                    <a
                      key={item.id}
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={isActive ? 'location' : undefined}
                      className={clsx(
                        'flex min-h-[48px] items-center justify-between rounded-[var(--radius-md)] px-4 text-[length:var(--text-body)] font-medium transition-colors',
                        isActive
                          ? 'bg-[var(--color-surface-soft)] text-[var(--color-primary)]'
                          : 'text-[var(--color-heading)] hover:bg-[var(--color-surface-soft)]'
                      )}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="h-2 w-2 rounded-full bg-[var(--color-primary)]"
                        />
                      )}
                    </a>
                  );
                })}
              </div>

              {hasContactSection && (
                <div className="border-t border-[var(--color-border)] p-4">
                  <a
                    href={isSubPage ? '/#contact' : '#contact'}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[var(--radius-md)] bg-[var(--color-primary)] px-4 font-medium text-[var(--color-on-primary)]"
                  >
                    <span>Liên hệ ngay</span>
                    <ArrowUpRight size={18} weight="regular" aria-hidden="true" />
                  </a>
                </div>
              )}
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
