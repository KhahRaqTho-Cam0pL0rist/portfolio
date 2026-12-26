import { z } from 'zod';

export const loginBodySchema = z.object({
  access_code: z.string().trim().min(6, 'Mã truy cập không hợp lệ').max(128),
});

export type LoginBody = z.infer<typeof loginBodySchema>;
