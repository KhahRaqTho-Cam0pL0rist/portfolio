import { Router } from 'express';
import multer from 'multer';
import { env } from '../../config/env.js';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { asyncHandler } from '../../shared/utils/response.js';
import { mediaController } from './media.controller.js';
import {
  createExternalVideoSchema,
  updateMediaAssetSchema,
  uuidParamSchema,
} from './media.validation.js';

const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.MAX_IMAGE_SIZE_MB * 1024 * 1024,
    files: 1,
  },
});

export const mediaAdminRouter = Router();

mediaAdminRouter.get('/', asyncHandler(mediaController.list));
mediaAdminRouter.post(
  '/upload',
  uploadMiddleware.single('file'),
  asyncHandler(mediaController.upload)
);
mediaAdminRouter.post(
  '/external',
  validateRequest({ body: createExternalVideoSchema }),
  asyncHandler(mediaController.registerExternal)
);
mediaAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: updateMediaAssetSchema }),
  asyncHandler(mediaController.update)
);
mediaAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(mediaController.remove)
);
