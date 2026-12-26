import { z } from 'zod';
import {
  SUPPORTED_PARTICIPATION_TYPES,
  SUPPORTED_PUBLICATION_STATUSES,
} from '../../shared/constants/portfolio.constants.js';

const projectMediaItemSchema = z.object({
  media_asset_id: z.string().uuid(),
  display_role: z.enum(['gallery', 'trailer', 'supporting', 'thumbnail']).default('gallery'),
  caption: z.string().trim().max(500).nullable().optional(),
  sort_order: z.number().int().min(0).default(0),
});

export const createProjectSchema = z
  .object({
    title: z.string().trim().min(1, 'Tên dự án là bắt buộc').max(200),
    slug: z.string().trim().max(220).optional(),
    short_description: z.string().trim().max(500).nullable().optional(),
    description: z.string().trim().max(20000).nullable().optional(),
    participation_type: z.enum(SUPPORTED_PARTICIPATION_TYPES).nullable().optional(),
    role: z.string().trim().max(150).nullable().optional(),
    tools: z.array(z.string().trim().min(1).max(80)).max(20).optional().default([]),
    cover_media_id: z.string().uuid().nullable().optional(),
    start_date: z.string().date().nullable().optional(),
    end_date: z.string().date().nullable().optional(),
    external_url: z.string().trim().url().nullable().optional().or(z.literal('').transform(() => null)),
    is_featured: z.boolean().optional().default(false),
    sort_order: z.number().int().min(0).optional().default(0),
    publication_status: z.enum(SUPPORTED_PUBLICATION_STATUSES).optional().default('draft'),
    tag_ids: z.array(z.string().uuid()).optional().default([]),
    media_items: z.array(projectMediaItemSchema).optional().default([]),
  })
  .refine(
    (d) => !d.start_date || !d.end_date || d.end_date >= d.start_date,
    { message: 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu', path: ['end_date'] }
  );

export const updateProjectSchema = z
  .object({
    title: z.string().trim().min(1).max(200).optional(),
    slug: z.string().trim().min(1).max(220).optional(),
    short_description: z.string().trim().max(500).nullable().optional(),
    description: z.string().trim().max(20000).nullable().optional(),
    participation_type: z.enum(SUPPORTED_PARTICIPATION_TYPES).nullable().optional(),
    role: z.string().trim().max(150).nullable().optional(),
    tools: z.array(z.string().trim().min(1).max(80)).max(20).optional(),
    cover_media_id: z.string().uuid().nullable().optional(),
    start_date: z.string().date().nullable().optional(),
    end_date: z.string().date().nullable().optional(),
    external_url: z.string().trim().url().nullable().optional().or(z.literal('').transform(() => null)),
    is_featured: z.boolean().optional(),
    sort_order: z.number().int().min(0).optional(),
    publication_status: z.enum(SUPPORTED_PUBLICATION_STATUSES).optional(),
    tag_ids: z.array(z.string().uuid()).optional(),
    media_items: z.array(projectMediaItemSchema).optional(),
  })
  .refine(
    (d) => !d.start_date || !d.end_date || d.end_date >= d.start_date,
    { message: 'Ngày kết thúc phải lớn hơn hoặc bằng ngày bắt đầu', path: ['end_date'] }
  );

export type CreateProjectBody = z.infer<typeof createProjectSchema>;
export type UpdateProjectBody = z.infer<typeof updateProjectSchema>;
