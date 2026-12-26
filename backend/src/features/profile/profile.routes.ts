import { Router } from 'express';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { asyncHandler } from '../../shared/utils/response.js';
import { profileController } from './profile.controller.js';
import { updateProfileBodySchema } from './profile.validation.js';

export const profileAdminRouter = Router();

profileAdminRouter.get('/', asyncHandler(profileController.getProfile));
profileAdminRouter.patch(
  '/',
  validateRequest({ body: updateProfileBodySchema }),
  asyncHandler(profileController.updateProfile)
);
