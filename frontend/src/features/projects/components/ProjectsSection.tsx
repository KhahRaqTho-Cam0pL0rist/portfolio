import { useMemo, useRef, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { clsx } from 'clsx';
import {
  type AvailableYearSummary,
  type Project,
  type ProjectsVariant,
  type ProjectTag,
  type PublicProjectsResponse,
  type TemplateKey,
} from '@/types/portfolio';
import { apiClient } from '@/services/api-client';
import { ScrollReveal } from '@/components/motion/ScrollReveal';
import { ProjectCard } from './ProjectCard';

const PAGE_SIZE = 4;

interface ProjectsSectionProps {
  projects: Project[];
  tags: ProjectTag[];
  templateKey: TemplateKey;
  title?: string | null;
  description?: string | null;
  variant?: ProjectsVariant;
}

interface YearGroup {
  year: number;
  items: Project[];
  dateRange: string;
  summary: string;
  highlights: string[];
  totalInYear: number;
}

function getProjectYear(project: Project): number {
  if (typeof project.year === 'number' && project.year >= 1990) return project.year;
  const raw = project.start_date || project.end_date;
  if (raw && raw.length >= 4) {
    const parsed = Number(raw.slice(0, 4));
    if (Number.isInteger(parsed) && parsed >= 1990) return parsed;
  }
  return new Date().getFullYear();
}

function buildFallbackResponse(
  projects: Project[],
  selectedYear: number | null,
  selectedTagSlug: string,
  page: number,
  limit: number
): PublicProjectsResponse {
  const published = projects
    .filter((p) => p.publication_status === 'published')
    .sort((a, b) => {
      const dateA = a.start_date || a.end_date || '';
      const dateB = b.start_date || b.end_date || '';
      if (dateA !== dateB) return dateB.localeCompare(dateA);
      if (a.is_featured !== b.is_featured) return a.is_featured ? -1 : 1;
      return a.sort_order - b.sort_order;
    });

  const yearCountMap = new Map<number, number>();
  for (const p of published) {
    const y = getProjectYear(p);
    yearCountMap.set(y, (yearCountMap.get(y) ?? 0) + 1);
  }
  const available_years: AvailableYearSummary[] = [...yearCountMap.entries()]
    .sort((a, b) => b[0] - a[0])
    .map(([year, count]) => ({ year, count }));

  const filtered = published.filter((p) => {
    if (selectedYear !== null && getProjectYear(p) !== selectedYear) return false;
    if (selectedTagSlug !== 'all' && !(p.tags ?? []).some((t) => t.slug === selectedTagSlug)) return false;
    return true;
  });

  const total = filtered.length;
  const total_pages = total === 0 ? 0 : Math.ceil(total / limit);
  const start = (page - 1) * limit;

  return {
    items: filtered.slice(start, start + limit),
    pagination: {
      page,
      limit,
      total,
      total_pages,
      has_next: page < total_pages,
      has_prev: page > 1,
    },
    filters: {
      year: selectedYear,
      tag: selectedTagSlug === 'all' ? null : selectedTagSlug,
      q: null,
      available_years,
    },
  };
}

function buildPageNumbers(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, idx) => idx + 1);
  }
  const pages: (number | 'ellipsis')[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push('ellipsis');
  for (let p = left; p <= right; p += 1) {
    pages.push(p);
  }
  if (right < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

function isPaginatedProjectsResponse(value: unknown): value is PublicProjectsResponse {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const candidate = value as Partial<PublicProjectsResponse>;
  return (
    Array.isArray(candidate.items) &&
    Boolean(candidate.pagination && typeof candidate.pagination.total === 'number') &&
    Boolean(candidate.filters && Array.isArray(candidate.filters.available_years))
  );
}

export function ProjectsSection({
  projects,
  tags,
  templateKey,
  title,
  description,
}: ProjectsSectionProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [selectedYear, setSelectedYear] = useState<number | null>(null);
  const [selectedTagSlug, setSelectedTagSlug] = useState<string>('all');
  const [page, setPage] = useState<number>(1);

  const publishedProjects = useMemo(
    () => projects.filter((p) => p.publication_status === 'published'),
    [projects]
  );

  const fallbackData = useMemo(
    () => buildFallbackResponse(publishedProjects, selectedYear, selectedTagSlug, page, PAGE_SIZE),
    [publishedProjects, selectedYear, selectedTagSlug, page]
  );

  const { data: apiResponse, isFetching, isPlaceholderData } = useQuery({
    queryKey: ['public', 'projects', { year: selectedYear, tag: selectedTagSlug, page, limit: PAGE_SIZE }],
    queryFn: () => {
      const params = new URLSearchParams();
      params.set('page', String(page));
      params.set('limit', String(PAGE_SIZE));
      if (selectedYear !== null) params.set('year', String(selectedYear));
      if (selectedTagSlug !== 'all') params.set('tag', selectedTagSlug);
      return apiClient.get<PublicProjectsResponse | Project[]>(`/public/projects?${params.toString()}`);
    },
    placeholderData: keepPreviousData,
    staleTime: 30_000,
    retry: 1,
    enabled: publishedProjects.length > 0,
  });

  const activeData = useMemo<PublicProjectsResponse>(() => {
    if (isPaginatedProjectsResponse(apiResponse)) {
      return apiResponse;
    }
    if (Array.isArray(apiResponse)) {
      return buildFallbackResponse(apiResponse, selectedYear, selectedTagSlug, page, PAGE_SIZE);
    }
    return fallbackData;
  }, [apiResponse, fallbackData, selectedYear, selectedTagSlug, page]);

  const displayedItems = activeData.items ?? [];
  const pagination = activeData.pagination ?? fallbackData.pagination;
  const availableYears =
    (activeData.filters?.available_years?.length ?? 0) > 0
      ? activeData.filters.available_years
      : fallbackData.filters.available_years;

  const activeTags = useMemo(
    () =>
      tags.filter((tag) =>
        publishedProjects.some((p) => (p.tags ?? []).some((pt) => pt.slug === tag.slug))
      ),
    [tags, publishedProjects]
  );

  const yearCountLookup = useMemo(() => {
    const map = new Map<number, number>();
    for (const item of availableYears) {
      map.set(item.year, item.count);
    }
    return map;
  }, [availableYears]);

  const yearGroups = useMemo<YearGroup[]>(() => {
    const grouped = new Map<number, Project[]>();
    for (const project of displayedItems) {
      const y = getProjectYear(project);
      const list = grouped.get(y) ?? [];
      list.push(project);
      grouped.set(y, list);
    }

    return [...grouped.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, items]) => {
        const months = items
          .map((p) => p.start_date || p.end_date)
          .filter((d): d is string => Boolean(d && d.length >= 7))
          .map((d) => d.slice(0, 7))
          .sort();

        let dateRange = `${year}`;
        if (months.length > 0) {
          const first = months[0].split('-');
          const last = months[months.length - 1].split('-');
          const firstLabel = `${first[1]}/${first[0]}`;
          const lastLabel = `${last[1]}/${last[0]}`;
          dateRange = firstLabel === lastLabel ? firstLabel : `${firstLabel} — ${lastLabel}`;
        }

        const uniqueTags = [
          ...new Set(items.flatMap((p) => (p.tags ?? []).map((t) => t.name)).filter(Boolean)),
        ];
        const uniqueTools = [...new Set(items.flatMap((p) => p.tools ?? []).filter(Boolean))];
        const uniqueRoles = [
          ...new Set(items.map((p) => p.role?.trim()).filter((r): r is string => Boolean(r))),
        ];

        const summaryParts: string[] = [];
        if (uniqueTags.length > 0) {
          summaryParts.push(`Tập trung vào mảng ${uniqueTags.slice(0, 3).join(', ')}`);
        } else {
          summaryParts.push(`Các dự án tiêu biểu thực hiện trong năm ${year}`);
        }
        if (uniqueRoles.length > 0) {
          summaryParts.push(`với vai trò ${uniqueRoles.slice(0, 2).join(' & ')}`);
        }

        const highlights = [...uniqueTools, ...uniqueTags].slice(0, 4);

        return {
          year,
          items,
          dateRange,
          summary: `${summaryParts.join(' ')}.`,
          highlights,
          totalInYear:
            selectedTagSlug === 'all'
              ? yearCountLookup.get(year) ?? items.length
              : items.length,
        };
      });
  }, [displayedItems, selectedTagSlug, yearCountLookup]);

  if (publishedProjects.length === 0) return null;

  // Concept 1 (editorial-mint) & Concept 3 (cinematic-dark) use Dark Screening Room;
  // Concept 2 (creative-grid) uses Bright Print Magazine spread
  const isScreeningDark = templateKey !== 'creative-grid';

  const handleSelectYear = (year: number | null) => {
    setSelectedYear(year);
    setPage(1);
  };

  const handleSelectTag = (tagSlug: string) => {
    setSelectedTagSlug(tagSlug);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSelectedYear(null);
    setSelectedTagSlug('all');
    setPage(1);
  };

  const handlePageChange = (nextPage: number) => {
    if (nextPage < 1 || nextPage > pagination.total_pages || nextPage === page) return;
    setPage(nextPage);
    if (sectionRef.current) {
      const top = sectionRef.current.getBoundingClientRect().top + window.scrollY - 88;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  const rangeStart = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const rangeEnd = Math.min(pagination.page * pagination.limit, pagination.total);
  const pageNumbers = buildPageNumbers(pagination.page, pagination.total_pages);

  const headingColor = isScreeningDark
    ? 'text-[var(--color-screening-heading)]'
    : 'text-[var(--color-heading)]';
  const mutedColor = isScreeningDark
    ? 'text-[var(--color-screening-muted)]'
    : 'text-[var(--color-muted)]';
  const bodyColor = isScreeningDark
    ? 'text-[var(--color-screening-body)]'
    : 'text-[var(--color-body)]';
  const accentColor = isScreeningDark
    ? 'text-[var(--color-screening-accent)]'
    : 'text-[var(--color-primary)]';
  const borderColor = isScreeningDark
    ? 'border-[var(--color-screening-border)]'
    : 'border-[var(--color-border)]';

  return (
    <section
      ref={sectionRef}
      id="projects"
      className={clsx(
        'portfolio-section border-y',
        isScreeningDark
          ? 'bg-[var(--color-screening-bg)] text-[var(--color-screening-body)] border-[var(--color-screening-border)]'
          : 'bg-[var(--color-surface-soft)] text-[var(--color-body)] border-[var(--color-border)]'
      )}
    >
      <div className="portfolio-container">
        {/* Two-Column Editorial Header (matching client mockup layout) */}
        <ScrollReveal>
          <div className="mb-8 grid gap-5 lg:grid-cols-12 lg:items-end">
            <div className="space-y-2.5 lg:col-span-6">
              <p
                className={clsx(
                  'font-mono text-[11px] uppercase tracking-[0.14em]',
                  accentColor
                )}
              >
                {templateKey === 'creative-grid'
                  ? 'SELECTED ARCHIVE · THEO TỪNG NĂM'
                  : 'HÀNH TRÌNH SẢN PHẨM · THEO TỪNG NĂM'}
              </p>
              <h2
                className={clsx(
                  'font-display text-[length:var(--text-h1)] font-bold leading-[var(--leading-h1)] tracking-[var(--tracking-h1)]',
                  headingColor
                )}
              >
                {title || 'Tuyển tập dự án'}
              </h2>
            </div>

            <div className="lg:col-span-6 lg:justify-self-end">
              <p className={clsx('max-w-lg text-[length:var(--text-sm)] leading-[1.65]', mutedColor)}>
                {description ||
                  'Các dự án tiêu biểu được sắp xếp theo từng năm thực hiện. Nhấn vào từng tác phẩm để xem chi tiết kỹ thuật và hình ảnh hậu trường.'}
              </p>
            </div>
          </div>

          {/* Dual Pill Filter Bar: Left = Year Filter, Right = Tag/Category Filter */}
          <div
            className={clsx(
              'mb-10 flex flex-col gap-4 border-b pb-6 lg:flex-row lg:items-center lg:justify-between',
              borderColor
            )}
          >
            {/* Year Filter Pills */}
            <div
              role="group"
              aria-label="Lọc dự án theo năm"
              className="flex flex-wrap items-center gap-2"
            >
              <button
                type="button"
                onClick={() => handleSelectYear(null)}
                aria-pressed={selectedYear === null}
                className={clsx(
                  'min-h-[38px] rounded-[var(--radius-full)] px-4 py-1.5 text-[length:var(--text-xs)] font-semibold transition-colors cursor-pointer',
                  selectedYear === null
                    ? isScreeningDark
                      ? 'bg-[var(--color-screening-accent)] text-[#0B1714]'
                      : 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                    : isScreeningDark
                      ? 'border border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] text-[var(--color-screening-body)] hover:border-[var(--color-screening-accent)]'
                      : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                )}
              >
                Tất cả năm
              </button>

              {availableYears.map(({ year, count }) => {
                const isSelected = selectedYear === year;
                return (
                  <button
                    key={year}
                    type="button"
                    onClick={() => handleSelectYear(year)}
                    aria-pressed={isSelected}
                    className={clsx(
                      'min-h-[38px] rounded-[var(--radius-full)] px-4 py-1.5 text-[length:var(--text-xs)] font-semibold tabular-nums transition-colors cursor-pointer',
                      isSelected
                        ? isScreeningDark
                          ? 'bg-[var(--color-screening-accent)] text-[#0B1714]'
                          : 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                        : isScreeningDark
                          ? 'border border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] text-[var(--color-screening-body)] hover:border-[var(--color-screening-accent)]'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                    )}
                  >
                    Năm {year}
                    <span className="ml-1.5 opacity-70">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Tag / Category Filter Pills */}
            {activeTags.length > 0 && (
              <div
                role="group"
                aria-label="Lọc dự án theo thể loại"
                className="flex flex-wrap items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => handleSelectTag('all')}
                  aria-pressed={selectedTagSlug === 'all'}
                  className={clsx(
                    'min-h-[38px] rounded-[var(--radius-full)] px-4 py-1.5 text-[length:var(--text-xs)] font-semibold transition-colors cursor-pointer',
                    selectedTagSlug === 'all'
                      ? isScreeningDark
                        ? 'bg-[var(--color-screening-heading)] text-[var(--color-screening-bg)]'
                        : 'bg-[var(--color-heading)] text-[var(--color-surface)]'
                      : isScreeningDark
                        ? 'border border-[var(--color-screening-border)] bg-transparent text-[var(--color-screening-body)] hover:border-[var(--color-screening-heading)]/60'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-heading)]/50'
                  )}
                >
                  Mọi thể loại
                </button>

                {activeTags.map((tag) => {
                  const isSelected = selectedTagSlug === tag.slug;
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => handleSelectTag(tag.slug)}
                      aria-pressed={isSelected}
                      className={clsx(
                        'min-h-[38px] rounded-[var(--radius-full)] px-4 py-1.5 text-[length:var(--text-xs)] font-semibold transition-colors cursor-pointer',
                        isSelected
                          ? isScreeningDark
                            ? 'bg-[var(--color-screening-heading)] text-[var(--color-screening-bg)]'
                            : 'bg-[var(--color-heading)] text-[var(--color-surface)]'
                          : isScreeningDark
                            ? 'border border-[var(--color-screening-border)] bg-transparent text-[var(--color-screening-body)] hover:border-[var(--color-screening-heading)]/60'
                            : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-heading)]/50'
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

        {/* Accessible Live Announcement */}
        <p className="sr-only" aria-live="polite">
          Đang hiển thị {displayedItems.length} trên tổng số {pagination.total} dự án
          {selectedYear ? ` trong năm ${selectedYear}` : ''}.
        </p>

        {/* Grouped-by-Year Timeline Showcase */}
        <div
          className={clsx(
            'space-y-12 transition-opacity duration-[var(--duration-ui)]',
            isFetching && isPlaceholderData && 'opacity-65'
          )}
        >
          {yearGroups.length === 0 ? (
            <div
              className={clsx(
                'rounded-[var(--radius-card)] border p-10 text-center space-y-4',
                borderColor,
                isScreeningDark ? 'bg-[var(--color-screening-surface)]' : 'bg-[var(--color-surface)]'
              )}
            >
              <p className={clsx('font-display text-[length:var(--text-h3)] font-bold', headingColor)}>
                Chưa có dự án nào khớp bộ lọc hiện tại
              </p>
              <p className={clsx('text-[length:var(--text-sm)]', mutedColor)}>
                Thử chọn năm khác hoặc đặt lại bộ lọc để xem toàn bộ tuyển tập dự án.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className={clsx(
                  'inline-flex min-h-[40px] items-center rounded-[var(--radius-full)] px-5 py-2 text-[length:var(--text-xs)] font-semibold cursor-pointer transition-opacity hover:opacity-90',
                  isScreeningDark
                    ? 'bg-[var(--color-screening-accent)] text-[#0B1714]'
                    : 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                )}
              >
                Xem tất cả dự án
              </button>
            </div>
          ) : (
            yearGroups.map((group, groupIdx) => {
              const yearOrderIndex =
                availableYears.findIndex((y) => y.year === group.year) + 1 || groupIdx + 1;

              return (
                <div
                  key={group.year}
                  className={clsx(
                    'grid gap-8 lg:grid-cols-12 lg:items-start',
                    groupIdx > 0 && clsx('border-t pt-12', borderColor)
                  )}
                >
                  {/* Left Year Context Column (sticky on desktop) */}
                  <aside className="space-y-4 lg:col-span-4 lg:sticky lg:top-24">
                    <div className="space-y-1.5">
                      <p
                        className={clsx(
                          'font-mono text-[11px] font-semibold uppercase tracking-[0.14em]',
                          accentColor
                        )}
                      >
                        NĂM THỰC HIỆN · {String(yearOrderIndex).padStart(2, '0')}
                      </p>
                      <h3
                        className={clsx(
                          'font-display text-[length:var(--text-h2)] font-bold leading-[1.15]',
                          headingColor
                        )}
                      >
                        Năm {group.year}
                      </h3>
                      <p className={clsx('font-mono text-[12px] tabular-nums', mutedColor)}>
                        {group.dateRange} · {group.totalInYear} dự án
                      </p>
                    </div>

                    <p className={clsx('text-[length:var(--text-sm)] leading-[1.65]', bodyColor)}>
                      {group.summary}
                    </p>

                    {group.highlights.length > 0 && (
                      <ul
                        className={clsx(
                          'space-y-1.5 border-t pt-4 text-[length:var(--text-xs)]',
                          borderColor,
                          mutedColor
                        )}
                      >
                        {group.highlights.map((item) => (
                          <li key={item} className="flex items-center gap-2">
                            <span
                              aria-hidden="true"
                              className={clsx(
                                'h-1.5 w-1.5 shrink-0 rounded-full',
                                isScreeningDark
                                  ? 'bg-[var(--color-screening-accent)]'
                                  : 'bg-[var(--color-primary)]'
                              )}
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </aside>

                  {/* Right 2-Column Project Cards Grid */}
                  <div className="grid gap-6 sm:grid-cols-2 lg:col-span-8">
                    {group.items.map((project, idx) => (
                      <ScrollReveal key={project.id} delayMs={Math.min(idx * 55, 180)}>
                        <ProjectCard
                          project={project}
                          indexNumber={(pagination.page - 1) * pagination.limit + idx + 1}
                          variant="year-showcase"
                          isScreeningDark={isScreeningDark}
                        />
                      </ScrollReveal>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Pagination Bar */}
        {pagination.total > 0 && (
          <div
            className={clsx(
              'mt-12 flex flex-col gap-4 border-t pt-6 sm:flex-row sm:items-center sm:justify-between',
              borderColor
            )}
          >
            <p className={clsx('font-mono text-[12px] tabular-nums', mutedColor)}>
              Hiển thị {rangeStart}–{rangeEnd} trên tổng số {pagination.total} dự án
              {selectedYear ? ` · Năm ${selectedYear}` : ''}
            </p>

            {pagination.total_pages > 1 && (
              <nav aria-label="Phân trang dự án" className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  disabled={!pagination.has_prev}
                  onClick={() => handlePageChange(pagination.page - 1)}
                  className={clsx(
                    'inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-full)] border px-3.5 py-1.5 text-[length:var(--text-xs)] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                    isScreeningDark
                      ? 'border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] text-[var(--color-screening-body)] hover:border-[var(--color-screening-accent)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                  )}
                >
                  <CaretLeft size={14} weight="bold" aria-hidden="true" />
                  <span>Trước</span>
                </button>

                {pageNumbers.map((item, idx) =>
                  item === 'ellipsis' ? (
                    <span
                      key={`ellipsis-${idx}`}
                      className={clsx('px-2 font-mono text-[12px]', mutedColor)}
                      aria-hidden="true"
                    >
                      …
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handlePageChange(item)}
                      aria-current={item === pagination.page ? 'page' : undefined}
                      className={clsx(
                        'min-h-[38px] min-w-[38px] rounded-[var(--radius-full)] px-3 py-1.5 font-mono text-[12px] font-semibold tabular-nums transition-colors cursor-pointer',
                        item === pagination.page
                          ? isScreeningDark
                            ? 'bg-[var(--color-screening-accent)] text-[#0B1714]'
                            : 'bg-[var(--color-primary)] text-[var(--color-on-primary)]'
                          : isScreeningDark
                            ? 'border border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] text-[var(--color-screening-body)] hover:border-[var(--color-screening-accent)]'
                            : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                      )}
                    >
                      {item}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={!pagination.has_next}
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className={clsx(
                    'inline-flex min-h-[38px] items-center gap-1 rounded-[var(--radius-full)] border px-3.5 py-1.5 text-[length:var(--text-xs)] font-semibold transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed',
                    isScreeningDark
                      ? 'border-[var(--color-screening-border)] bg-[var(--color-screening-surface)] text-[var(--color-screening-body)] hover:border-[var(--color-screening-accent)]'
                      : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-body)] hover:border-[var(--color-primary)]'
                  )}
                >
                  <span>Sau</span>
                  <CaretRight size={14} weight="bold" aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
