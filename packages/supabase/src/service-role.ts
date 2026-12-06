import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { serviceRoleEnvSchema } from '@rifad/validators';
import type { Database } from './database.types';

export function createServiceRoleSupabase() {
  const { supabaseUrl, serviceRoleKey } = serviceRoleEnvSchema.parse({
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL,
    serviceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY,
  });

  return createClient<Database>(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
