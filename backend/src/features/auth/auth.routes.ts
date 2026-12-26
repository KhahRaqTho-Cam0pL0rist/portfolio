import { Router } from 'express';
import { authenticateMiddleware } from '../../middlewares/authenticate.middleware.js';
import { loginRateLimiter } from '../../middlewares/rate-limit.middleware.js';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { asyncHandler } from '../../shared/utils/response.js';
import { authController } from './auth.controller.js';
import { loginBodySchema } from './auth.validation.js';

export const authRouter = Router();

authRouter.post(
  '/login',
  loginRateLimiter,
  validateRequest({ body: loginBodySchema }),
  asyncHandler(authController.login)
);

authRouter.post('/logout', authenticateMiddleware, asyncHandler(authController.logout));
authRouter.get('/me', authenticateMiddleware, asyncHandler(authController.me));
