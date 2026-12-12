import type { AuthResponse, Session, User } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/lib/supabase'

export async function signUp(
  name: string,
  email: string,
  password: string,
  emailRedirectTo?: string,
): Promise<AuthResponse['data']> {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      data: { name },
      ...(emailRedirectTo ? { emailRedirectTo } : {}),
    },
  })

  if (error) throw error
  return data
}

export async function signIn(email: string, password: string): Promise<AuthResponse['data']> {
  const { data, error } = await getSupabaseClient().auth.signInWithPassword({ email, password })

  if (error) throw error
  return data
}

export async function signOut(): Promise<void> {
  const { error } = await getSupabaseClient().auth.signOut()

  if (error) throw error
}

export async function getCurrentSession(): Promise<Session | null> {
  const { data, error } = await getSupabaseClient().auth.getSession()

  if (error) throw error
  return data.session
}

export async function getCurrentUser(): Promise<User | null> {
  const { data, error } = await getSupabaseClient().auth.getUser()

  if (error) throw error
  return data.user
}

/**
 * Sends a password-recovery email. The link returns to `redirectTo` with a
 * recovery session that only Supabase can verify.
 *
 * The function never reports whether the address belongs to an account; the
 * page shows the same neutral message in every case.
 */
export async function requestPasswordReset(email: string, redirectTo: string): Promise<void> {
  const { error } = await getSupabaseClient().auth.resetPasswordForEmail(email, { redirectTo })

  if (error) throw error
}

/** Sets a new password for the user of the current (recovery) session. */
export async function updatePassword(password: string): Promise<void> {
  const { error } = await getSupabaseClient().auth.updateUser({ password })

  if (error) throw error
}

/** Sends the signup confirmation email again. */
export async function resendConfirmationEmail(
  email: string,
  emailRedirectTo: string,
): Promise<void> {
  const { error } = await getSupabaseClient().auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo },
  })

  if (error) throw error
}

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message === 'Supabase authentication is not configured.') {
    return 'Authentication is not configured yet. Add the Supabase environment variables to continue.'
  }

  if (error && typeof error === 'object' && 'message' in error) {
    const message = String(error.message).toLowerCase()

    if (message.includes('invalid login credentials')) return 'The email or password is incorrect.'
    if (message.includes('user already registered')) return 'An account with this email already exists.'
    if (message.includes('email not confirmed')) {
      return 'Please confirm your email address before signing in. You can resend the confirmation email below.'
    }
    if (message.includes('rate limit') || message.includes('too many')) {
      return 'Too many attempts. Please wait a moment and try again.'
    }
    if (
      message.includes('expired') ||
      message.includes('invalid token') ||
      message.includes('otp') ||
      message.includes('session missing')
    ) {
      return 'This link has expired or is not valid. Please request a new one.'
    }
    if (message.includes('password')) return 'Please choose a stronger password and try again.'
    if (message.includes('email')) return 'Please check that your email address is valid.'
    if (message.includes('network') || message.includes('fetch')) {
      return 'We could not reach the authentication service. Please try again.'
    }
  }

  return 'Something went wrong while contacting the authentication service. Please try again.'
}
