import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { SUPPORTED_SOCIAL_PLATFORMS } from '../../shared/constants/portfolio.constants.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { asyncHandler, sendSuccess } from '../../shared/utils/response.js';
import { uuidParamSchema } from '../media/media.validation.js';

const socialLinkSchema = z.object({
  platform: z.enum(SUPPORTED_SOCIAL_PLATFORMS),
  label: z.string().trim().max(100).nullable().optional(),
  url: z.string().trim().min(1, 'Liên kết không được trống').max(500),
  is_visible: z.boolean().optional().default(true),
  sort_order: z.number().int().min(0).optional().default(0),
});

export const socialLinksAdminRouter = Router();

socialLinksAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const links = await prisma.socialLink.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return sendSuccess(
      res,
      links.map((l) => ({
        id: l.id,
        platform: l.platform,
        label: l.label,
        url: l.url,
        is_visible: l.isVisible,
        sort_order: l.sortOrder,
      }))
    );
  })
);

socialLinksAdminRouter.post(
  '/',
  validateRequest({ body: socialLinkSchema }),
  asyncHandler(async (req, res) => {
    const b = req.body as z.infer<typeof socialLinkSchema>;
    const created = await prisma.socialLink.create({
      data: {
        userId: req.user!.id,
        platform: b.platform,
        label: b.label ?? null,
        url: b.url,
        isVisible: b.is_visible,
        sortOrder: b.sort_order,
      },
    });
    return sendSuccess(
      res,
      {
        id: created.id,
        platform: created.platform,
        label: created.label,
        url: created.url,
        is_visible: created.isVisible,
        sort_order: created.sortOrder,
      },
      'Thêm liên kết thành công',
      201
    );
  })
);

socialLinksAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: socialLinkSchema.partial() }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.socialLink.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy liên kết');
    const b = req.body as Partial<z.infer<typeof socialLinkSchema>>;
    const updated = await prisma.socialLink.update({
      where: { id },
      data: {
        ...(b.platform !== undefined ? { platform: b.platform } : {}),
        ...(b.label !== undefined ? { label: b.label } : {}),
        ...(b.url !== undefined ? { url: b.url } : {}),
        ...(b.is_visible !== undefined ? { isVisible: b.is_visible } : {}),
        ...(b.sort_order !== undefined ? { sortOrder: b.sort_order } : {}),
      },
    });
    return sendSuccess(res, updated, 'Cập nhật liên kết thành công');
  })
);

socialLinksAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.socialLink.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy liên kết');
    await prisma.socialLink.delete({ where: { id } });
    return sendSuccess(res, { deleted: true, id }, 'Đã xóa liên kết');
  })
);
