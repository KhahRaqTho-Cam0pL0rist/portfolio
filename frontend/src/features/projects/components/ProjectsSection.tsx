import { useMemo, useState } from 'react';
import { clsx } from 'clsx';
import {
  type Project,
  type ProjectsVariant,
  type ProjectTag,
  type TemplateKey,
} from '@/types/portfolio';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { ProjectCard } from './ProjectCard';

interface ProjectsSectionProps {
  projects: Project[];
  tags: ProjectTag[];
  templateKey: TemplateKey;
  title?: string | null;
  description?: string | null;
  variant?: ProjectsVariant;
}

export function ProjectsSection({
  projects,
  tags,
  templateKey,
  title,
  description,
}: ProjectsSectionProps) {
  const [selectedTagSlug, setSelectedTagSlug] = useState<string>('all');

  const publishedProjects = useMemo(
    () =>
      projects
        .filter((p) => p.publication_status === 'published')
        .sort((a, b) => {
          if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
          return a.sort_order - b.sort_order;
        }),
    [projects]
  );

  const activeTags = useMemo(
    () =>
      tags.filter((tag) =>
        publishedProjects.some((p) => p.tags.some((pt) => pt.slug === tag.slug))
      ),
    [tags, publishedProjects]
  );

  const filteredProjects = useMemo(() => {
    if (selectedTagSlug === 'all') return publishedProjects;
    return publishedProjects.filter((p) =>
      p.tags.some((t) => t.slug === selectedTagSlug)
    );
  }, [publishedProjects, selectedTagSlug]);

  if (publishedProjects.length === 0) return null;

  // Concept 1 (editorial-mint) & Concept 3 (cinematic-dark) use Dark Screening Room;
  // Concept 2 (creative-grid) uses Bright Print Magazine spread
  const isScreeningDark = templateKey !== 'creative-grid';

  const featuredProjects =
    selectedTagSlug === 'all' ? filteredProjects.filter((p) => p.is_featured) : [];

  const regularProjects =
    selectedTagSlug === 'all'
      ? filteredProjects.filter((p) => !p.is_featured)
      : filteredProjects;

  return (
    <section
      id="projects"
      className={clsx(
        'portfolio-section border-y',
        isScreeningDark
          ? 'bg-[var(--color-screening-bg)] text-[var(--color-screening-body)] border-[var(--color-screening-border)]'
          : 'bg-[var(--color-surface-soft)] text-[var(--color-body)] border-[var(--color-border)]'
      )}
    >
      <div className="portfolio-container">
        {/* Tight Single-Row Screening Index Header + Inline Filter */}
        <ScrollReveal>
          <div
            className={clsx(
              'mb-10 flex flex-col gap-6 border-b pb-6 lg:flex-row lg:items-end lg:justify-between',
              isScreeningDark
                ? 'border-[var(--color-screening-border)]'
                : 'border-[var(--color-border)]'
            )}
          >
            <div className="space-y-2">
              <p
                className={clsx(
                  'font-mono text-[11px] uppercase tracking-[0.14em]',
                  isScreeningDark
                    ? 'text-[var(--color-screening-accent)]'
                    : 'text-[var(--color-primary)]'
                )}
              >
                {templateKey === 'creative-grid'
                  ? 'SELECTED ARCHIVE · CONTACT SHEET'
                  : 'SCREENING ROOM · SELECTED WORKS'}
              </p>
              <h2
                className={clsx(
                  'font-display text-[length:var(--text-h1)] font-bold leading-[var(--leading-h1)] tracking-[var(--tracking-h1)]',
                  isScreeningDark
                    ? 'text-[var(--color-screening-heading)]'
                    : 'text-[var(--color-heading)]'
                )}
              >
                {title || 'Tuyển tập dự án'}
              </h2>
              {description && (
                <p
                  className={clsx(
                    'max-w-xl text-[length:var(--text-sm)]',
                    isScreeningDark
                      ? 'text-[var(--color-screening-muted)]'
                      : 'text-[var(--color-muted)]'
                  )}
                >
                  {description}
                </p>
              )}
            </div>

            {/* Inline Tag Filter Bar */}
            {activeTags.length > 0 && (
              <div
                role="group"
                aria-label="Lọc dự án theo thể loại"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => setSelectedTagSlug('all')}
                  aria-pressed={selectedTagSlug === 'all'}
                  className={clsx(
                    'min-h-[38px] rounded-[var(--radius-sm)] px-3.5 py-1.5 text-[length:var(--text-xs)] font-semibold transition-colors cursor-pointer',
                    selectedTagSlug === 'all'
                      ? isScreeningDark
                        ? 'bg-[var(--color-screening-accent)] text-[#0B1714]'
                        : 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                      : isScreeningDark
                        ? 'border border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] text-[var(--color-screening-body)] hover:border-[var(--color-screening-accent)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                  )}
                >
                  Tất cả ({publishedProjects.length})
                </button>
                {activeTags.map((tag) => {
                  const isSelected = selectedTagSlug === tag.slug;
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => setSelectedTagSlug(tag.slug)}
                      aria-pressed={isSelected}
                      className={clsx(
                        'min-h-[38px] rounded-[var(--radius-sm)] px-3.5 py-1.5 text-[length:var(--text-xs)] font-semibold transition-colors cursor-pointer',
                        isSelected
                          ? isScreeningDark
                            ? 'bg-[var(--color-screening-accent)] text-[#0B1714]'
                            : 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                          : isScreeningDark
                            ? 'border border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] text-[var(--color-screening-body)] hover:border-[var(--color-screening-accent)]'
                            : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                      )}
                    >
                      {tag.name}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollReveal>

        {/* Accessible Live Announcement for Filter Count */}
        <p className="sr-only" aria-live="polite">
          Đang hiển thị {filteredProjects.length} dự án.
        </p>

        {/* Full-Width Featured Cinema Screening Projects */}
        {featuredProjects.length > 0 && (
          <div className="mb-10 space-y-10">
            {featuredProjects.map((project, idx) => (
              <ScrollReveal key={project.id} delayMs={Math.min(idx * 50, 150)}>
                <ProjectCard
                  project={project}
                  indexNumber={idx + 1}
                  variant="screening-lead"
                  isScreeningDark={isScreeningDark}
                />
              </ScrollReveal>
            ))}
          </div>
        )}

        {/* Uniform Grid for Regular (Non-Featured) Projects */}
        {regularProjects.length > 0 && (
          <div className="grid gap-8 md:grid-cols-2 lg:gap-9">
            {regularProjects.map((project, idx) => (
              <ScrollReveal key={project.id} delayMs={Math.min(idx * 65, 220)}>
                <ProjectCard
                  project={project}
                  indexNumber={featuredProjects.length + idx + 1}
                  variant="editorial"
                  isScreeningDark={isScreeningDark}
                />
              </ScrollReveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
