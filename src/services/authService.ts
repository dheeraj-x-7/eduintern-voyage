import type { AuthResponse, Session, User } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/lib/supabase'

export async function signUp(name: string, email: string, password: string): Promise<AuthResponse['data']> {
  const { data, error } = await getSupabaseClient().auth.signUp({
    email,
    password,
    options: {
      data: { name },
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

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message === 'Supabase authentication is not configured.') {
    return 'Authentication is not configured yet. Add the Supabase environment variables to continue.'
  }

  if (error && typeof error === 'object' && 'message' in error) {
    const message = String(error.message).toLowerCase()

    if (message.includes('invalid login credentials')) return 'The email or password is incorrect.'
    if (message.includes('user already registered')) return 'An account with this email already exists.'
    if (message.includes('password')) return 'Please choose a stronger password and try again.'
    if (message.includes('email')) return 'Please check that your email address is valid.'
    if (message.includes('network') || message.includes('fetch')) return 'We could not reach the authentication service. Please try again.'
  }

  return 'Something went wrong while contacting the authentication service. Please try again.'
}