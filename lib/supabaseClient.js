import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() ?? ''

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    'Missing Supabase environment variables: NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY must be set in .env.local'
  )
}

/** @type {{ __bottleSupabase?: import('@supabase/supabase-js').SupabaseClient<any, 'public', any> }} */
const globalForSupabase = globalThis

/** @type {import('@supabase/supabase-js').SupabaseClient<any, 'public', any>} */
export const supabase =
  globalForSupabase.__bottleSupabase ??
  /** @type {import('@supabase/supabase-js').SupabaseClient<any, 'public', any>} */ (
    createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        flowType: 'pkce',
        detectSessionInUrl: true,
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  )

if (typeof window !== 'undefined') {
  globalForSupabase.__bottleSupabase = supabase
}

/**
 * Extracts a human-readable error message from a Supabase Edge Function invocation error.
 * Note: Home compose checks `.includes('sea')` for success, so error strings avoid `'sea'`.
 * @param {unknown} error
 * @param {string} fallback
 * @returns {Promise<string>}
 */
export async function getSupabaseErrorMessage(error, fallback) {
  if (!error) return fallback

  const err = /** @type {{ name?: string; message?: string; context?: unknown }} */ (error)
  if (err?.name === 'FunctionsFetchError' || err?.context instanceof Error) {
    return 'Could not connect to the Supabase backend. Check that your Supabase project is active (not paused) and your network can access it.'
  }

  try {
    const res = /** @type {Response | undefined} */ (err?.context)
    if (res && typeof res.clone === 'function') {
      const text = await res.clone().text()
      if (text) {
        try {
          const body = JSON.parse(text)
          const msg = body?.error || body?.message || body?.msg
          if (typeof msg === 'string' && msg.trim()) {
            if (res.status === 401 || /jwt|unauthorized|authorization/i.test(msg)) {
              return 'Please log in at /login first.'
            }
            return msg
          }
        } catch {
          if (res.status === 401) return 'Please log in at /login first.'
          return text
        }
      }
      if (res.status === 401) return 'Please log in at /login first.'
    } else if (err?.context && typeof /** @type {Response} */ (err.context).json === 'function') {
      const body = await /** @type {Response} */ (err.context).json()
      const msg = body?.error || body?.message || body?.msg
      if (typeof msg === 'string' && msg.trim()) return msg
    }
  } catch {
    // fall through to message / fallback
  }

  if (
    typeof err?.message === 'string' &&
    err.message.trim() &&
    err.message !== 'Edge Function returned a non-2xx status code'
  ) {
    return err.message
  }

  return fallback
}
