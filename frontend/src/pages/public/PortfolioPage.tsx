import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type PublicPortfolioPayload, type SectionKey } from '@/types/portfolio';
import { apiClient, ApiClientError } from '@/services/api-client';
import { PublicLayout } from '@/layouts/public-layout/PublicLayout';
import { type NavItem } from '@/layouts/public-layout/PublicHeader';
import { HeroSection } from '@/features/profile/components/HeroSection';
import { AboutSection } from '@/features/profile/components/AboutSection';
import { SkillsSection } from '@/features/skills/components/SkillsSection';
import { ProjectsSection } from '@/features/projects/components/ProjectsSection';
import { ExperienceSection } from '@/features/experiences/components/ExperienceSection';
import { EducationSection } from '@/features/educations/components/EducationSection';
import { WorkflowSection } from '@/features/workflow/components/WorkflowSection';
import { ContactSection } from '@/features/profile/components/ContactSection';
import { useScrolledHeader } from '@/hooks/useScrolledHeader';
import { useActiveSection } from '@/hooks/useActiveSection';

const PRIMARY_NAV_SECTIONS: SectionKey[] = ['projects', 'about', 'workflow', 'skills'];

const DEFAULT_NAV_LABELS: Record<Exclude<SectionKey, 'hero'>, string> = {
  about: 'Giới thiệu',
  skills: 'Năng lực',
  projects: 'Dự án',
  experience: 'Kinh nghiệm',
  education: 'Học vấn',
  workflow: 'Quy trình',
  contact: 'Liên hệ',
};

