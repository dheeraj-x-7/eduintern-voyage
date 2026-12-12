import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type AuthCallbackType = 'recovery' | 'signup' | 'email_change' | 'invite' | null

export interface InitialAuthCallback {
  /** The `type` parameter of the auth link that opened this page, if any. */
  type: AuthCallbackType
  /** An error code from the link (for example `otp_expired`), if any. */
  errorCode: string | null
}

/**
 * Reads the auth-link parameters once, before the Supabase client consumes and
 * clears them.
 *
 * Supabase removes the recovery/confirmation hash from the address bar while it
 * initialises, so a later read cannot tell a recovery link from a normal
 * session. Only the `type` and error code are read here; tokens are never
 * parsed, stored or logged.
 */
function readInitialAuthCallback(): InitialAuthCallback {
  if (typeof window === 'undefined') {
    return { type: null, errorCode: null }
  }

  const fromHash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
  const fromSearch = new URLSearchParams(window.location.search)
  const pick = (key: string) => fromHash.get(key) ?? fromSearch.get(key)

  const type = pick('type')

  return {
    type:
      type === 'recovery' || type === 'signup' || type === 'email_change' || type === 'invite'
        ? type
        : null,
    errorCode: pick('error_code'),
  }
}

export const initialAuthCallback = readInitialAuthCallback()

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const supabase: SupabaseClient | null = supabaseUrl && supabasePublishableKey
  ? createClient(supabaseUrl, supabasePublishableKey)
  : null

export function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    throw new Error('Supabase authentication is not configured.')
  }

  return supabase
}
