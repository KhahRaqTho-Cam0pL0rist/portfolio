import { getMediaStorageProvider } from '../../integrations/media/media-storage.factory.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/app-error.js';
import { profileRepository } from './profile.repository.js';
import { type UpdateProfileBody } from './profile.validation.js';

export function mapMediaAssetDto(asset: {
  id: string;
  mediaType: string;
  sourceType: string;
  storageProvider: string | null;
  storageKey: string | null;
  externalUrl: string | null;
  provider: string | null;
  providerMediaId: string | null;
  embedUrl: string | null;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
  originalName: string | null;
  mimeType: string | null;
  fileSizeBytes: bigint | null;
} | null) {
  if (!asset) return null;
  let resolvedUrl = asset.externalUrl ?? '';
  if (asset.sourceType === 'upload' && asset.storageKey) {
    if (asset.storageProvider === 'local') {
      resolvedUrl = getMediaStorageProvider().getPublicUrl(asset.storageKey);
    } else if (asset.externalUrl) {
      resolvedUrl = asset.externalUrl;
    } else {
      resolvedUrl = getMediaStorageProvider().getPublicUrl(asset.storageKey);
    }
  }
  return {
    id: asset.id,
    media_type: asset.mediaType,
    source_type: asset.sourceType,
    original_name: asset.originalName,
    url: resolvedUrl,
    external_url: asset.externalUrl,
    provider: asset.provider,
    provider_media_id: asset.providerMediaId,
    embed_url: asset.embedUrl,
    thumbnail_url: asset.thumbnailUrl,
    alt_text: asset.altText,
    width: asset.width,
    height: asset.height,
    mime_type: asset.mimeType,
    file_size_bytes: asset.fileSizeBytes !== null ? Number(asset.fileSizeBytes) : null,
  };
}

export const profileService = {
  async getAdminProfile(userId: string) {
    const owner = await profileRepository.findOwnerWithProfile(userId);
    if (!owner) throw new NotFoundError('Không tìm thấy tài khoản Owner');

    const p = owner.profile;
    return {
      user_id: owner.id,
      email: owner.email,
      career_direction: owner.careerDirection,
      display_name: p?.displayName ?? '',
      full_name: p?.fullName ?? null,
      headline: p?.headline ?? null,
      short_bio: p?.shortBio ?? null,
      about_content: p?.aboutContent ?? null,
      university: p?.university ?? null,
      major: p?.major ?? null,
      academic_year: p?.academicYear ?? null,
      show_career_direction: p?.showCareerDirection ?? false,
      location: p?.location ?? null,
      availability_label: p?.availabilityLabel ?? null,
      avatar_media_id: p?.avatarMediaId ?? null,
      hero_media_id: p?.heroMediaId ?? null,
      avatar_media: mapMediaAssetDto(p?.avatarMedia ?? null),
      hero_media: mapMediaAssetDto(p?.heroMedia ?? null),
      is_public: p?.isPublic ?? false,
    };
  },

  async updateAdminProfile(userId: string, body: UpdateProfileBody) {
    // Enforce cross-entity media ownership (never rely on unguessable UUIDs alone)
    if (body.avatar_media_id) {
      const owned = await profileRepository.findMediaOwnedByUser(userId, body.avatar_media_id);
      if (!owned) throw new ForbiddenError('Avatar media không thuộc quyền sở hữu của bạn');
    }
    if (body.hero_media_id) {
      const owned = await profileRepository.findMediaOwnedByUser(userId, body.hero_media_id);
      if (!owned) throw new ForbiddenError('Hero media không thuộc quyền sở hữu của bạn');
    }

    await profileRepository.updateOwnerAndProfile(userId, body);
    return this.getAdminProfile(userId);
  },
};
