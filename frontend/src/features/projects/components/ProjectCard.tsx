import { Link } from 'react-router-dom';
import { ArrowUpRight, Images, Play } from '@phosphor-icons/react';
import { clsx } from 'clsx';
import { type Project } from '@/types/portfolio';
import { MediaImage } from '@/components/media/MediaImage';
import { VideoEmbedCard } from '@/components/media/VideoEmbedCard';
import { deriveVideoMediaFromUrl, resolveMediaPosterUrl } from '@/utils/video';

interface ProjectCardProps {
  project: Project;
  indexNumber: number;
  variant?: 'screening-lead' | 'editorial' | 'contact-sheet';
  isScreeningDark?: boolean;
}

export function ProjectCard({
  project,
  indexNumber,
  variant = 'editorial',
  isScreeningDark = true,
}: ProjectCardProps) {
  const indexLabel = String(indexNumber).padStart(2, '0');
  const year = project.start_date?.slice(0, 4) || '';
  const resolvedCover =
    project.cover_media ?? deriveVideoMediaFromUrl(project.external_url, project.title);
  const isVideo = resolvedCover?.media_type === 'video';
  const galleryCount = project.media_items.filter((m) => m.display_role === 'gallery').length;
  const primaryTags = project.tags.map((t) => t.name).join(' · ');

  const headingColor = isScreeningDark
    ? 'text-[var(--color-screening-heading)]'
    : 'text-[var(--color-heading)]';
  const bodyColor = isScreeningDark
    ? 'text-[var(--color-screening-body)]'
    : 'text-[var(--color-body)]';
  const mutedColor = isScreeningDark
    ? 'text-[var(--color-screening-muted)]'
    : 'text-[var(--color-muted)]';
  const accentColor = isScreeningDark
    ? 'text-[var(--color-screening-accent)]'
    : 'text-[var(--color-primary)]';
  const borderColor = isScreeningDark
    ? 'border-[var(--color-screening-border)]'
    : 'border-[var(--color-border)]';

  if (variant === 'screening-lead') {
    return (
      <article className={clsx('group space-y-5 pb-10 border-b', borderColor)}>
        {/* Full-bleed Widescreen Cinema Screening Frame */}
        <div className="relative">
          {isVideo && resolvedCover ? (
            <VideoEmbedCard
              media={resolvedCover}
              title={project.title}
              aspectClassName="aspect-video lg:aspect-[21/10]"
              className={clsx('rounded-[var(--radius-frame)]', borderColor)}
            />
          ) : (
            <Link
              to={`/projects/${project.slug}`}
              className={clsx(
                'block overflow-hidden rounded-[var(--radius-frame)] border',
                borderColor
              )}
            >
              <MediaImage
                src={resolvedCover?.url}
                alt={resolvedCover?.alt_text || project.title}
                aspectClassName="aspect-video lg:aspect-[21/10]"
                imgClassName="transition-transform duration-[var(--duration-reveal)] ease-[var(--ease-out-expo)] group-hover:scale-[1.02]"
              />
            </Link>
          )}
        </div>

        {/* Clean Cinema Credit Lockup (No cluttered SaaS footer) */}
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8 space-y-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.12em]">
              <span className={accentColor}>{indexLabel} · FEATURED</span>
              {primaryTags && <span className={mutedColor}>{primaryTags}</span>}
              {year && <span className={clsx('tabular-nums', mutedColor)}>{year}</span>}
            </div>
            <h3
              className={clsx(
                'font-display text-[clamp(1.625rem,3vw,2.5rem)] font-bold leading-[1.15] tracking-[-0.02em]',
                headingColor
              )}
            >
              <Link
                to={`/projects/${project.slug}`}
                className="hover:opacity-80 transition-opacity"
              >
                {project.title}
              </Link>
            </h3>
            {project.short_description && (
              <p className={clsx('max-w-[64ch] text-[length:var(--text-sm)] leading-[1.6]', bodyColor)}>
                {project.short_description}
              </p>
            )}
          </div>

          <div className="lg:col-span-4 flex flex-col items-start lg:items-end justify-end gap-2">
            {project.role && (
              <p className={clsx('text-[length:var(--text-xs)]', mutedColor)}>
                <span className="uppercase tracking-[0.08em] mr-1.5">Credit:</span>
                <span className={clsx('font-medium', headingColor)}>{project.role}</span>
              </p>
            )}
            <Link
              to={`/projects/${project.slug}`}
              className={clsx(
                'inline-flex min-h-[40px] items-center gap-1.5 text-[length:var(--text-sm)] font-semibold transition-colors hover:opacity-80',
                accentColor
              )}
            >
              <span>Xem hồ sơ dự án</span>
              <ArrowUpRight size={16} weight="regular" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </article>
    );
  }

  /* Editorial & Contact-Sheet Full-Bleed Frame — Consistent Click Behavior (opens Case Study) */
  return (
    <article className="group flex h-full flex-col">
      <Link
        to={`/projects/${project.slug}`}
        className={clsx(
          'relative block overflow-hidden rounded-[var(--radius-card)] border',
          borderColor
        )}
      >
        <MediaImage
          src={resolveMediaPosterUrl(resolvedCover)}
          alt={resolvedCover?.alt_text || project.title}
          aspectClassName={variant === 'contact-sheet' ? 'aspect-[4/3]' : 'aspect-video'}
          fallbackLabel={
            resolvedCover?.provider === 'google_drive'
              ? 'Google Drive · Xem chi tiết'
              : 'Chưa có hình ảnh'
          }
          imgClassName="transition-transform duration-[var(--duration-reveal)] ease-[var(--ease-out-expo)] group-hover:scale-[1.03]"
        />

        {/* Subtle media type indicator without blocking the image */}
        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between">
          <span className="rounded-[var(--radius-sm)] bg-black/68 px-2 py-0.5 font-mono text-[11px] font-medium tracking-[0.08em] text-white">
            {indexLabel}
          </span>
          <div className="flex items-center gap-1.5">
            {isVideo && (
              <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-black/72 px-2 py-0.5 text-[11px] font-medium text-white">
                <Play size={11} weight="fill" aria-hidden="true" />
                <span>Video</span>
              </span>
            )}
            {galleryCount > 1 && (
              <span className="inline-flex items-center gap-1 rounded-[var(--radius-sm)] bg-black/72 px-2 py-0.5 font-mono text-[11px] text-white">
                <Images size={12} aria-hidden="true" />
                <span>{galleryCount}</span>
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Clean 3-Line Editorial Credits (Zero optical misalignment — flush left with frame) */}
      <div className="mt-4 flex flex-1 flex-col justify-between space-y-2">
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <h3
              className={clsx(
                'font-display text-[length:var(--text-h3)] font-bold leading-[1.25] break-words',
                headingColor
              )}
            >
              <Link
                to={`/projects/${project.slug}`}
                className="hover:opacity-80 transition-opacity"
              >
                {project.title}
              </Link>
            </h3>
            {year && (
              <span className={clsx('shrink-0 font-mono text-[12px] tabular-nums', mutedColor)}>
                {year}
              </span>
            )}
          </div>

          <p className={clsx('text-[length:var(--text-xs)] font-medium', accentColor)}>
            {[project.role, primaryTags].filter(Boolean).join(' · ')}
          </p>

          {project.short_description && (
            <p className={clsx('text-[length:var(--text-sm)] leading-[1.55] line-clamp-2', bodyColor)}>
              {project.short_description}
            </p>
          )}
        </div>
      </div>
    </article>
  );
}
