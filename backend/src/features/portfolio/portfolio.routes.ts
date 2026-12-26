import { Router } from 'express';
import { asyncHandler, sendSuccess } from '../../shared/utils/response.js';
import { portfolioService } from './portfolio.service.js';

export const publicPortfolioRouter = Router();
export const adminPortfolioRouter = Router();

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
    const tag = typeof req.query.tag === 'string' ? req.query.tag : undefined;
    const data = await portfolioService.getPublicProjects(tag);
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
