import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/database.js';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { SUPPORTED_PUBLICATION_STATUSES } from '../../shared/constants/portfolio.constants.js';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { asyncHandler, sendSuccess } from '../../shared/utils/response.js';
import { uuidParamSchema } from '../media/media.validation.js';

const experienceSchema = z.object({
  position: z.string().trim().min(1, 'Vị trí là bắt buộc').max(200),
  organization: z.string().trim().max(200).nullable().optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  achievements: z.string().trim().max(3000).nullable().optional(),
  start_date: z.string().date().nullable().optional(),
  end_date: z.string().date().nullable().optional(),
  is_current: z.boolean().optional().default(false),
  sort_order: z.number().int().min(0).optional().default(0),
  publication_status: z.enum(SUPPORTED_PUBLICATION_STATUSES).optional().default('draft'),
});

const educationSchema = z.object({
  institution: z.string().trim().min(1, 'Tên trường là bắt buộc').max(200),
  major: z.string().trim().max(200).nullable().optional(),
  description: z.string().trim().max(5000).nullable().optional(),
  start_date: z.string().date().nullable().optional(),
  end_date: z.string().date().nullable().optional(),
  achievement: z.string().trim().max(3000).nullable().optional(),
  sort_order: z.number().int().min(0).optional().default(0),
  publication_status: z.enum(SUPPORTED_PUBLICATION_STATUSES).optional().default('draft'),
});

const workflowSchema = z.object({
  title: z.string().trim().min(1, 'Tiêu đề bước là bắt buộc').max(150),
  description: z.string().trim().max(2000).nullable().optional(),
  sort_order: z.number().int().min(0).optional().default(0),
  is_visible: z.boolean().optional().default(true),
});

export const experiencesAdminRouter = Router();
export const educationsAdminRouter = Router();
export const workflowStepsAdminRouter = Router();

// Experiences
experiencesAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const items = await prisma.experience.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ sortOrder: 'asc' }, { startDate: 'desc' }],
    });
    return sendSuccess(
      res,
      items.map((e) => ({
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
      }))
    );
  })
);

experiencesAdminRouter.post(
  '/',
  validateRequest({ body: experienceSchema }),
  asyncHandler(async (req, res) => {
    const b = req.body as z.infer<typeof experienceSchema>;
    const created = await prisma.experience.create({
      data: {
        userId: req.user!.id,
        position: b.position,
        organization: b.organization ?? null,
        description: b.description ?? null,
        achievements: b.achievements ?? null,
        startDate: b.start_date ? new Date(b.start_date) : null,
        endDate: b.end_date ? new Date(b.end_date) : null,
        isCurrent: b.is_current,
        sortOrder: b.sort_order,
        publicationStatus: b.publication_status,
      },
    });
    return sendSuccess(res, created, 'Thêm kinh nghiệm thành công', 201);
  })
);

experiencesAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: experienceSchema.partial() }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.experience.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy mục kinh nghiệm');
    const b = req.body as Partial<z.infer<typeof experienceSchema>>;
    const updated = await prisma.experience.update({
      where: { id },
      data: {
        ...(b.position !== undefined ? { position: b.position } : {}),
        ...(b.organization !== undefined ? { organization: b.organization } : {}),
        ...(b.description !== undefined ? { description: b.description } : {}),
        ...(b.achievements !== undefined ? { achievements: b.achievements } : {}),
        ...(b.start_date !== undefined ? { startDate: b.start_date ? new Date(b.start_date) : null } : {}),
        ...(b.end_date !== undefined ? { endDate: b.end_date ? new Date(b.end_date) : null } : {}),
        ...(b.is_current !== undefined ? { isCurrent: b.is_current } : {}),
        ...(b.sort_order !== undefined ? { sortOrder: b.sort_order } : {}),
        ...(b.publication_status !== undefined ? { publicationStatus: b.publication_status } : {}),
      },
    });
    return sendSuccess(res, updated, 'Cập nhật kinh nghiệm thành công');
  })
);

experiencesAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.experience.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy mục kinh nghiệm');
    await prisma.experience.delete({ where: { id } });
    return sendSuccess(res, { deleted: true, id }, 'Đã xóa kinh nghiệm');
  })
);

