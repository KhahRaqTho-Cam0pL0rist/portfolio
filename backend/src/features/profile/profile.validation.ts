import { z } from 'zod';

const nullableTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

export const updateProfileBodySchema = z.object({
  display_name: z.string().trim().min(1, 'Tên hiển thị không được trống').max(150).optional(),
  full_name: nullableTrimmed(150),
  headline: nullableTrimmed(255),
  /** Canonical free-text attribute stored on users.career_direction (not a closed enum) */
  career_direction: nullableTrimmed(255),
  /** Opt-in public display flag stored on user_profiles.show_career_direction */
  show_career_direction: z.boolean().optional(),
  short_bio: nullableTrimmed(500),
  about_content: nullableTrimmed(10000),
  university: nullableTrimmed(255),
  major: nullableTrimmed(255),
  academic_year: nullableTrimmed(50),
  location: nullableTrimmed(255),
  availability_label: nullableTrimmed(100),
  avatar_media_id: z.string().uuid().nullable().optional(),
  hero_media_id: z.string().uuid().nullable().optional(),
  is_public: z.boolean().optional(),
});

export type UpdateProfileBody = z.infer<typeof updateProfileBodySchema>;
