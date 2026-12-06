import { z } from 'zod';

/**
 * رسائل الأخطاء هنا "أكواد" وليست نصوصًا: الواجهة تترجمها من messages (auth.errors).
 */
export const registerSchema = z
  .object({
    fullName: z.string().trim().min(3, 'nameShort').max(80, 'nameLong'),
    email: z.string().trim().toLowerCase().pipe(z.email('email')),
    password: z
      .string()
      .min(8, 'passwordShort')
      .max(128, 'passwordLong')
      .refine((value) => /\p{L}/u.test(value) && /\d/.test(value), 'passwordWeak'),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    path: ['confirmPassword'],
    message: 'passwordMismatch',
  });

export type RegisterInput = z.infer<typeof registerSchema>;
