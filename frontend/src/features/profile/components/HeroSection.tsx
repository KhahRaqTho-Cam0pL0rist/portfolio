import { ArrowDownRight, Compass, Play } from '@phosphor-icons/react';
import { motion } from 'motion/react';
import { clsx } from 'clsx';
import { type HeroVariant, type ProfileData, type TemplateKey } from '@/types/portfolio';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { MediaImage } from '@/components/media/MediaImage';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface HeroSectionProps {
  profile: ProfileData;
  templateKey: TemplateKey;
  variant?: HeroVariant;
  isDemo?: boolean;
}

export function HeroSection({
  profile,
  templateKey,
  variant,
  isDemo = false,
}: HeroSectionProps) {
  const reducedMotion = useReducedMotion();

  const resolvedVariant: HeroVariant =
    variant ??
    (templateKey === 'cinematic-dark'
      ? 'editorial'
      : templateKey === 'creative-grid'
        ? 'centered'
        : 'split');

  const showCareerDirection =
    profile.show_career_direction && Boolean(profile.career_direction?.trim());

  const fadeUp = (delay: number) =>
    reducedMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.56, delay, ease: [0.16, 1, 0.3, 1] as const },
        };

  return (
    <section
      id="hero"
      className={clsx(
        'relative overflow-x-clip pt-24 pb-16 md:pt-28 md:pb-24',
        resolvedVariant === 'editorial' && 'min-h-[90vh] flex items-end pb-14 md:pb-20'
      )}
    >

      <div className="portfolio-container">
        {resolvedVariant === 'centered' ? (
          /* Concept 2 — Print Magazine & Contact Sheet (creative-grid) */
          <div className="space-y-8">
            <motion.div
              {...fadeUp(0)}
              className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4 text-[length:var(--text-xs)] uppercase tracking-[var(--tracking-label)] text-[var(--color-muted)]"
            >
              <span>{profile.eyebrow_label || 'MULTIMEDIA PORTFOLIO'}</span>
              <div className="flex items-center gap-3">
                {profile.location && <span>{profile.location}</span>}
                {isDemo && <Badge variant="demo">DEMO</Badge>}
              </div>
            </motion.div>

            <motion.h1
              {...fadeUp(0.05)}
              className="font-display text-[length:var(--text-hero)] font-extrabold leading-[var(--leading-hero)] tracking-[var(--tracking-hero)] text-[var(--color-heading)]"
            >
              {profile.display_name}
            </motion.h1>

            <motion.div
              {...fadeUp(0.1)}
              className="grid gap-6 border-t border-[var(--color-border)] pt-6 lg:grid-cols-12 lg:items-start"
            >
              <div className="lg:col-span-5 space-y-3">
                {profile.headline && (
                  <p className="text-[length:var(--text-body-lg)] leading-[var(--leading-body-lg)] text-[var(--color-heading)]">
                    {profile.headline}
                  </p>
                )}
                {showCareerDirection && (
                  <p className="flex items-start gap-2 text-[length:var(--text-sm)] text-[var(--color-primary)] font-medium">
                    <Compass size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
                    <span>{profile.career_direction}</span>
                  </p>
                )}
                <div className="pt-3 flex flex-wrap gap-3">
                  <Button href="#projects" variant="primary" size="lg" rightIcon={<ArrowDownRight size={18} />}>
                    Xem tuyển tập dự án
                  </Button>
                  <Button href="#contact" variant="secondary" size="lg">
                    Liên hệ
                  </Button>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="overflow-hidden border border-[var(--color-border)]">
                  <MediaImage
                    src={profile.hero_media?.url}
                    alt={profile.hero_media?.alt_text || profile.display_name}
                    aspectClassName="aspect-[16/10]"
                    focalPoint={profile.hero_media?.focal_point}
                    priority
                  />
                </div>
              </div>
            </motion.div>
          </div>
        ) : resolvedVariant === 'editorial' ? (
          /* Concept 3 — Director's Cut (cinematic-dark) */
          <div className="relative space-y-8">
            <motion.div
              {...fadeUp(0)}
              className="relative overflow-hidden rounded-[var(--radius-frame)] border border-[var(--color-border)]"
            >
              <MediaImage
                src={profile.hero_media?.url}
                alt={profile.hero_media?.alt_text || profile.display_name}
                aspectClassName="aspect-[4/5] sm:aspect-[16/9] lg:aspect-[21/10]"
                focalPoint={profile.hero_media?.focal_point}
                priority
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/82 via-black/30 to-black/10"
              />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-12">
                <div className="flex flex-wrap items-center gap-3 mb-3">
                  <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#4EC4AC]">
                    DIRECTOR&apos;S CUT · {profile.major || 'MULTIMEDIA'}
                  </span>
                  {isDemo && <Badge variant="demo">DEMO</Badge>}
                </div>
                <h1 className="font-display text-[length:var(--text-hero)] font-extrabold leading-[var(--leading-hero)] tracking-[var(--tracking-hero)] text-white">
                  {profile.display_name}
                </h1>
                {profile.headline && (
                  <p className="mt-3 max-w-2xl text-[length:var(--text-body-lg)] text-white/85">
                    {profile.headline}
                  </p>
                )}
              </div>
            </motion.div>

            <motion.div
              {...fadeUp(0.12)}
              className="flex flex-col gap-5 border-t border-[var(--color-border)] pt-6 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="space-y-1">
                {showCareerDirection && (
                  <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-heading)]">
                    <span className="text-[var(--color-primary)]">Định hướng: </span>
                    {profile.career_direction}
                  </p>
                )}
                {profile.availability_label && (
                  <p className="text-[length:var(--text-xs)] text-[var(--color-muted)]">
                    {profile.availability_label}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-3">
                <Button href="#projects" variant="primary" size="lg" leftIcon={<Play size={16} weight="fill" />}>
                  Vào Screening Room
                </Button>
                <Button href="#contact" variant="secondary" size="lg">
                  Liên hệ sản xuất
                </Button>
              </div>
            </motion.div>
          </div>
        ) : (
          /* Concept 1 — Cinema Monograph & Screening Room (Default editorial-mint) */
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-12">
            {/* Left Monumental Editorial Typography — zero CV clutter */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-5">
                <motion.div {...fadeUp(0)} className="flex flex-wrap items-center gap-3">
                  {profile.eyebrow_label && (
                    <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-primary)]">
                      {profile.eyebrow_label}
                    </span>
                  )}
                  {isDemo && <Badge variant="demo">DEMO</Badge>}
                </motion.div>

                <motion.h1
                  {...fadeUp(0.05)}
                  className="font-display text-[length:var(--text-hero)] font-extrabold leading-[var(--leading-hero)] tracking-[var(--tracking-hero)] text-[var(--color-heading)]"
                >
                  {profile.display_name}
                </motion.h1>

                {profile.headline && (
                  <motion.p
                    {...fadeUp(0.1)}
                    className="max-w-[46ch] text-[length:var(--text-body-lg)] leading-[1.6] text-[var(--color-body)]"
                  >
                    {profile.headline}
                  </motion.p>
                )}
              </div>

              {/* Clean Studio Credit Line + Primary Action */}
              <motion.div
                {...fadeUp(0.16)}
                className="space-y-6 border-t border-[var(--color-border)] pt-6"
              >
                {showCareerDirection && (
                  <div className="flex items-start gap-2.5 text-[length:var(--text-sm)]">
                    <Compass
                      size={18}
                      weight="regular"
                      className="mt-0.5 shrink-0 text-[var(--color-primary)]"
                      aria-hidden="true"
                    />
                    <p className="text-[var(--color-body)]">
                      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--color-muted)] mr-2">
                        Định hướng
                      </span>
                      <span className="font-semibold text-[var(--color-heading)]">
                        {profile.career_direction}
                      </span>
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4">
                  <Button
                    href="#projects"
                    variant="primary"
                    size="lg"
                    rightIcon={<ArrowDownRight size={18} />}
                  >
                    Vào Screening Room
                  </Button>
                  <Button href="#contact" variant="ghost" size="lg">
                    Liên hệ cộng tác
                  </Button>
                </div>
              </motion.div>
            </div>

            {/* Right Edge-to-Edge Unboxed Portrait Plate with Viewfinder Guides */}
            <motion.div
              {...fadeUp(0.14)}
              className="lg:col-span-5"
            >
              <div className="relative overflow-hidden rounded-[var(--radius-frame)] border border-[var(--color-border)] shadow-[var(--shadow-card)]">
                <MediaImage
                  src={profile.hero_media?.url}
                  alt={profile.hero_media?.alt_text || profile.display_name}
                  aspectClassName="aspect-[4/5]"
                  focalPoint={profile.hero_media?.focal_point}
                  priority
                />
                {profile.availability_label && (
                  <div className="flex items-center justify-between gap-2 border-t border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 text-[length:var(--text-xs)]">
                    <span className="inline-flex items-center gap-2 font-medium text-[var(--color-heading)]">
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 rounded-full bg-[var(--color-primary)]"
                      />
                      {profile.availability_label}
                    </span>
                    {profile.floating_labels?.[0] && (
                      <span className="font-mono text-[11px] text-[var(--color-muted)]">
                        {profile.floating_labels[0]}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </section>
  );
}
