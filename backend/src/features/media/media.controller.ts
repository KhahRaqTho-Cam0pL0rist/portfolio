import { type Request, type Response } from 'express';
import { BadRequestError } from '../../shared/errors/app-error.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { mediaService } from './media.service.js';

export const mediaController = {
  async list(req: Request, res: Response) {
    const items = await mediaService.listMedia(req.user!.id, {
      mediaType: typeof req.query.media_type === 'string' ? req.query.media_type : undefined,
      sourceType: typeof req.query.source_type === 'string' ? req.query.source_type : undefined,
    });
    return sendSuccess(res, items, 'Lấy danh sách media thành công');
  },

  async upload(req: Request, res: Response) {
    if (!req.file) {
      throw new BadRequestError('Vui lòng chọn file hình ảnh để tải lên.', 'FILE_REQUIRED');
    }
    const altText = typeof req.body?.alt_text === 'string' ? req.body.alt_text : null;
    const created = await mediaService.uploadImage(req.user!.id, req.file, altText);
    return sendSuccess(res, created, 'Tải hình ảnh lên thành công', 201);
  },

  async registerExternal(req: Request, res: Response) {
    const created = await mediaService.registerExternalVideo(req.user!.id, req.body);
    return sendSuccess(res, created, 'Đã xác thực và lưu liên kết video ngoài', 201);
  },

  async update(req: Request, res: Response) {
    const updated = await mediaService.updateMedia(req.user!.id, String(req.params.id), req.body);
    return sendSuccess(res, updated, 'Cập nhật thông tin media thành công');
  },

  async remove(req: Request, res: Response) {
    const result = await mediaService.deleteMedia(req.user!.id, String(req.params.id));
    return sendSuccess(res, result, 'Đã xóa tài nguyên media');
  },
};
