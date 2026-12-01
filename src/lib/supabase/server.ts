import 'server-only';

import { auth } from '@clerk/nextjs/server';
import { createClient } from '@supabase/supabase-js';

function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !key) {
    throw new Error('Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.');
  }

  return { url, key };
}

/** Creates a request-scoped Supabase client authenticated with the current Clerk session. */
export async function createClerkSupabaseClient() {
  const { url, key } = getSupabaseConfig();
  const { userId, getToken } = await auth();

  if (!userId) {
    throw new Error('UNAUTHENTICATED');
  }

  return createClient(url, key, {
    // Use Clerk's native session JWT. The legacy `supabase` JWT template is
    // deprecated and can fail Supabase's third-party JWT key verification.
    accessToken: async () => (await getToken()) ?? null,
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });
}

/** Returns the current Clerk user ID after requiring a signed-in session. */
export async function requireClerkUser() {
  const { userId } = await auth();
  if (!userId) throw new Error('UNAUTHENTICATED');
  return userId;
}
