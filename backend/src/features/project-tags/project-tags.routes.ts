import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { asyncHandler, sendSuccess, slugify } from '../../shared/utils/response.js';
import { uuidParamSchema } from '../media/media.validation.js';

const createTagSchema = z.object({
  name: z.string().trim().min(1, 'Tên tag là bắt buộc').max(100),
  description: z.string().trim().max(300).nullable().optional(),
  color: z.string().trim().max(20).nullable().optional(),
});

const updateTagSchema = createTagSchema.partial();

export const projectTagsAdminRouter = Router();

projectTagsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const tags = await prisma.projectTag.findMany({
      where: { userId: req.user!.id },
      include: { _count: { select: { tagRelations: true } } },
      orderBy: { name: 'asc' },
    });
    return sendSuccess(
      res,
      tags.map((t) => ({
        id: t.id,
        name: t.name,
        slug: t.slug,
        description: t.description,
        color: t.color,
        project_count: t._count.tagRelations,
      }))
    );
  })
);

projectTagsAdminRouter.post(
  '/',
  validateRequest({ body: createTagSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const { name, description, color } = req.body as z.infer<typeof createTagSchema>;
    const created = await prisma.projectTag.create({
      data: {
        userId,
        name,
        slug: slugify(name),
        description: description ?? null,
        color: color ?? null,
      },
    });
    return sendSuccess(
      res,
      {
        id: created.id,
        name: created.name,
        slug: created.slug,
        description: created.description,
        color: created.color,
        project_count: 0,
      },
      'Tạo tag thành công',
      201
    );
  })
);

projectTagsAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: updateTagSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const id = String(req.params.id);
    const existing = await prisma.projectTag.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundError('Không tìm thấy tag');

    const body = req.body as z.infer<typeof updateTagSchema>;
    const updated = await prisma.projectTag.update({
      where: { id },
      data: {
        ...(body.name !== undefined ? { name: body.name, slug: slugify(body.name) } : {}),
        ...(body.description !== undefined ? { description: body.description } : {}),
        ...(body.color !== undefined ? { color: body.color } : {}),
      },
    });
    return sendSuccess(res, updated, 'Cập nhật tag thành công');
  })
);

projectTagsAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const id = String(req.params.id);
    const existing = await prisma.projectTag.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundError('Không tìm thấy tag');

    await prisma.projectTag.delete({ where: { id } });
    return sendSuccess(res, { deleted: true, id }, 'Đã xóa tag');
  })
);
