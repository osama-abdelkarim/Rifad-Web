import { z } from 'zod';

export const publicEnvSchema = z.object({
  siteUrl: z.url(),
  supabaseUrl: z.url(),
  supabaseAnonKey: z.string().min(20),
});

export const serviceRoleEnvSchema = z.object({
  supabaseUrl: z.url(),
  serviceRoleKey: z.string().min(20),
});

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServiceRoleEnv = z.infer<typeof serviceRoleEnvSchema>;
