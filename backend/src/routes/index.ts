import { Router } from 'express';
import { authenticateMiddleware } from '../middlewares/authenticate.middleware.js';
import { authRouter } from '../features/auth/auth.routes.js';
import { profileAdminRouter } from '../features/profile/profile.routes.js';
import { socialLinksAdminRouter } from '../features/social-links/social-links.routes.js';
import { skillGroupsAdminRouter, skillsAdminRouter } from '../features/skills/skills.routes.js';
import { projectsAdminRouter } from '../features/projects/projects.routes.js';
import { projectTagsAdminRouter } from '../features/project-tags/project-tags.routes.js';
import { mediaAdminRouter } from '../features/media/media.routes.js';
import {
  educationsAdminRouter,
  experiencesAdminRouter,
  workflowStepsAdminRouter,
} from '../features/content/content.routes.js';
import { sectionsAdminRouter, settingsAdminRouter } from '../features/settings/settings.routes.js';
import {
  adminPortfolioRouter,
  publicPortfolioRouter,
} from '../features/portfolio/portfolio.routes.js';

export const apiV1Router = Router();

apiV1Router.get('/health', (_req, res) => {
  res.json({ success: true, message: 'OK', data: { status: 'healthy' } });
});

// Authentication
apiV1Router.use('/auth', authRouter);

// Public Portfolio (Read-Only, Published & Public Data Only)
apiV1Router.use('/public', publicPortfolioRouter);

// Owner Admin API (All routes protected by server-side session authentication)
const adminRouter = Router();
adminRouter.use(authenticateMiddleware);

adminRouter.use('/', adminPortfolioRouter); // /dashboard, /preview
adminRouter.use('/profile', profileAdminRouter);
adminRouter.use('/social-links', socialLinksAdminRouter);
adminRouter.use('/skill-groups', skillGroupsAdminRouter);
adminRouter.use('/skills', skillsAdminRouter);
adminRouter.use('/projects', projectsAdminRouter);
adminRouter.use('/project-tags', projectTagsAdminRouter);
adminRouter.use('/media', mediaAdminRouter);
adminRouter.use('/experiences', experiencesAdminRouter);
adminRouter.use('/educations', educationsAdminRouter);
adminRouter.use('/workflow-steps', workflowStepsAdminRouter);
adminRouter.use('/sections', sectionsAdminRouter);
adminRouter.use('/settings', settingsAdminRouter);

apiV1Router.use('/admin', adminRouter);
