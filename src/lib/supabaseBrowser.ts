import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/types/supabase';

export const supabaseBrowser = () =>
  createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://localhost:54321',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'missing-key'
  );
