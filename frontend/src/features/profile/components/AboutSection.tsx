import { Compass, GraduationCap, MapPin } from '@phosphor-icons/react';
import { type AboutVariant, type ProfileData } from '@/types/portfolio';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

interface AboutSectionProps {
  profile: ProfileData;
  title?: string | null;
  description?: string | null;
  variant?: AboutVariant;
}

export function AboutSection({
  profile,
  title,
  variant = 'split-facts',
}: AboutSectionProps) {
  const showCareerDirection =
    profile.show_career_direction && Boolean(profile.career_direction?.trim());

  const hasContent =
    Boolean(profile.about_content) ||
    Boolean(profile.creative_quote) ||
    showCareerDirection ||
    Boolean(profile.university);

  if (!hasContent) return null;

  return (
    <section id="about" className="portfolio-section">
      <div className="portfolio-container space-y-12">
        {/* Editorial Manifesto Quote Breather — high-craft contrast after dark Screening Room */}
        {profile.creative_quote && (
          <ScrollReveal>
            <blockquote className="font-editorial max-w-[34ch] text-[clamp(1.625rem,3.4vw,2.65rem)] italic leading-[1.3] tracking-[-0.015em] text-[var(--color-heading)]">
              {profile.creative_quote}
            </blockquote>
          </ScrollReveal>
        )}

        <div
          className={
            variant === 'editorial-block'
              ? 'max-w-3xl space-y-8 border-t border-[var(--color-border)] pt-10'
              : 'grid gap-10 border-t border-[var(--color-border)] pt-10 lg:grid-cols-12 lg:gap-12'
          }
        >
          {/* Narrative */}
          <ScrollReveal className={variant === 'editorial-block' ? 'space-y-4' : 'lg:col-span-7 space-y-4'}>
            <h2 className="font-display text-[length:var(--text-h2)] font-bold tracking-[var(--tracking-h2)] text-[var(--color-heading)]">
              {title || 'Góc nhìn & Định hướng'}
            </h2>
            {profile.about_content && (
              <div className="max-w-[var(--measure-prose)] space-y-4 text-[length:var(--text-body-lg)] leading-[var(--leading-body-lg)] text-[var(--color-body)]">
                {profile.about_content.split('\n\n').map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            )}
          </ScrollReveal>

          {/* Focused Studio Fact Rail (no redundant CV repetition) */}
          <ScrollReveal
            delayMs={70}
            className={variant === 'editorial-block' ? '' : 'lg:col-span-5'}
          >
            <dl className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
              {showCareerDirection && (
                <div className="py-4">
                  <dt className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
                    <Compass size={15} weight="regular" aria-hidden="true" />
                    <span>Định hướng nghề nghiệp</span>
                  </dt>
                  <dd className="mt-1.5 text-[length:var(--text-body)] font-semibold text-[var(--color-heading)]">
                    {profile.career_direction}
                  </dd>
                </div>
              )}

              {(profile.major || profile.university) && (
                <div className="py-4">
                  <dt className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    <GraduationCap size={15} weight="regular" aria-hidden="true" />
                    <span>Chuyên ngành</span>
                  </dt>
                  <dd className="mt-1 text-[length:var(--text-body)] text-[var(--color-heading)]">
                    {profile.major}
                    {profile.university ? (
                      <span className="block text-[length:var(--text-sm)] text-[var(--color-muted)]">
                        {profile.university}
                      </span>
                    ) : null}
                  </dd>
                </div>
              )}

              {profile.location && (
                <div className="py-4">
                  <dt className="flex items-center gap-2 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                    <MapPin size={15} weight="regular" aria-hidden="true" />
                    <span>Cơ sở làm việc</span>
                  </dt>
                  <dd className="mt-1 text-[length:var(--text-body)] text-[var(--color-heading)]">
                    {profile.location}
                  </dd>
                </div>
              )}
            </dl>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
