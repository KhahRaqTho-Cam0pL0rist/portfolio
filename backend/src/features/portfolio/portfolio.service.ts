import { type Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { mapMediaAssetDto } from '../profile/profile.service.js';
import {
  buildProjectYearWhere,
  extractProjectYear,
  mapProjectDto,
} from '../projects/projects.service.js';

export interface PublicProjectsQuery {
  tagSlug?: string;
  year?: number;
  q?: string;
  page?: number;
  limit?: number;
}

async function buildPortfolioPayload(userId: string, includeDrafts: boolean) {
  const owner = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      profile: { include: { avatarMedia: true, heroMedia: true } },
      settings: true,
      socialLinks: {
        where: includeDrafts ? {} : { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      },
      skillGroups: {
        where: includeDrafts ? {} : { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      },
      skills: {
        where: includeDrafts ? {} : { publicationStatus: 'published', isVisible: true },
        orderBy: { sortOrder: 'asc' },
      },
      projects: {
        where: includeDrafts ? {} : { publicationStatus: 'published' },
        include: {
          coverMedia: true,
          tagRelations: { include: { tag: true } },
          mediaItems: { include: { mediaAsset: true }, orderBy: { sortOrder: 'asc' } },
        },
        orderBy: [{ isFeatured: 'desc' }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
      },
      projectTags: { orderBy: { name: 'asc' } },
      experiences: {
        where: includeDrafts ? {} : { publicationStatus: 'published' },
        orderBy: [{ sortOrder: 'asc' }, { startDate: 'desc' }],
      },
      educations: {
        where: includeDrafts ? {} : { publicationStatus: 'published' },
        orderBy: [{ sortOrder: 'asc' }, { startDate: 'desc' }],
      },
      workflowSteps: {
        where: includeDrafts ? {} : { isVisible: true },
        orderBy: { sortOrder: 'asc' },
      },
      portfolioSections: {
        where: includeDrafts ? {} : { isEnabled: true },
        orderBy: { sortOrder: 'asc' },
      },
    },
  });

  if (!owner || !owner.profile) {
    throw new NotFoundError('Portfolio chưa được khởi tạo', 'PORTFOLIO_NOT_FOUND');
  }

  if (!includeDrafts && !owner.profile.isPublic) {
    throw new NotFoundError('Portfolio hiện đang ở chế độ riêng tư', 'PORTFOLIO_NOT_PUBLIC');
  }

  const p = owner.profile;
  // Privacy rule: Public API exposes users.career_direction ONLY when show_career_direction = TRUE
  const publicCareerDirection =
    includeDrafts || p.showCareerDirection ? owner.careerDirection : null;

  return {
    is_preview: includeDrafts,
    profile: {
      display_name: p.displayName,
      full_name: p.fullName,
      headline: p.headline,
      career_direction: publicCareerDirection,
      show_career_direction: p.showCareerDirection,
      short_bio: p.shortBio,
      about_content: p.aboutContent,
      university: p.university,
      major: p.major,
      academic_year: p.academicYear,
      location: p.location,
      availability_label: p.availabilityLabel,
      avatar_media: mapMediaAssetDto(p.avatarMedia),
      hero_media: mapMediaAssetDto(p.heroMedia),
      is_public: p.isPublic,
    },
    social_links: owner.socialLinks.map((l) => ({
      id: l.id,
      platform: l.platform,
      label: l.label,
      url: l.url,
      is_visible: l.isVisible,
      sort_order: l.sortOrder,
    })),
    skill_groups: owner.skillGroups.map((g) => ({
      id: g.id,
      name: g.name,
      description: g.description,
      sort_order: g.sortOrder,
      is_visible: g.isVisible,
    })),
    skills: owner.skills.map((s) => ({
      id: s.id,
      group_id: s.groupId,
      name: s.name,
      description: s.description,
      proficiency_label: s.proficiencyLabel,
      sort_order: s.sortOrder,
      is_visible: s.isVisible,
      publication_status: s.publicationStatus,
    })),
    projects: owner.projects.map(mapProjectDto),
    project_tags: owner.projectTags.map((t) => ({
      id: t.id,
      name: t.name,
      slug: t.slug,
      description: t.description,
      color: t.color,
    })),
    experiences: owner.experiences.map((e) => ({
      id: e.id,
      position: e.position,
      organization: e.organization,
      description: e.description,
      achievements: e.achievements,
      start_date: e.startDate ? e.startDate.toISOString().slice(0, 10) : null,
      end_date: e.endDate ? e.endDate.toISOString().slice(0, 10) : null,
      is_current: e.isCurrent,
      sort_order: e.sortOrder,
      publication_status: e.publicationStatus,
    })),
    educations: owner.educations.map((e) => ({
      id: e.id,
      institution: e.institution,
      major: e.major,
      description: e.description,
      start_date: e.startDate ? e.startDate.toISOString().slice(0, 10) : null,
      end_date: e.endDate ? e.endDate.toISOString().slice(0, 10) : null,
      achievement: e.achievement,
      sort_order: e.sortOrder,
      publication_status: e.publicationStatus,
    })),
    workflow_steps: owner.workflowSteps.map((w) => ({
      id: w.id,
      title: w.title,
      description: w.description,
      sort_order: w.sortOrder,
      is_visible: w.isVisible,
    })),
    sections: owner.portfolioSections.map((s) => ({
      id: s.id,
      section_key: s.sectionKey,
      title_override: s.titleOverride,
      description_override: s.descriptionOverride,
      is_enabled: s.isEnabled,
      sort_order: s.sortOrder,
    })),
    settings: {
      template_key: owner.settings?.templateKey ?? 'editorial-mint',
      theme_key: owner.settings?.themeKey ?? 'editorial-mint',
      color_config: owner.settings?.colorConfig ?? {},
      component_config: owner.settings?.componentConfig ?? {},
    },
  };
}

export const portfolioService = {
  async getPublicPortfolio() {
    const publicProfile = await prisma.userProfile.findFirst({
      where: { isPublic: true, user: { status: 'active' } },
      select: { userId: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!publicProfile) {
      throw new NotFoundError('Chưa có Portfolio nào được công khai', 'PORTFOLIO_NOT_PUBLIC');
    }
    return buildPortfolioPayload(publicProfile.userId, false);
  },

  async getPublicProjects(options: PublicProjectsQuery = {}) {
    const page = Math.max(1, options.page ?? 1);
    const limit = Math.min(50, Math.max(1, options.limit ?? 6));

    const publicProfile = await prisma.userProfile.findFirst({
      where: { isPublic: true, user: { status: 'active' } },
      select: { userId: true },
      orderBy: { createdAt: 'asc' },
    });
    if (!publicProfile) {
      return {
        items: [],
        pagination: {
          page,
          limit,
          total: 0,
          total_pages: 0,
          has_next: false,
          has_prev: false,
        },
        filters: {
          year: options.year ?? null,
          tag: options.tagSlug ?? null,
          q: options.q ?? null,
          available_years: [] as { year: number; count: number }[],
        },
      };
    }

    const andClauses: Prisma.ProjectWhereInput[] = [];
    if (options.year) {
      andClauses.push(buildProjectYearWhere(options.year));
    }
    if (options.q) {
      andClauses.push({
        OR: [
          { title: { contains: options.q, mode: 'insensitive' } },
          { shortDescription: { contains: options.q, mode: 'insensitive' } },
          { role: { contains: options.q, mode: 'insensitive' } },
        ],
      });
    }

    const where: Prisma.ProjectWhereInput = {
      userId: publicProfile.userId,
      publicationStatus: 'published',
      ...(options.tagSlug ? { tagRelations: { some: { tag: { slug: options.tagSlug } } } } : {}),
      ...(andClauses.length > 0 ? { AND: andClauses } : {}),
    };

    const [total, projects, allPublishedDates] = await Promise.all([
      prisma.project.count({ where }),
      prisma.project.findMany({
        where,
        include: {
          coverMedia: true,
          tagRelations: { include: { tag: true } },
          mediaItems: { include: { mediaAsset: true }, orderBy: { sortOrder: 'asc' } },
        },
        orderBy: [
          { startDate: { sort: 'desc', nulls: 'last' } },
          { isFeatured: 'desc' },
          { sortOrder: 'asc' },
          { createdAt: 'desc' },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.project.findMany({
        where: {
          userId: publicProfile.userId,
          publicationStatus: 'published',
        },
        select: { startDate: true, endDate: true, createdAt: true },
      }),
    ]);

    const yearCounts = new Map<number, number>();
    for (const row of allPublishedDates) {
      const y = extractProjectYear(row);
      yearCounts.set(y, (yearCounts.get(y) ?? 0) + 1);
    }
    const availableYears = [...yearCounts.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([year, count]) => ({ year, count }));

    const totalPages = total === 0 ? 0 : Math.ceil(total / limit);

    return {
      items: projects.map(mapProjectDto),
      pagination: {
        page,
        limit,
        total,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_prev: page > 1,
      },
      filters: {
        year: options.year ?? null,
        tag: options.tagSlug ?? null,
        q: options.q ?? null,
        available_years: availableYears,
      },
    };
  },

  async getPublicProjectBySlug(slug: string) {
    const publicProfile = await prisma.userProfile.findFirst({
      where: { isPublic: true, user: { status: 'active' } },
      select: { userId: true },
    });
    if (!publicProfile) {
      throw new NotFoundError('Không tìm thấy dự án', 'PROJECT_NOT_FOUND');
    }

    const project = await prisma.project.findFirst({
      where: {
        userId: publicProfile.userId,
        slug,
        publicationStatus: 'published',
      },
      include: {
        coverMedia: true,
        tagRelations: { include: { tag: true } },
        mediaItems: { include: { mediaAsset: true }, orderBy: { sortOrder: 'asc' } },
      },
    });

    if (!project) throw new NotFoundError('Không tìm thấy dự án', 'PROJECT_NOT_FOUND');
    return mapProjectDto(project);
  },

  async getAdminPreview(userId: string) {
    return buildPortfolioPayload(userId, true);
  },

  async getDashboardMetrics(userId: string) {
    const [
      projectsPublished,
      projectsDraft,
      skillsPublished,
      skillsDraft,
      mediaCount,
      sectionsEnabled,
      profile,
    ] = await Promise.all([
      prisma.project.count({ where: { userId, publicationStatus: 'published' } }),
      prisma.project.count({ where: { userId, publicationStatus: 'draft' } }),
      prisma.skill.count({ where: { userId, publicationStatus: 'published' } }),
      prisma.skill.count({ where: { userId, publicationStatus: 'draft' } }),
      prisma.mediaAsset.count({ where: { userId } }),
      prisma.portfolioSection.count({ where: { userId, isEnabled: true } }),
      prisma.userProfile.findUnique({ where: { userId }, select: { isPublic: true, displayName: true } }),
    ]);

    return {
      projects_published: projectsPublished,
      projects_draft: projectsDraft,
      skills_published: skillsPublished,
      skills_draft: skillsDraft,
      media_count: mediaCount,
      sections_enabled: sectionsEnabled,
      is_public: profile?.isPublic ?? false,
      display_name: profile?.displayName ?? '',
    };
  },
};
