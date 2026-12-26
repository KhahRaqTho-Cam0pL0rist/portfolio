import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import {
  SUPPORTED_SECTIONS,
  SUPPORTED_TEMPLATES,
  SUPPORTED_THEMES,
} from '../../shared/constants/portfolio.constants.js';
import { asyncHandler, sendSuccess } from '../../shared/utils/response.js';

const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, 'Mã màu phải theo định dạng #RRGGBB');

const updateSettingsSchema = z.object({
  template_key: z.enum(SUPPORTED_TEMPLATES).optional(),
  theme_key: z.enum(SUPPORTED_THEMES).optional(),
  color_config: z
    .object({
      background: hexColor.optional(),
      surface: hexColor.optional(),
      primary: hexColor.optional(),
      heading: hexColor.optional(),
      body: hexColor.optional(),
      muted: hexColor.optional(),
      border: hexColor.optional(),
    })
    .optional(),
  component_config: z
    .object({
      hero: z.enum(['split', 'centered', 'editorial']).optional(),
      about: z.enum(['text-portrait', 'editorial-block', 'split-facts']).optional(),
      skills: z.enum(['categorized', 'icon-grid', 'list']).optional(),
      projects: z.enum(['featured-plus-grid', 'three-column', 'two-column', 'horizontal']).optional(),
      experience: z.enum(['timeline', 'cards']).optional(),
      contact: z.enum(['split', 'centered']).optional(),
    })
    .optional(),
});

const sectionKeyParamSchema = z.object({
  sectionKey: z.enum(SUPPORTED_SECTIONS),
});

const updateSectionSchema = z.object({
  title_override: z.string().trim().max(200).nullable().optional(),
  description_override: z.string().trim().max(1000).nullable().optional(),
  is_enabled: z.boolean().optional(),
  sort_order: z.number().int().min(0).optional(),
});

const reorderSectionsSchema = z.object({
  sections: z.array(
    z.object({
      section_key: z.enum(SUPPORTED_SECTIONS),
      sort_order: z.number().int().min(0),
    })
  ),
});

export const settingsAdminRouter = Router();
export const sectionsAdminRouter = Router();

settingsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const settings = await prisma.userSetting.upsert({
      where: { userId: req.user!.id },
      create: {
        userId: req.user!.id,
        templateKey: 'editorial-mint',
        themeKey: 'editorial-mint',
      },
      update: {},
    });
    return sendSuccess(res, {
      template_key: settings.templateKey,
      theme_key: settings.themeKey,
      color_config: settings.colorConfig,
      component_config: settings.componentConfig,
    });
  })
);

settingsAdminRouter.patch(
  '/',
  validateRequest({ body: updateSettingsSchema }),
  asyncHandler(async (req, res) => {
    const b = req.body as z.infer<typeof updateSettingsSchema>;
    const updated = await prisma.userSetting.upsert({
      where: { userId: req.user!.id },
      create: {
        userId: req.user!.id,
        templateKey: b.template_key ?? 'editorial-mint',
        themeKey: b.theme_key ?? 'editorial-mint',
        colorConfig: b.color_config ?? {},
        componentConfig: b.component_config ?? {},
      },
      update: {
        ...(b.template_key !== undefined ? { templateKey: b.template_key } : {}),
        ...(b.theme_key !== undefined ? { themeKey: b.theme_key } : {}),
        ...(b.color_config !== undefined ? { colorConfig: b.color_config } : {}),
        ...(b.component_config !== undefined ? { componentConfig: b.component_config } : {}),
      },
    });
    return sendSuccess(
      res,
      {
        template_key: updated.templateKey,
        theme_key: updated.themeKey,
        color_config: updated.colorConfig,
        component_config: updated.componentConfig,
      },
      'Cập nhật cấu hình giao diện thành công'
    );
  })
);

sectionsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const sections = await prisma.portfolioSection.findMany({
      where: { userId: req.user!.id },
      orderBy: { sortOrder: 'asc' },
    });
    return sendSuccess(
      res,
      sections.map((s) => ({
        id: s.id,
        section_key: s.sectionKey,
        title_override: s.titleOverride,
        description_override: s.descriptionOverride,
        is_enabled: s.isEnabled,
        sort_order: s.sortOrder,
      }))
    );
  })
);

sectionsAdminRouter.patch(
  '/reorder',
  validateRequest({ body: reorderSectionsSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const { sections } = req.body as z.infer<typeof reorderSectionsSchema>;
    await prisma.$transaction(
      sections.map((s) =>
        prisma.portfolioSection.upsert({
          where: { userId_sectionKey: { userId, sectionKey: s.section_key } },
          create: { userId, sectionKey: s.section_key, sortOrder: s.sort_order },
          update: { sortOrder: s.sort_order },
        })
      )
    );
    return sendSuccess(res, { reordered: true }, 'Đã cập nhật thứ tự Section');
  })
);

sectionsAdminRouter.patch(
  '/:sectionKey',
  validateRequest({ params: sectionKeyParamSchema, body: updateSectionSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const sectionKey = String(req.params.sectionKey);
    const b = req.body as z.infer<typeof updateSectionSchema>;
    const updated = await prisma.portfolioSection.upsert({
      where: { userId_sectionKey: { userId, sectionKey } },
      create: {
        userId,
        sectionKey,
        titleOverride: b.title_override ?? null,
        descriptionOverride: b.description_override ?? null,
        isEnabled: b.is_enabled ?? true,
        sortOrder: b.sort_order ?? 0,
      },
      update: {
        ...(b.title_override !== undefined ? { titleOverride: b.title_override } : {}),
        ...(b.description_override !== undefined
          ? { descriptionOverride: b.description_override }
          : {}),
        ...(b.is_enabled !== undefined ? { isEnabled: b.is_enabled } : {}),
        ...(b.sort_order !== undefined ? { sortOrder: b.sort_order } : {}),
      },
    });
    return sendSuccess(
      res,
      {
        id: updated.id,
        section_key: updated.sectionKey,
        title_override: updated.titleOverride,
        description_override: updated.descriptionOverride,
        is_enabled: updated.isEnabled,
        sort_order: updated.sortOrder,
      },
      'Cập nhật Section thành công'
    );
  })
);
