import { prisma } from '../../config/database.js';
import { type UpdateProfileBody } from './profile.validation.js';

export const profileRepository = {
  findOwnerWithProfile(userId: string) {
    return prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        careerDirection: true,
        profile: {
          include: {
            avatarMedia: true,
            heroMedia: true,
          },
        },
      },
    });
  },

  findMediaOwnedByUser(userId: string, mediaId: string) {
    return prisma.mediaAsset.findFirst({
      where: { id: mediaId, userId },
      select: { id: true },
    });
  },

  updateOwnerAndProfile(userId: string, data: UpdateProfileBody) {
    return prisma.$transaction(async (tx) => {
      if (data.career_direction !== undefined) {
        await tx.user.update({
          where: { id: userId },
          data: { careerDirection: data.career_direction },
        });
      }

      const profileUpdate = {
        ...(data.display_name !== undefined ? { displayName: data.display_name } : {}),
        ...(data.full_name !== undefined ? { fullName: data.full_name } : {}),
        ...(data.headline !== undefined ? { headline: data.headline } : {}),
        ...(data.short_bio !== undefined ? { shortBio: data.short_bio } : {}),
        ...(data.about_content !== undefined ? { aboutContent: data.about_content } : {}),
        ...(data.university !== undefined ? { university: data.university } : {}),
        ...(data.major !== undefined ? { major: data.major } : {}),
        ...(data.academic_year !== undefined ? { academicYear: data.academic_year } : {}),
        ...(data.show_career_direction !== undefined
          ? { showCareerDirection: data.show_career_direction }
          : {}),
        ...(data.location !== undefined ? { location: data.location } : {}),
        ...(data.availability_label !== undefined
          ? { availabilityLabel: data.availability_label }
          : {}),
        ...(data.avatar_media_id !== undefined ? { avatarMediaId: data.avatar_media_id } : {}),
        ...(data.hero_media_id !== undefined ? { heroMediaId: data.hero_media_id } : {}),
        ...(data.is_public !== undefined ? { isPublic: data.is_public } : {}),
      };

      await tx.userProfile.upsert({
        where: { userId },
        create: {
          userId,
          displayName: data.display_name ?? 'Creative Student',
          ...profileUpdate,
        },
        update: profileUpdate,
      });

      return tx.user.findUniqueOrThrow({
        where: { id: userId },
        select: {
          id: true,
          email: true,
          careerDirection: true,
          profile: {
            include: {
              avatarMedia: true,
              heroMedia: true,
            },
          },
        },
      });
    });
  },
};