export function PortfolioPage() {
  const {
    data: portfolio,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ['public', 'portfolio'],
    queryFn: () => apiClient.get<PublicPortfolioPayload>('/public/portfolio'),
    retry: 2,
    retryDelay: 1500,
    staleTime: 30_000,
  });

  useEffect(() => {
    if (portfolio?.profile.display_name) {
      document.title = `${portfolio.profile.display_name} | Creative Portfolio`;
    }
  }, [portfolio?.profile.display_name]);

  const isScrolled = useScrolledHeader();

  const orderedSections = useMemo(
    () =>
      [...(portfolio?.sections ?? [])]
        .filter((s) => s.is_enabled)
        .sort((a, b) => a.sort_order - b.sort_order),
    [portfolio?.sections]
  );

  const sectionHasContent = useMemo<Record<SectionKey, boolean>>(() => {
    if (!portfolio) {
      return {
        hero: false,
        about: false,
        skills: false,
        projects: false,
        experience: false,
        education: false,
        workflow: false,
        contact: false,
      };
    }
    const p = portfolio.profile;
    return {
      hero: true,
      about: Boolean(
        p.about_content ||
          p.creative_quote ||
          (p.show_career_direction && p.career_direction) ||
          p.university ||
          p.major
      ),
      skills: portfolio.skills.some((s) => s.publication_status === 'published' && s.is_visible),
      projects: portfolio.projects.some((pr) => pr.publication_status === 'published'),
      experience: portfolio.experiences.some((e) => e.publication_status === 'published'),
      education: portfolio.educations.some((e) => e.publication_status === 'published'),
      workflow: portfolio.workflow_steps.some((w) => w.is_visible),
      contact: portfolio.social_links.some((l) => l.is_visible),
    };
  }, [portfolio]);

  const navItems = useMemo<NavItem[]>(() => {
    return orderedSections
      .filter((s) => PRIMARY_NAV_SECTIONS.includes(s.section_key) && sectionHasContent[s.section_key])
      .map((s) => ({
        id: s.section_key,
        label: DEFAULT_NAV_LABELS[s.section_key as Exclude<SectionKey, 'hero'>],
      }));
  }, [orderedSections, sectionHasContent]);

  const trackedSectionIds = useMemo(
    () => [
      ...navItems.map((n) => n.id),
      ...(orderedSections.some((s) => s.section_key === 'contact') && sectionHasContent.contact
        ? ['contact']
        : []),
    ],
    [navItems, orderedSections, sectionHasContent.contact]
  );

  const activeSectionId = useActiveSection(trackedSectionIds, isScrolled);

  const hasContactSection =
    orderedSections.some((s) => s.section_key === 'contact') && sectionHasContent.contact;

  if (isLoading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--color-bg)] px-5 text-center text-[var(--color-muted)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-border)] border-t-[var(--color-primary)]" />
        <p className="text-[length:var(--text-sm)] font-medium text-[var(--color-heading)]">
          Đang tải Portfolio...
        </p>
        <p className="max-w-sm text-[length:var(--text-xs)] text-[var(--color-muted)]">
          Nếu máy chủ vừa khởi động lại, quá trình tải lần đầu có thể mất vài chục giây.
        </p>
      </div>
    );
  }

  if (isError || !portfolio) {
    const isPrivate = error instanceof ApiClientError && error.code === 'PORTFOLIO_NOT_PUBLIC';
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-[var(--color-bg)] px-5 text-center">
        <h1 className="font-display text-[length:var(--text-h2)] font-bold text-[var(--color-heading)]">
          {isPrivate
            ? 'Portfolio hiện đang ở chế độ riêng tư'
            : 'Chưa thể kết nối đến máy chủ Portfolio'}
        </h1>
        <p className="max-w-md text-[length:var(--text-sm)] text-[var(--color-muted)]">
          {isPrivate
            ? 'Chủ sở hữu đang cập nhật nội dung và chưa công khai trang này.'
            : 'Máy chủ có thể đang khởi động lại hoặc chưa cấu hình kết nối. Vui lòng thử tải lại.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          {!isPrivate && (
            <button
              type="button"
              onClick={() => void refetch()}
              className="min-h-[42px] rounded-[var(--radius-md)] bg-[var(--color-primary)] px-5 py-2 text-[length:var(--text-sm)] font-semibold text-[var(--color-on-primary)] cursor-pointer"
            >
              Thử lại
            </button>
          )}
          <a
            href="/admin/login"
            className="min-h-[42px] inline-flex items-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2 text-[length:var(--text-sm)] font-medium text-[var(--color-heading)]"
          >
            Đăng nhập Owner
          </a>
        </div>
      </div>
    );
  }

  return (
    <PublicLayout
      displayName={portfolio.profile.display_name}
      settings={portfolio.settings}
      navItems={navItems}
      activeSectionId={activeSectionId}
      isScrolled={isScrolled}
      hasContactSection={hasContactSection}
      isDemo={false}
    >
      {orderedSections.map((section) => {
        if (!sectionHasContent[section.section_key]) return null;

        switch (section.section_key) {
          case 'hero':
            return (
              <HeroSection
                key={section.id}
                profile={portfolio.profile}
                templateKey={portfolio.settings.template_key}
                variant={portfolio.settings.component_config.hero}
                isDemo={false}
              />
            );
          case 'about':
            return (
              <AboutSection
                key={section.id}
                profile={portfolio.profile}
                title={section.title_override}
                description={section.description_override}
                variant={portfolio.settings.component_config.about}
              />
            );
          case 'skills':
            return (
              <SkillsSection
                key={section.id}
                groups={portfolio.skill_groups}
                skills={portfolio.skills}
                title={section.title_override}
                description={section.description_override}
                variant={portfolio.settings.component_config.skills}
              />
            );
          case 'projects':
            return (
              <ProjectsSection
                key={section.id}
                projects={portfolio.projects}
                tags={portfolio.project_tags}
                templateKey={portfolio.settings.template_key}
                title={section.title_override}
                description={section.description_override}
                variant={portfolio.settings.component_config.projects}
              />
            );
          case 'experience':
            return (
              <ExperienceSection
                key={section.id}
                items={portfolio.experiences}
                title={section.title_override}
                description={section.description_override}
              />
            );
          case 'education':
            return (
              <EducationSection
                key={section.id}
                items={portfolio.educations}
                title={section.title_override}
                description={section.description_override}
              />
            );
          case 'workflow':
            return (
              <WorkflowSection
                key={section.id}
                steps={portfolio.workflow_steps}
                title={section.title_override}
                description={section.description_override}
              />
            );
          case 'contact':
            return (
              <ContactSection
                key={section.id}
                links={portfolio.social_links}
                title={section.title_override}
                description={section.description_override}
                variant={portfolio.settings.component_config.contact}
              />
            );
          default:
            return null;
        }
      })}
    </PublicLayout>
  );
}
