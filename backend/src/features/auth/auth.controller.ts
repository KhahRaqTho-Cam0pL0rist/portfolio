import { type Request, type Response } from 'express';
import { env } from '../../config/env.js';
import { SESSION_COOKIE_NAME } from '../../middlewares/authenticate.middleware.js';
import { sendSuccess } from '../../shared/utils/response.js';
import { authService } from './auth.service.js';
import { type LoginBody } from './auth.validation.js';

export const authController = {
  async login(req: Request, res: Response) {
    const { access_code } = req.body as LoginBody;
    const result = await authService.loginWithAccessCode(access_code);

    res.cookie(SESSION_COOKIE_NAME, result.rawToken, {
      httpOnly: true,
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: env.NODE_ENV === 'production',
      expires: result.expiresAt,
      path: '/',
    });

    return sendSuccess(res, { user: result.user }, 'Đăng nhập thành công');
  },

  async logout(req: Request, res: Response) {
    if (req.sessionId) {
      await authService.logout(req.sessionId);
    }
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/',
    });
    return sendSuccess(res, { logged_out: true }, 'Đã đăng xuất');
  },

  async me(req: Request, res: Response) {
    const owner = await authService.getCurrentOwner(req.user!.id);
    return sendSuccess(res, owner, 'Thông tin phiên hiện tại');
  },
};
