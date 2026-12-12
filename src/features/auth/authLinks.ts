/** Absolute callback URL for Supabase auth emails (recovery and confirmation). */
export const AUTH_CONFIRM_PATH = '/auth/confirm'
export const PASSWORD_RESET_PATH = '/reset-password'

export function authRedirectUrl(path: string): string {
  return `${window.location.origin}${path}`
}
