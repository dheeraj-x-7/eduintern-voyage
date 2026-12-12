/**
 * Error classification for the admin console.
 *
 * Admin screens talk to a database whose failures mean very different things:
 * a missing migration, a missing permission, an expired session, or a flaky
 * network. Showing "run the migrations" for all of them (or a raw PostgREST
 * message) is misleading, so every failure is classified first and only then
 * turned into copy the reader can act on.
 *
 * This module deliberately has no imports so it can be unit tested on its own.
 */

export type AdminErrorKind =
  | 'validation'
  | 'setup'
  | 'permission'
  | 'session'
  | 'network'
  | 'conflict'
  | 'reference'
  | 'unknown'

/** A message the admin console produced itself (safe to show verbatim). */
export class AdminActionError extends Error {
  code?: string

  constructor(message: string, code?: string) {
    super(message)
    this.name = 'AdminActionError'
    this.code = code
  }
}

interface ErrorShape {
  code?: unknown
  message?: unknown
  status?: unknown
}

function readShape(error: unknown): { code: string; text: string; status: number | null } {
  if (!error || typeof error !== 'object') {
    return { code: '', text: typeof error === 'string' ? error.toLowerCase() : '', status: null }
  }

  const shape = error as ErrorShape
  const code = typeof shape.code === 'string' ? shape.code : ''
  const message = typeof shape.message === 'string' ? shape.message : ''
  const status = typeof shape.status === 'number' ? shape.status : null

  return { code, text: message.toLowerCase(), status }
}

export function classifyAdminError(error: unknown): AdminErrorKind {
  if (error instanceof AdminActionError) return 'validation'

  const { code, text, status } = readShape(error)

  if (code === '23505') return 'conflict'
  if (code === '23503') return 'reference'
  if (code === '23502' || code === '23514' || code === '22P02') return 'validation'

  if (code === '42501' || text.includes('permission denied') || text.includes('row-level security')) {
    return 'permission'
  }

  // Missing relation/column, or PostgREST's schema cache lagging behind a
  // migration that is already applied.
  if (
    code === '42P01' ||
    code === '42703' ||
    code === '42883' ||
    code === 'PGRST205' ||
    code === 'PGRST204' ||
    code === 'PGRST202' ||
    text.includes('could not find the table') ||
    text.includes('schema cache') ||
    text.includes('does not exist')
  ) {
    return 'setup'
  }

  if (
    code === 'PGRST301' ||
    code === 'PGRST302' ||
    status === 401 ||
    text.includes('jwt') ||
    text.includes('refresh token') ||
    text.includes('auth session missing')
  ) {
    return 'session'
  }

  if (
    text.includes('failed to fetch') ||
    text.includes('fetch failed') ||
    text.includes('networkerror') ||
    text.includes('network error') ||
    text.includes('network request failed') ||
    text.includes('load failed') ||
    text.includes('offline') ||
    text.includes('timeout') ||
    code === 'ETIMEDOUT'
  ) {
    return 'network'
  }

  return 'unknown'
}

/**
 * User-facing copy for an admin failure. Raw PostgREST messages are never
 * returned: they leak table names, policy text and query fragments.
 *
 * Returns an empty string when there is no error. Several screens render
 * `getAdminErrorMessage(error) || fallback`, so a generic string for `null`
 * would make them show an error banner on a perfectly healthy page.
 */
export function getAdminErrorMessage(error: unknown): string {
  if (error === null || error === undefined) return ''

  switch (classifyAdminError(error)) {
    case 'validation':
      return error instanceof AdminActionError
        ? error.message
        : 'Some of the values are not valid. Check the form and try again.'
    case 'setup':
      return 'The database is missing a table, column or function this screen needs. Apply the latest SQL migration (0005) in docs/supabase-content-setup.md, then try again.'
    case 'permission':
      return 'Your account does not have permission for this action. Ask an administrator for access.'
    case 'session':
      return 'Your session has expired. Sign in again to continue.'
    case 'network':
      return 'We could not reach the database. Check your connection and try again.'
    case 'conflict':
      return 'That identifier (slug) is already used here. Choose a different one.'
    case 'reference':
      return 'This item is still referenced by other content. Remove its children first.'
    default:
      return 'Something went wrong. Please try again.'
  }
}
