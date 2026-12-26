import { Router } from 'express';
import { validateRequest } from '../../middlewares/validate-request.middleware.js';
import { asyncHandler } from '../../shared/utils/response.js';
import { uuidParamSchema } from '../media/media.validation.js';
import { projectsController } from './projects.controller.js';
import { createProjectSchema, updateProjectSchema } from './projects.validation.js';

export const projectsAdminRouter = Router();

projectsAdminRouter.get('/', asyncHandler(projectsController.list));
projectsAdminRouter.post(
  '/',
  validateRequest({ body: createProjectSchema }),
  asyncHandler(projectsController.create)
);
projectsAdminRouter.get(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(projectsController.getById)
);
projectsAdminRouter.patch(
  '/:id',
  validateRequest({ params: uuidParamSchema, body: updateProjectSchema }),
  asyncHandler(projectsController.update)
);
projectsAdminRouter.delete(
  '/:id',
  validateRequest({ params: uuidParamSchema }),
  asyncHandler(projectsController.remove)
);
