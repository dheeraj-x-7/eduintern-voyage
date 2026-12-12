import { getSupabaseClient } from '@/lib/supabase'
import type { UserAccountProfile } from '@/types/academic'

/**
 * Reads the signed-in user's own profile row.
 *
 * The row is filtered by `id` on purpose. The `profiles: read own row or admin`
 * policy lets administrators read *every* profile row, so trusting RLS to
 * return exactly one row makes `.maybeSingle()` fail with PGRST116 the moment a
 * second account exists. Filtering by the authenticated user id keeps the read
 * to one row for admins and students alike.
 *
 * A missing profile row resolves to `null` (a normal state for accounts created
 * before the signup trigger existed); database and network failures throw.
 */
export async function getCurrentProfile(userId: string): Promise<UserAccountProfile | null> {
  const client = getSupabaseClient()

  const { data, error } = await client
    .from('profiles')
    .select('id, name, role')
    .eq('id', userId)
    .maybeSingle()

  if (error) throw error

  const row = data as { id: string; name: string; role: string } | null
  if (!row) return null

  return {
    id: row.id,
    name: row.name,
    role: row.role === 'admin' ? 'admin' : 'student',
  }
}

/**
 * Updates the signed-in user's display name.
 *
 * Only `name` is sent. The `profiles: users update own name…` RLS policy decides
 * whether the write is allowed, and the update is filtered by the user id, so a
 * student can never change a role or another account.
 *
 * Returns `null` when no profile row exists for the user.
 */
export async function updateCurrentProfileName(
  userId: string,
  name: string,
): Promise<UserAccountProfile | null> {
  const client = getSupabaseClient()

  const { data, error } = await client
    .from('profiles')
    .update({ name })
    .eq('id', userId)
    .select('id, name, role')
    .maybeSingle()

  if (error) throw error

  const row = data as { id: string; name: string; role: string } | null
  if (!row) return null

  return {
    id: row.id,
    name: row.name,
    role: row.role === 'admin' ? 'admin' : 'student',
  }
}