// Educations
educationsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const items = await prisma.education.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ sortOrder: 'asc' }, { startDate: 'desc' }],
    });
    return sendSuccess(
      res,
      items.map((e) => ({
        id: e.id,
        institution: e.institution,
        major: e.major,
        description: e.description,
        start_date: e.startDate ? e.startDate.toISOString().slice(0, 10) : null,
        end_date: e.endDate ? e.endDate.toISOString().slice(0, 10) : null,
        achievement: e.achievement,
        sort_order: e.sortOrder,
        publication_status: e.publicationStatus,
      }))
    );
  })
);

educationsAdminRouter.post(
  '/',
  validateRequest({ body: educationSchema }),
  asyncHandler(async (req, res) => {
    const b = req.body as z.infer<typeof educationSchema>;
    const created = await prisma.education.create({
      data: {
        userId: req.user!.id,
        institution: b.institution,
        major: b.major ?? null,
        description: b.description ?? null,
        startDate: b.start_date ? new Date(b.start_date) : null,
        endDate: b.end_date ? new Date(b.end_date) : null,
        achievement: b.achievement ?? null,
        sortOrder: b.sort_order,
        publicationStatus: b.publication_status,
      },
    });
    return sendSuccess(res, created, 'Thêm học vấn thành công', 201);
  })
);

educationsAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: educationSchema.partial() }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.education.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy mục học vấn');
    const b = req.body as Partial<z.infer<typeof educationSchema>>;
    const updated = await prisma.education.update({
      where: { id },
      data: {
        ...(b.institution !== undefined ? { institution: b.institution } : {}),
        ...(b.major !== undefined ? { major: b.major } : {}),
        ...(b.description !== undefined ? { description: b.description } : {}),
        ...(b.start_date !== undefined ? { startDate: b.start_date ? new Date(b.start_date) : null } : {}),
        ...(b.end_date !== undefined ? { endDate: b.end_date ? new Date(b.end_date) : null } : {}),
        ...(b.achievement !== undefined ? { achievement: b.achievement } : {}),
        ...(b.sort_order !== undefined ? { sortOrder: b.sort_order } : {}),
        ...(b.publication_status !== undefined ? { publicationStatus: b.publication_status } : {}),
      },
    });
    return sendSuccess(res, updated, 'Cập nhật học vấn thành công');
  })
);

educationsAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.education.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy mục học vấn');
    await prisma.education.delete({ where: { id } });
    return sendSuccess(res, { deleted: true, id }, 'Đã xóa học vấn');
  })
);

// Workflow Steps
workflowStepsAdminRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const items = await prisma.workflowStep.findMany({
      where: { userId: req.user!.id },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });
    return sendSuccess(
      res,
      items.map((w) => ({
        id: w.id,
        title: w.title,
        description: w.description,
        sort_order: w.sortOrder,
        is_visible: w.isVisible,
      }))
    );
  })
);

workflowStepsAdminRouter.post(
  '/',
  validateRequest({ body: workflowSchema }),
  asyncHandler(async (req, res) => {
    const b = req.body as z.infer<typeof workflowSchema>;
    const created = await prisma.workflowStep.create({
      data: {
        userId: req.user!.id,
        title: b.title,
        description: b.description ?? null,
        sortOrder: b.sort_order,
        isVisible: b.is_visible,
      },
    });
    return sendSuccess(res, created, 'Thêm bước quy trình thành công', 201);
  })
);

workflowStepsAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: workflowSchema.partial() }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.workflowStep.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy bước quy trình');
    const b = req.body as Partial<z.infer<typeof workflowSchema>>;
    const updated = await prisma.workflowStep.update({
      where: { id },
      data: {
        ...(b.title !== undefined ? { title: b.title } : {}),
        ...(b.description !== undefined ? { description: b.description } : {}),
        ...(b.sort_order !== undefined ? { sortOrder: b.sort_order } : {}),
        ...(b.is_visible !== undefined ? { isVisible: b.is_visible } : {}),
      },
    });
    return sendSuccess(res, updated, 'Cập nhật bước quy trình thành công');
  })
);

workflowStepsAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(async (req, res) => {
    const id = String(req.params.id);
    const existing = await prisma.workflowStep.findFirst({ where: { id, userId: req.user!.id } });
    if (!existing) throw new NotFoundError('Không tìm thấy bước quy trình');
    await prisma.workflowStep.delete({ where: { id } });
    return sendSuccess(res, { deleted: true, id }, 'Đã xóa bước quy trình');
  })
);
