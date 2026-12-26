import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, ArrowSquareOut, CalendarBlank, UserFocus, Wrench } from '@phosphor-icons/react';
import { type ParticipationType, type Project, type PublicPortfolioPayload } from '@/types/portfolio';
import { apiClient } from '@/services/api-client';
import { useDemoPortfolio } from '@/app/DemoContext';
import { PublicLayout } from '@/layouts/public-layout/PublicLayout';
import { MediaImage } from '@/components/media/MediaImage';
import { VideoEmbedCard } from '@/components/media/VideoEmbedCard';
import { MediaLightbox } from '@/components/media/MediaLightbox';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { deriveVideoMediaFromUrl } from '@/utils/video';

const PARTICIPATION_LABELS: Record<ParticipationType, string> = {
  personal: 'Dự án cá nhân',
  team: 'Cộng tác nhóm',
  commercial: 'Thương mại / Khách hàng',
  academic: 'Đồ án học thuật',
  other: 'Dự án khác',
};

export function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { portfolio: demoFallback } = useDemoPortfolio();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { data: livePortfolio } = useQuery({
    queryKey: ['public', 'portfolio'],
    queryFn: () => apiClient.get<PublicPortfolioPayload>('/public/portfolio'),
    retry: 1,
  });

  const { data: liveProject, isLoading } = useQuery({
    queryKey: ['public', 'project', slug],
    queryFn: () => apiClient.get<Project>(`/public/projects/${slug}`),
    enabled: Boolean(slug),
    retry: false,
  });

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    const frame = requestAnimationFrame(() => {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    });
    return () => cancelAnimationFrame(frame);
  }, [slug]);

  const portfolio = livePortfolio ?? demoFallback;
  const project =
    liveProject ??
    (!livePortfolio
      ? demoFallback.projects.find((p) => p.slug === slug && p.publication_status === 'published')
      : undefined);

  useEffect(() => {
    if (project?.title) {
      document.title = `${project.title} | ${portfolio.profile.display_name}`;
    }
  }, [project?.title, portfolio.profile.display_name]);

  if (isLoading && !project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] text-[var(--color-muted)]">
        Đang tải chi tiết dự án...
      </div>
    );
  }

  if (!project) {
    return <NotFoundPage />;
  }

  const galleryItems = project.media_items
    .filter((m) => m.display_role === 'gallery')
    .sort((a, b) => a.sort_order - b.sort_order);

  const resolvedCoverMedia =
    project.cover_media ?? deriveVideoMediaFromUrl(project.external_url, project.title);
  const isVideo = resolvedCoverMedia?.media_type === 'video';

  return (
    <PublicLayout
      displayName={portfolio.profile.display_name}
      settings={portfolio.settings}
      navItems={[
        { id: 'about', label: 'Giới thiệu' },
        { id: 'skills', label: 'Kỹ năng' },
        { id: 'projects', label: 'Dự án' },
        { id: 'experience', label: 'Kinh nghiệm' },
      ]}
      activeSectionId={null}
      isScrolled
      hasContactSection
      isDemo={portfolio.is_demo}
      isSubPage
    >
      <article className="pt-24 pb-20 md:pt-28">
        <div className="portfolio-container max-w-5xl">
          <Link
            to="/#projects"
            className="inline-flex min-h-[40px] items-center gap-2 text-[length:var(--text-sm)] font-medium text-[var(--color-muted)] hover:text-[var(--color-primary)] transition-colors"
          >
            <ArrowLeft size={16} weight="regular" aria-hidden="true" />
            <span>Quay lại danh sách dự án</span>
          </Link>

          {/* Header */}
          <header className="mt-6 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {project.tags.map((tag) => (
                <Badge key={tag.id} variant="accent">
                  {tag.name}
                </Badge>
              ))}
              {portfolio.is_demo && <Badge variant="demo">Dự án minh họa DEMO</Badge>}
            </div>

            <h1 className="font-display text-[length:var(--text-h1)] font-extrabold leading-[var(--leading-h1)] tracking-[var(--tracking-h1)] text-[var(--color-heading)]">
              {project.title}
            </h1>

            {project.short_description && (
              <p className="max-w-3xl text-[length:var(--text-body-lg)] leading-[var(--leading-body-lg)] text-[var(--color-muted)]">
                {project.short_description}
              </p>
            )}
          </header>

          {/* Hero Media */}
          <div className="mt-8">
            {isVideo && resolvedCoverMedia ? (
              <VideoEmbedCard
                media={resolvedCoverMedia}
                title={project.title}
                aspectClassName="aspect-video"
              />
            ) : (
              <MediaImage
                src={resolvedCoverMedia?.url}
                alt={resolvedCoverMedia?.alt_text || project.title}
                aspectClassName="aspect-video"
                priority
                className="rounded-[var(--radius-frame)] border border-[var(--color-border)]"
              />
            )}
          </div>

          {/* Metadata Strip */}
          <dl className="mt-8 grid gap-5 rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:grid-cols-2 lg:grid-cols-4">
            {project.role && (
              <div>
                <dt className="flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  <UserFocus size={14} aria-hidden="true" />
                  <span>Vai trò</span>
                </dt>
                <dd className="mt-1 text-[length:var(--text-sm)] font-semibold text-[var(--color-heading)]">
                  {project.role}
                </dd>
              </div>
            )}

            {project.participation_type && (
              <div>
                <dt className="text-[length:var(--text-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  Hình thức
                </dt>
                <dd className="mt-1 text-[length:var(--text-sm)] font-semibold text-[var(--color-heading)]">
                  {PARTICIPATION_LABELS[project.participation_type]}
                </dd>
              </div>
            )}

            {(project.start_date || project.end_date) && (
              <div>
                <dt className="flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  <CalendarBlank size={14} aria-hidden="true" />
                  <span>Thời gian</span>
                </dt>
                <dd className="mt-1 tabular-nums text-[length:var(--text-sm)] font-semibold text-[var(--color-heading)]">
                  {project.start_date?.slice(0, 7)}
                  {project.end_date ? ` — ${project.end_date.slice(0, 7)}` : ''}
                </dd>
              </div>
            )}

            {project.tools.length > 0 && (
              <div>
                <dt className="flex items-center gap-1.5 text-[length:var(--text-xs)] font-semibold uppercase tracking-[0.06em] text-[var(--color-muted)]">
                  <Wrench size={14} aria-hidden="true" />
                  <span>Công cụ</span>
                </dt>
                <dd className="mt-1 text-[length:var(--text-sm)] font-medium text-[var(--color-heading)]">
                  {project.tools.join(', ')}
                </dd>
              </div>
            )}
          </dl>

          {/* Description */}
          {project.description && (
            <section className="mt-10 space-y-4">
              <h2 className="font-display text-[length:var(--text-h3)] font-bold text-[var(--color-heading)]">
                Tổng quan dự án
              </h2>
              <div className="max-w-[var(--measure-prose)] space-y-4 text-[length:var(--text-body)] leading-[var(--leading-body)] text-[var(--color-body)]">
                {project.description.split('\n\n').map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </section>
          )}

          {/* Multi-image Gallery */}
          {galleryItems.length > 0 && (
            <section className="mt-12 space-y-5">
              <h2 className="font-display text-[length:var(--text-h3)] font-bold text-[var(--color-heading)]">
                Thư viện hình ảnh ({galleryItems.length})
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {galleryItems.map((item, idx) => (
                  <figure
                    key={item.id}
                    className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-border)] bg-[var(--color-surface)]"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxIndex(idx)}
                      aria-label={`Phóng to ảnh ${idx + 1}: ${item.caption || project.title}`}
                      className="block w-full cursor-pointer text-left"
                    >
                      <MediaImage
                        src={item.media_asset.url}
                        alt={item.media_asset.alt_text || item.caption || project.title}
                        aspectClassName="aspect-video"
                        imgClassName="transition-transform duration-[var(--duration-ui)] hover:scale-[1.02]"
                      />
                    </button>
                    {item.caption && (
                      <figcaption className="px-4 py-3 text-[length:var(--text-xs)] text-[var(--color-muted)]">
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}

          {/* External Link CTA */}
          {project.external_url && (
            <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--color-border)] pt-8">
              <p className="text-[length:var(--text-sm)] text-[var(--color-muted)]">
                Xem bản phát hành đầy đủ ở nền tảng bên ngoài.
              </p>
              <Button
                href={project.external_url}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                rightIcon={<ArrowSquareOut size={17} />}
              >
                {project.external_link_label || 'Mở liên kết dự án'}
              </Button>
            </div>
          )}
        </div>
      </article>

      {lightboxIndex !== null && (
        <MediaLightbox
          items={galleryItems}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={setLightboxIndex}
        />
      )}
    </PublicLayout>
  );
}
