import { type Request, type Response } from 'express';
import { sendSuccess } from '../../shared/utils/response.js';
import { profileService } from './profile.service.js';
import { type UpdateProfileBody } from './profile.validation.js';

export const profileController = {
  async getProfile(req: Request, res: Response) {
    const profile = await profileService.getAdminProfile(req.user!.id);
    return sendSuccess(res, profile, 'Lấy thông tin hồ sơ thành công');
  },

  async updateProfile(req: Request, res: Response) {
    const updated = await profileService.updateAdminProfile(
      req.user!.id,
      req.body as UpdateProfileBody
    );
    return sendSuccess(res, updated, 'Cập nhật hồ sơ thành công');
  },
};
