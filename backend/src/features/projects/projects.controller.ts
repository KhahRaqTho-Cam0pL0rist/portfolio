import { type Request, type Response } from 'express';
import { sendSuccess } from '../../shared/utils/response.js';
import { projectsService } from './projects.service.js';

export const projectsController = {
  async list(req: Request, res: Response) {
    const items = await projectsService.listAdmin(req.user!.id, {
      status: typeof req.query.status === 'string' ? req.query.status : undefined,
      featured: typeof req.query.featured === 'string' ? req.query.featured : undefined,
      tagId: typeof req.query.tag === 'string' ? req.query.tag : undefined,
      q: typeof req.query.q === 'string' ? req.query.q : undefined,
    });
    return sendSuccess(res, items, 'Lấy danh sách dự án thành công');
  },

  async getById(req: Request, res: Response) {
    const item = await projectsService.getAdminById(req.user!.id, String(req.params.id));
    return sendSuccess(res, item, 'Lấy chi tiết dự án thành công');
  },

  async create(req: Request, res: Response) {
    const created = await projectsService.create(req.user!.id, req.body);
    return sendSuccess(res, created, 'Tạo dự án thành công', 201);
  },

  async update(req: Request, res: Response) {
    const updated = await projectsService.update(req.user!.id, String(req.params.id), req.body);
    return sendSuccess(res, updated, 'Cập nhật dự án thành công');
  },

  async remove(req: Request, res: Response) {
    const result = await projectsService.remove(req.user!.id, String(req.params.id));
    return sendSuccess(res, result, 'Đã xóa dự án');
  },
};
