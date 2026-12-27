import { Router } from 'express';
import { z } from 'zod';
import { asyncHandler, sendSuccess } from '../../shared/utils/response.js';
import { portfolioService } from './portfolio.service.js';

export const publicPortfolioRouter = Router();
export const adminPortfolioRouter = Router();

const publicProjectsQuerySchema = z.object({
  tag: z.string().trim().min(1).max(120).optional(),
  year: z.coerce.number().int().min(1990).max(2100).optional(),
  q: z.string().trim().min(1).max(150).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(6),
});

publicPortfolioRouter.get(
  '/portfolio',
  asyncHandler(async (_req, res) => {
    const data = await portfolioService.getPublicPortfolio();
    return sendSuccess(res, data, 'Lấy dữ liệu Portfolio công khai thành công');
  })
);

publicPortfolioRouter.get(
  '/projects',
  asyncHandler(async (req, res) => {
    const parsed = publicProjectsQuerySchema.parse({
      tag: typeof req.query.tag === 'string' && req.query.tag.trim() ? req.query.tag : undefined,
      year: typeof req.query.year === 'string' && req.query.year.trim() ? req.query.year : undefined,
      q: typeof req.query.q === 'string' && req.query.q.trim() ? req.query.q : undefined,
      page: typeof req.query.page === 'string' && req.query.page.trim() ? req.query.page : undefined,
      limit:
        typeof req.query.limit === 'string' && req.query.limit.trim() ? req.query.limit : undefined,
    });
    const data = await portfolioService.getPublicProjects({
      tagSlug: parsed.tag,
      year: parsed.year,
      q: parsed.q,
      page: parsed.page,
      limit: parsed.limit,
    });
    return sendSuccess(res, data, 'Lấy danh sách dự án công khai thành công');
  })
);

publicPortfolioRouter.get(
  '/projects/:slug',
  asyncHandler(async (req, res) => {
    const data = await portfolioService.getPublicProjectBySlug(String(req.params.slug));
    return sendSuccess(res, data, 'Lấy chi tiết dự án thành công');
  })
);

adminPortfolioRouter.get(
  '/preview',
  asyncHandler(async (req, res) => {
    const data = await portfolioService.getAdminPreview(req.user!.id);
    return sendSuccess(res, data, 'Lấy dữ liệu xem trước thành công');
  })
);

adminPortfolioRouter.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const data = await portfolioService.getDashboardMetrics(req.user!.id);
    return sendSuccess(res, data, 'Lấy số liệu tổng quan thành công');
  })
);
