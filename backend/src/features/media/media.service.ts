import { prisma } from '../../config/database.js';
import { getMediaStorageProvider } from '../../integrations/media/media-storage.factory.js';
import { detectImageSignature } from '../../integrations/media/media-storage.interface.js';
import { parseExternalVideoUrl } from '../../integrations/video/video-url.parser.js';
import { BadRequestError, ConflictError, NotFoundError } from '../../shared/errors/app-error.js';
import { mapMediaAssetDto } from '../profile/profile.service.js';

export const mediaService = {
  async listMedia(userId: string, filters: { mediaType?: string; sourceType?: string }) {
    const assets = await prisma.mediaAsset.findMany({
      where: {
        userId,
        ...(filters.mediaType ? { mediaType: filters.mediaType } : {}),
        ...(filters.sourceType ? { sourceType: filters.sourceType } : {}),
      },
      include: {
        _count: {
          select: {
            avatarProfiles: true,
            heroProfiles: true,
            projectCovers: true,
            projectMedia: true,
            skillIcons: true,
            experienceLogos: true,
            workflowIcons: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return assets.map((asset) => {
      const refCount =
        asset._count.avatarProfiles +
        asset._count.heroProfiles +
        asset._count.projectCovers +
        asset._count.projectMedia +
        asset._count.skillIcons +
        asset._count.experienceLogos +
        asset._count.workflowIcons;

      return {
        ...mapMediaAssetDto(asset),
        reference_count: refCount,
        created_at: asset.createdAt,
      };
    });
  },

  async uploadImage(userId: string, file: Express.Multer.File, altText?: string | null) {
    const signature = detectImageSignature(file.buffer);
    if (!signature) {
      throw new BadRequestError(
        'File tải lên không phải hình ảnh hợp lệ (chỉ chấp nhận JPEG, PNG, WebP).',
        'INVALID_IMAGE_FILE'
      );
    }

    const storage = getMediaStorageProvider();
    const stored = await storage.uploadImage(
      {
        buffer: file.buffer,
        originalName: file.originalname,
        mimeType: signature.mimeType,
        sizeBytes: file.size,
        ext: signature.ext,
      },
      `portfolio/${userId}`
    );

    try {
      const created = await prisma.mediaAsset.create({
        data: {
          userId,
          mediaType: 'image',
          sourceType: 'upload',
          originalName: file.originalname.slice(0, 255),
          storageProvider: stored.storageProvider,
          storageKey: stored.storageKey,
          externalUrl: stored.storageProvider === 'cloudinary' ? stored.publicUrl : null,
          mimeType: stored.mimeType,
          fileSizeBytes: BigInt(stored.fileSizeBytes),
          width: stored.width ?? null,
          height: stored.height ?? null,
          altText: altText?.trim() || null,
        },
      });

      return {
        ...mapMediaAssetDto(created),
        reference_count: 0,
        created_at: created.createdAt,
      };
    } catch (err) {
      // Compensating cleanup: never leave orphan uploaded files if DB insert fails
      await storage.delete(stored.storageKey).catch(() => {});
      throw err;
    }
  },

  async registerExternalVideo(
    userId: string,
    payload: { url: string; thumbnail_url?: string | null; alt_text?: string | null }
  ) {
    const parsed = parseExternalVideoUrl(payload.url);

    const created = await prisma.mediaAsset.create({
      data: {
        userId,
        mediaType: 'video',
        sourceType: 'external',
        externalUrl: parsed.externalUrl,
        provider: parsed.provider,
        providerMediaId: parsed.providerMediaId,
        embedUrl: parsed.embedUrl,
        thumbnailUrl: payload.thumbnail_url ?? parsed.thumbnailUrl,
        altText: payload.alt_text ?? null,
      },
    });

    return {
      ...mapMediaAssetDto(created),
      reference_count: 0,
      created_at: created.createdAt,
    };
  },

  async updateMedia(
    userId: string,
    mediaId: string,
    data: { alt_text?: string | null; thumbnail_url?: string | null }
  ) {
    const existing = await prisma.mediaAsset.findFirst({ where: { id: mediaId, userId } });
    if (!existing) throw new NotFoundError('Không tìm thấy tài nguyên media');

    const updated = await prisma.mediaAsset.update({
      where: { id: mediaId },
      data: {
        ...(data.alt_text !== undefined ? { altText: data.alt_text } : {}),
        ...(data.thumbnail_url !== undefined ? { thumbnailUrl: data.thumbnail_url } : {}),
      },
    });

    return mapMediaAssetDto(updated);
  },

  async deleteMedia(userId: string, mediaId: string) {
    const asset = await prisma.mediaAsset.findFirst({
      where: { id: mediaId, userId },
      include: {
        avatarProfiles: { select: { id: true, displayName: true } },
        heroProfiles: { select: { id: true, displayName: true } },
        projectCovers: { select: { id: true, title: true } },
        projectMedia: { include: { project: { select: { id: true, title: true } } } },
        skillIcons: { select: { id: true, name: true } },
        experienceLogos: { select: { id: true, position: true } },
        workflowIcons: { select: { id: true, title: true } },
      },
    });

    if (!asset) throw new NotFoundError('Không tìm thấy tài nguyên media');

    const references: string[] = [
      ...asset.avatarProfiles.map((p) => `Avatar hồ sơ: ${p.displayName}`),
      ...asset.heroProfiles.map((p) => `Ảnh Hero: ${p.displayName}`),
      ...asset.projectCovers.map((p) => `Ảnh bìa dự án: ${p.title}`),
      ...asset.projectMedia.map((pm) => `Gallery dự án: ${pm.project.title}`),
      ...asset.skillIcons.map((s) => `Icon kỹ năng: ${s.name}`),
      ...asset.experienceLogos.map((e) => `Logo kinh nghiệm: ${e.position}`),
      ...asset.workflowIcons.map((w) => `Icon quy trình: ${w.title}`),
    ];

    if (references.length > 0) {
      throw new ConflictError(
        'Tài nguyên media đang được nội dung khác tham chiếu. Vui lòng gỡ liên kết trước khi xóa.',
        'MEDIA_IN_USE',
        { references }
      );
    }

    await prisma.mediaAsset.delete({ where: { id: mediaId } });

    if (asset.sourceType === 'upload' && asset.storageKey) {
      await getMediaStorageProvider().delete(asset.storageKey).catch(() => {});
    }

    return { deleted: true, id: mediaId };
  },
};
