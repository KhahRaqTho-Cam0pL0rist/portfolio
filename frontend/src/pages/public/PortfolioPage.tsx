import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { type PublicPortfolioPayload, type SectionKey } from '@/types/portfolio';
import { apiClient } from '@/services/api-client';
import { useDemoPortfolio } from '@/app/DemoContext';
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
import { DemoAppearanceBar } from '@/components/demo/DemoAppearanceBar';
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
  const { portfolio: demoFallback } = useDemoPortfolio();

  const { data: livePortfolio, isLoading } = useQuery({
    queryKey: ['public', 'portfolio'],
    queryFn: () => apiClient.get<PublicPortfolioPayload>('/public/portfolio'),
    retry: 1,
    staleTime: 30_000,
  });

  // Use live Backend PostgreSQL data whenever available; fallback to DEMO only if backend is offline
  const portfolio = livePortfolio ?? demoFallback;
  const isLive = Boolean(livePortfolio);

  useEffect(() => {
    if (portfolio.profile.display_name) {
      document.title = `${portfolio.profile.display_name} | Creative Portfolio`;
    }
  }, [portfolio.profile.display_name]);

  const isScrolled = useScrolledHeader();

  const orderedSections = useMemo(
    () =>
      [...portfolio.sections]
        .filter((s) => s.is_enabled)
        .sort((a, b) => a.sort_order - b.sort_order),
    [portfolio.sections]
  );

  const sectionHasContent = useMemo<Record<SectionKey, boolean>>(() => {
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

  if (isLoading && !livePortfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-bg)] text-[var(--color-muted)]">
        <p className="text-[length:var(--text-sm)]">Đang tải Portfolio...</p>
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
      isDemo={!isLive || portfolio.profile.display_name.includes('[DEMO]')}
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
                isDemo={!isLive || portfolio.profile.display_name.includes('[DEMO]')}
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

      {!isLive && <DemoAppearanceBar />}
    </PublicLayout>
  );
}
