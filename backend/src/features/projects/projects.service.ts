import { type Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/app-error.js';
import { slugify } from '../../shared/utils/response.js';
import { mapMediaAssetDto } from '../profile/profile.service.js';
import { type CreateProjectBody, type UpdateProjectBody } from './projects.validation.js';

export function extractProjectYear(p: {
  startDate: Date | null;
  endDate: Date | null;
  createdAt: Date;
}): number {
  const refDate = p.startDate ?? p.endDate ?? p.createdAt;
  return refDate.getUTCFullYear();
}

export function buildProjectYearWhere(year: number): Prisma.ProjectWhereInput {
  const yearStart = new Date(Date.UTC(year, 0, 1));
  const yearEnd = new Date(Date.UTC(year + 1, 0, 1));
  return {
    OR: [
      { startDate: { gte: yearStart, lt: yearEnd } },
      { startDate: null, endDate: { gte: yearStart, lt: yearEnd } },
      { startDate: null, endDate: null, createdAt: { gte: yearStart, lt: yearEnd } },
    ],
  };
}

export function mapProjectDto(p: {
  id: string;
  title: string;
  slug: string;
  shortDescription: string | null;
  description: string | null;
  participationType: string | null;
  role: string | null;
  tools: string[];
  coverMediaId: string | null;
  startDate: Date | null;
  endDate: Date | null;
  externalUrl: string | null;
  isFeatured: boolean;
  sortOrder: number;
  publicationStatus: string;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  coverMedia: Parameters<typeof mapMediaAssetDto>[0];
  tagRelations: { tag: { id: string; name: string; slug: string; description: string | null; color: string | null } }[];
  mediaItems: {
    id: string;
    displayRole: string;
    caption: string | null;
    sortOrder: number;
    mediaAsset: NonNullable<Parameters<typeof mapMediaAssetDto>[0]>;
  }[];
}) {
  return {
    id: p.id,
    title: p.title,
    slug: p.slug,
    short_description: p.shortDescription,
    description: p.description,
    participation_type: p.participationType,
    role: p.role,
    tools: p.tools,
    cover_media_id: p.coverMediaId,
    cover_media: mapMediaAssetDto(p.coverMedia),
    start_date: p.startDate ? p.startDate.toISOString().slice(0, 10) : null,
    end_date: p.endDate ? p.endDate.toISOString().slice(0, 10) : null,
    year: extractProjectYear(p),
    external_url: p.externalUrl,
    is_featured: p.isFeatured,
    sort_order: p.sortOrder,
    publication_status: p.publicationStatus,
    published_at: p.publishedAt,
    tags: p.tagRelations.map((r) => ({
      id: r.tag.id,
      name: r.tag.name,
      slug: r.tag.slug,
      description: r.tag.description,
      color: r.tag.color,
    })),
    media_items: p.mediaItems
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .map((m) => ({
        id: m.id,
        display_role: m.displayRole,
        caption: m.caption,
        sort_order: m.sortOrder,
        media_asset: mapMediaAssetDto(m.mediaAsset),
      })),
    created_at: p.createdAt,
    updated_at: p.updatedAt,
  };
}

const projectInclude = {
  coverMedia: true,
  tagRelations: { include: { tag: true } },
  mediaItems: { include: { mediaAsset: true }, orderBy: { sortOrder: 'asc' as const } },
};

async function assertOwnership(
  userId: string,
  tagIds: string[] = [],
  mediaIds: string[] = []
) {
  const uniqueTags = [...new Set(tagIds)];
  if (uniqueTags.length > 0) {
    const ownedTags = await prisma.projectTag.count({
      where: { userId, id: { in: uniqueTags } },
    });
    if (ownedTags !== uniqueTags.length) {
      throw new ForbiddenError('Một hoặc nhiều Tag không thuộc quyền sở hữu của bạn');
    }
  }

  const uniqueMedia = [...new Set(mediaIds.filter(Boolean))];
  if (uniqueMedia.length > 0) {
    const ownedMedia = await prisma.mediaAsset.count({
      where: { userId, id: { in: uniqueMedia } },
    });
    if (ownedMedia !== uniqueMedia.length) {
      throw new ForbiddenError('Một hoặc nhiều Media Asset không thuộc quyền sở hữu của bạn');
    }
  }
}

async function generateUniqueSlug(userId: string, base: string, excludeId?: string) {
  const clean = slugify(base);
  let candidate = clean;
  let counter = 2;
  while (true) {
    const existing = await prisma.project.findFirst({
      where: { userId, slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    if (!existing) return candidate;
    candidate = `${clean}-${counter++}`;
  }
}

export const projectsService = {
  async listAdmin(
    userId: string,
    filters: { status?: string; featured?: string; tagId?: string; q?: string; year?: number }
  ) {
    const andClauses: Prisma.ProjectWhereInput[] = [];
    if (filters.year) {
      andClauses.push(buildProjectYearWhere(filters.year));
    }

    const projects = await prisma.project.findMany({
      where: {
        userId,
        ...(filters.status ? { publicationStatus: filters.status } : {}),
        ...(filters.featured === 'true' ? { isFeatured: true } : {}),
        ...(filters.tagId ? { tagRelations: { some: { tagId: filters.tagId } } } : {}),
        ...(filters.q ? { title: { contains: filters.q, mode: 'insensitive' } } : {}),
        ...(andClauses.length > 0 ? { AND: andClauses } : {}),
      },
      include: projectInclude,
      orderBy: [{ startDate: { sort: 'desc', nulls: 'last' } }, { sortOrder: 'asc' }, { createdAt: 'desc' }],
    });

    return projects.map(mapProjectDto);
  },

  async getAdminById(userId: string, projectId: string) {
    const project = await prisma.project.findFirst({
      where: { id: projectId, userId },
      include: projectInclude,
    });
    if (!project) throw new NotFoundError('Không tìm thấy dự án', 'PROJECT_NOT_FOUND');
    return mapProjectDto(project);
  },

  async create(userId: string, body: CreateProjectBody) {
    const mediaIds = [
      ...(body.cover_media_id ? [body.cover_media_id] : []),
      ...body.media_items.map((m) => m.media_asset_id),
    ];
    await assertOwnership(userId, body.tag_ids, mediaIds);

    const slug = await generateUniqueSlug(userId, body.slug || body.title);
    const uniqueTagIds = [...new Set(body.tag_ids)];

    const created = await prisma.$transaction(async (tx) => {
      const proj = await tx.project.create({
        data: {
          userId,
          title: body.title,
          slug,
          shortDescription: body.short_description ?? null,
          description: body.description ?? null,
          participationType: body.participation_type ?? null,
          role: body.role ?? null,
          tools: body.tools,
          coverMediaId: body.cover_media_id ?? null,
          startDate: body.start_date ? new Date(body.start_date) : null,
          endDate: body.end_date ? new Date(body.end_date) : null,
          externalUrl: body.external_url ?? null,
          isFeatured: body.is_featured,
          sortOrder: body.sort_order,
          publicationStatus: body.publication_status,
          publishedAt: body.publication_status === 'published' ? new Date() : null,
        },
      });

      if (uniqueTagIds.length > 0) {
        await tx.projectTagRelation.createMany({
          data: uniqueTagIds.map((tagId) => ({ projectId: proj.id, tagId, userId })),
          skipDuplicates: true,
        });
      }

      if (body.media_items.length > 0) {
        await tx.projectMedia.createMany({
          data: body.media_items.map((m, idx) => ({
            projectId: proj.id,
            mediaAssetId: m.media_asset_id,
            displayRole: m.display_role,
            caption: m.caption ?? null,
            sortOrder: m.sort_order ?? idx,
          })),
          skipDuplicates: true,
        });
      }

      return tx.project.findUniqueOrThrow({
        where: { id: proj.id },
        include: projectInclude,
      });
    });

    return mapProjectDto(created);
  },

  async update(userId: string, projectId: string, body: UpdateProjectBody) {
    const existing = await prisma.project.findFirst({ where: { id: projectId, userId } });
    if (!existing) throw new NotFoundError('Không tìm thấy dự án', 'PROJECT_NOT_FOUND');

    const mediaIds = [
      ...(body.cover_media_id ? [body.cover_media_id] : []),
      ...(body.media_items ? body.media_items.map((m) => m.media_asset_id) : []),
    ];
    await assertOwnership(userId, body.tag_ids ?? [], mediaIds);

    const slug = body.slug
      ? await generateUniqueSlug(userId, body.slug, projectId)
      : undefined;

    const updated = await prisma.$transaction(async (tx) => {
      await tx.project.update({
        where: { id: projectId },
        data: {
          ...(body.title !== undefined ? { title: body.title } : {}),
          ...(slug !== undefined ? { slug } : {}),
          ...(body.short_description !== undefined ? { shortDescription: body.short_description } : {}),
          ...(body.description !== undefined ? { description: body.description } : {}),
          ...(body.participation_type !== undefined ? { participationType: body.participation_type } : {}),
          ...(body.role !== undefined ? { role: body.role } : {}),
          ...(body.tools !== undefined ? { tools: body.tools } : {}),
          ...(body.cover_media_id !== undefined ? { coverMediaId: body.cover_media_id } : {}),
          ...(body.start_date !== undefined
            ? { startDate: body.start_date ? new Date(body.start_date) : null }
            : {}),
          ...(body.end_date !== undefined
            ? { endDate: body.end_date ? new Date(body.end_date) : null }
            : {}),
          ...(body.external_url !== undefined ? { externalUrl: body.external_url } : {}),
          ...(body.is_featured !== undefined ? { isFeatured: body.is_featured } : {}),
          ...(body.sort_order !== undefined ? { sortOrder: body.sort_order } : {}),
          ...(body.publication_status !== undefined
            ? {
                publicationStatus: body.publication_status,
                publishedAt:
                  body.publication_status === 'published'
                    ? existing.publishedAt ?? new Date()
                    : null,
              }
            : {}),
        },
      });

      if (body.tag_ids !== undefined) {
        await tx.projectTagRelation.deleteMany({ where: { projectId } });
        const uniqueTagIds = [...new Set(body.tag_ids)];
        if (uniqueTagIds.length > 0) {
          await tx.projectTagRelation.createMany({
            data: uniqueTagIds.map((tagId) => ({ projectId, tagId, userId })),
            skipDuplicates: true,
          });
        }
      }

      if (body.media_items !== undefined) {
        await tx.projectMedia.deleteMany({ where: { projectId } });
        if (body.media_items.length > 0) {
          await tx.projectMedia.createMany({
            data: body.media_items.map((m, idx) => ({
              projectId,
              mediaAssetId: m.media_asset_id,
              displayRole: m.display_role,
              caption: m.caption ?? null,
              sortOrder: m.sort_order ?? idx,
            })),
            skipDuplicates: true,
          });
        }
      }

      return tx.project.findUniqueOrThrow({
        where: { id: projectId },
        include: projectInclude,
      });
    });

    return mapProjectDto(updated);
  },

  async remove(userId: string, projectId: string) {
    const existing = await prisma.project.findFirst({ where: { id: projectId, userId } });
    if (!existing) throw new NotFoundError('Không tìm thấy dự án', 'PROJECT_NOT_FOUND');

    // Cascade removes project_tag_relations & project_media; preserves shared media_assets (BR-17)
    await prisma.project.delete({ where: { id: projectId } });
    return { deleted: true, id: projectId };
  },
};
