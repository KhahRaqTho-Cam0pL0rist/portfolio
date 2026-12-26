import {
  ArrowUpRight,
  EnvelopeSimple,
  Globe,
  InstagramLogo,
  LinkedinLogo,
  Phone,
} from '@phosphor-icons/react';
import { type ContactVariant, type SocialLink } from '@/types/portfolio';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

interface ContactSectionProps {
  links: SocialLink[];
  title?: string | null;
  description?: string | null;
  variant?: ContactVariant;
}

function getLinkHref(link: SocialLink): string {
  if (link.platform === 'email') {
    return link.url.startsWith('mailto:') ? link.url : `mailto:${link.url}`;
  }
  if (link.platform === 'phone') {
    return link.url.startsWith('tel:') ? link.url : `tel:${link.url}`;
  }
  return link.url;
}

function renderPlatformIcon(platform: SocialLink['platform']) {
  const props = { size: 20, weight: 'regular' as const, 'aria-hidden': true as const };
  switch (platform) {
    case 'email':
      return <EnvelopeSimple {...props} />;
    case 'phone':
      return <Phone {...props} />;
    case 'linkedin':
      return <LinkedinLogo {...props} />;
    case 'instagram':
      return <InstagramLogo {...props} />;
    default:
      return <Globe {...props} />;
  }
}

export function ContactSection({
  links,
  title,
  description,
  variant = 'split',
}: ContactSectionProps) {
  const visibleLinks = links
    .filter((l) => l.is_visible)
    .sort((a, b) => a.sort_order - b.sort_order);

  if (visibleLinks.length === 0 && !description) return null;

  return (
    <section id="contact" className="portfolio-section border-t border-[var(--color-border)]">
      <div className="portfolio-container">
        <ScrollReveal>
          <div
            className={
              variant === 'centered'
                ? 'mx-auto max-w-2xl text-center space-y-6'
                : 'grid gap-10 lg:grid-cols-12 lg:items-start'
            }
          >
            <div className={variant === 'centered' ? 'space-y-4' : 'lg:col-span-6 space-y-4'}>
              <h2 className="font-display text-[length:var(--text-h1)] font-extrabold leading-[var(--leading-h1)] tracking-[var(--tracking-h1)] text-[var(--color-heading)]">
                {title || 'Cùng kết nối cho dự án tiếp theo'}
              </h2>
              {description && (
                <p className="max-w-[54ch] text-[length:var(--text-body-lg)] leading-[var(--leading-body-lg)] text-[var(--color-muted)]">
                  {description}
                </p>
              )}
            </div>

            <div className={variant === 'centered' ? '' : 'lg:col-span-6'}>
              <ul className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
                {visibleLinks.map((link) => {
                  const href = getLinkHref(link);
                  const isExternal = link.platform !== 'email' && link.platform !== 'phone';
                  return (
                    <li key={link.id}>
                      <a
                        href={href}
                        target={isExternal ? '_blank' : undefined}
                        rel={isExternal ? 'noopener noreferrer' : undefined}
                        className="group flex min-h-[60px] items-center justify-between gap-4 py-4 text-[var(--color-heading)] transition-colors hover:text-[var(--color-primary)]"
                      >
                        <span className="flex items-center gap-3.5">
                          <span className="text-[var(--color-primary)]">
                            {renderPlatformIcon(link.platform)}
                          </span>
                          <span className="font-medium text-[length:var(--text-body)]">
                            {link.label || link.url}
                          </span>
                        </span>
                        <ArrowUpRight
                          size={18}
                          weight="regular"
                          aria-hidden="true"
                          className="text-[var(--color-muted)] transition-transform duration-[var(--duration-quick)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--color-primary)]"
                        />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
