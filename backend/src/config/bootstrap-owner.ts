import { prisma } from './database.js';
import { logger } from './logger.js';
import { hashAccessCode } from '../shared/utils/hash.js';

const DEFAULT_SECTIONS = [
  { key: 'hero', order: 1, title: null, desc: null },
  { key: 'projects', order: 2, title: 'Tuyển tập dự án', desc: null },
  { key: 'about', order: 3, title: 'Góc nhìn & Định hướng', desc: null },
  { key: 'workflow', order: 4, title: 'Quy trình sản xuất', desc: null },
  { key: 'skills', order: 5, title: 'Năng lực & Công cụ', desc: null },
  { key: 'experience', order: 6, title: 'Kinh nghiệm & Cộng tác', desc: null },
  { key: 'education', order: 7, title: 'Học vấn', desc: null },
  { key: 'contact', order: 8, title: 'Cùng tạo nên dự án tiếp theo', desc: null },
];

/**
 * Idempotently bootstraps the initial single Owner account on a brand-new database
 * using environment variables (never hardcoded personal data).
 * Does nothing if any user already exists.
 */
export async function bootstrapOwnerIfEmpty(): Promise<void> {
  const existingCount = await prisma.user.count();
  if (existingCount > 0) return;

  const accessCode = process.env.OWNER_ACCESS_CODE?.trim();
  if (!accessCode || accessCode.length < 6) {
    logger.warn('Skipping auto-bootstrap: OWNER_ACCESS_CODE is missing or shorter than 6 chars');
    return;
  }

  const email = process.env.OWNER_EMAIL?.trim() || null;
  const displayName = process.env.OWNER_DISPLAY_NAME?.trim() || 'Creative Student Portfolio';
  const fullName = process.env.OWNER_FULL_NAME?.trim() || null;
  const careerDirection = process.env.OWNER_CAREER_DIRECTION?.trim() || null;

  await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email,
        accessCodeHash: hashAccessCode(accessCode),
        careerDirection,
        status: 'active',
      },
    });

    await tx.userProfile.create({
      data: {
        userId: user.id,
        displayName,
        fullName,
        showCareerDirection: false,
        isPublic: true,
      },
    });

    await tx.userSetting.create({
      data: {
        userId: user.id,
        templateKey: 'editorial-mint',
        themeKey: 'editorial-mint',
        colorConfig: {},
        componentConfig: {
          hero: 'split',
          about: 'split-facts',
          skills: 'categorized',
          projects: 'featured-plus-grid',
          experience: 'timeline',
          contact: 'split',
        },
      },
    });

    await tx.portfolioSection.createMany({
      data: DEFAULT_SECTIONS.map((s) => ({
        userId: user.id,
        sectionKey: s.key,
        titleOverride: s.title,
        descriptionOverride: s.desc,
        isEnabled: true,
        sortOrder: s.order,
      })),
    });
  });

  logger.info('Bootstrapped initial Owner account from environment variables', {
    displayName,
    hasEmail: Boolean(email),
  });
}
