import { createClient } from '@supabase/supabase-js'

// Client of the admin area. It has its own session, apart from the one the
// reset-password page may leave behind, kept in sessionStorage: closing the
// tab signs the admin out.
export const supabaseAdmin = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  {
    auth: {
      storage: sessionStorage,
      storageKey: 'animio-admin-auth',
      detectSessionInUrl: false,
    },
  },
)
