import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { SUPPORTED_PUBLICATION_STATUSES } from '../../shared/constants/portfolio.constants.js';
import { ForbiddenError, NotFoundError } from '../../shared/errors/app-error.js';
import { asyncHandler, sendSuccess } from '../../shared/utils/response.js';
import { uuidParamSchema } from '../media/media.validation.js';

const skillGroupSchema = z.object({
  name: z.string().trim().min(1, 'Tên nhóm kỹ năng là bắt buộc').max(120),
  description: z.string().trim().max(500).nullable().optional(),
  sort_order: z.number().int().min(0).optional().default(0),
  is_visible: z.boolean().optional().default(true),
});

const skillSchema = z.object({
  group_id: z.string().uuid().nullable().optional(),
  name: z.string().trim().min(1, 'Tên kỹ năng là bắt buộc').max(120),
  description: z.string().trim().max(500).nullable().optional(),
  proficiency_label: z.string().trim().max(80).nullable().optional(),
  icon_media_id: z.string().uuid().nullable().optional(),
  sort_order: z.number().int().min(0).optional().default(0),
  is_visible: z.boolean().optional().default(true),
  publication_status: z.enum(SUPPORTED_PUBLICATION_STATUSES).optional().default('published'),
});

const reorderSchema = z.object({
  items: z.array(z.object({ id: z.string().uuid(), sort_order: z.number().int().min(0) })),
});

export const skillGroupsAdminRouter = Router();
export const skillsAdminRouter = Router();

skillGroupsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const groups = await prisma.skillGroup.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return sendSuccess(
      res,
      groups.map((g) => ({
        id: g.id,
        name: g.name,
        description: g.description,
        sort_order: g.sortOrder,
        is_visible: g.isVisible,
      }))
    );
  })
);

skillGroupsAdminRouter.post(
  '/',
  validateRequest({ body: skillGroupSchema }),
  asyncHandler(async (req, res) => {
    const b = req.body as z.infer<typeof skillGroupSchema>;
    const created = await prisma.skillGroup.create({
      data: {
        userId: req.user!.id,
        name: b.name,
        description: b.description ?? null,
        sortOrder: b.sort_order,
        isVisible: b.is_visible,
      },
    });
    return sendSuccess(
      res,
      {
        id: created.id,
        name: created.name,
        description: created.description,
        sort_order: created.sortOrder,
        is_visible: created.isVisible,
      },
      'Tạo nhóm kỹ năng thành công',
      201
    );
  })
);

skillGroupsAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: skillGroupSchema.partial() }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.skillGroup.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy nhóm kỹ năng');
    const b = req.body as Partial<z.infer<typeof skillGroupSchema>>;
    const updated = await prisma.skillGroup.update({
      where: { id },
      data: {
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.description !== undefined ? { description: b.description } : {}),
        ...(b.sort_order !== undefined ? { sortOrder: b.sort_order } : {}),
        ...(b.is_visible !== undefined ? { isVisible: b.is_visible } : {}),
      },
    });
    return sendSuccess(res, updated, 'Cập nhật nhóm kỹ năng thành công');
  })
);

skillGroupsAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.skillGroup.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy nhóm kỹ năng');
    await prisma.skillGroup.delete({ where: { id } });
    return sendSuccess(res, { deleted: true, id }, 'Đã xóa nhóm kỹ năng');
  })
);

skillsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const skills = await prisma.skill.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return sendSuccess(
      res,
      skills.map((s) => ({
        id: s.id,
        group_id: s.groupId,
        name: s.name,
        description: s.description,
        proficiency_label: s.proficiencyLabel,
        icon_media_id: s.iconMediaId,
        sort_order: s.sortOrder,
        is_visible: s.isVisible,
        publication_status: s.publicationStatus,
      }))
    );
  })
);

skillsAdminRouter.post(
  '/',
  validateRequest({ body: skillSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const b = req.body as z.infer<typeof skillSchema>;
    if (b.group_id) {
      const ownedGroup = await prisma.skillGroup.findFirst({ where: { id: b.group_id, userId } });
      if (!ownedGroup) throw new ForbiddenError('Nhóm kỹ năng không thuộc quyền sở hữu của bạn');
    }
    const created = await prisma.skill.create({
      data: {
        userId,
        groupId: b.group_id ?? null,
        name: b.name,
        description: b.description ?? null,
        proficiencyLabel: b.proficiency_label ?? null,
        iconMediaId: b.icon_media_id ?? null,
        sortOrder: b.sort_order,
        isVisible: b.is_visible,
        publicationStatus: b.publication_status,
      },
    });
    return sendSuccess(
      res,
      {
        id: created.id,
        group_id: created.groupId,
        name: created.name,
        description: created.description,
        proficiency_label: created.proficiencyLabel,
        icon_media_id: created.iconMediaId,
        sort_order: created.sortOrder,
        is_visible: created.isVisible,
        publication_status: created.publicationStatus,
      },
      'Thêm kỹ năng thành công',
      201
    );
  })
);

skillsAdminRouter.patch(
  '/reorder',
  validateRequest({ body: reorderSchema }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const { items } = req.body as z.infer<typeof reorderSchema>;
    await prisma.$transaction(
      items.map((item) =>
        prisma.skill.updateMany({
          where: { id: item.id, userId },
          data: { sortOrder: item.sort_order },
        })
      )
    );
    return sendSuccess(res, { reordered: true }, 'Đã cập nhật thứ tự kỹ năng');
  })
);

skillsAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: skillSchema.partial() }),
  asyncHandler(async (req, res) => {
    const userId = req.user!.id;
    const id = String(req.params.id);
    const existing = await prisma.skill.findFirst({ where: { id, userId } });
    if (!existing) throw new NotFoundError('Không tìm thấy kỹ năng');
    const b = req.body as Partial<z.infer<typeof skillSchema>>;
    if (b.group_id) {
      const ownedGroup = await prisma.skillGroup.findFirst({ where: { id: b.group_id, userId } });
      if (!ownedGroup) throw new ForbiddenError('Nhóm kỹ năng không thuộc quyền sở hữu của bạn');
    }
    const updated = await prisma.skill.update({
      where: { id },
      data: {
        ...(b.group_id !== undefined ? { groupId: b.group_id } : {}),
        ...(b.name !== undefined ? { name: b.name } : {}),
        ...(b.description !== undefined ? { description: b.description } : {}),
        ...(b.proficiency_label !== undefined ? { proficiencyLabel: b.proficiency_label } : {}),
        ...(b.icon_media_id !== undefined ? { iconMediaId: b.icon_media_id } : {}),
        ...(b.sort_order !== undefined ? { sortOrder: b.sort_order } : {}),
        ...(b.is_visible !== undefined ? { isVisible: b.is_visible } : {}),
        ...(b.publication_status !== undefined ? { publicationStatus: b.publication_status } : {}),
      },
    });
    return sendSuccess(res, updated, 'Cập nhật kỹ năng thành công');
  })
);

skillsAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.skill.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy kỹ năng');
    await prisma.skill.delete({ where: { id } });
    return sendSuccess(res, { deleted: true, id }, 'Đã xóa kỹ năng');
  })
);
