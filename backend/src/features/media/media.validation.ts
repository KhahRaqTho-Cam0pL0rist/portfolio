import { z } from 'zod';

export const createExternalVideoSchema = z.object({
  url: z.string().trim().min(1, 'URL video không được để trống').max(2000),
  thumbnail_url: z.string().trim().url().nullable().optional(),
  alt_text: z.string().trim().max(300).nullable().optional(),
});

export const updateMediaAssetSchema = z.object({
  alt_text: z.string().trim().max(300).nullable().optional(),
  thumbnail_url: z.string().trim().url().nullable().optional(),
});

export const uuidParamSchema = z.object({
  id: z.string().uuid('ID không hợp lệ'),
});
