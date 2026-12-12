import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '@/features/auth/useAuth'
import { getCurrentProfile } from '@/services/profileService'
import type { UserAccountProfile } from '@/types/academic'

export interface UseProfileResult {
  profile: UserAccountProfile | null
  loading: boolean
  error: unknown
  reload: () => void
}

export function useProfile(): UseProfileResult {
  const { user } = useAuth()
  const userId = user?.id
  const [profile, setProfile] = useState<UserAccountProfile | null>(null)
  const [loading, setLoading] = useState(Boolean(userId))
  const [error, setError] = useState<unknown>(null)
  const [reloadToken, setReloadToken] = useState(0)

  // Derived-state reset applied during render (no synthetic event needed):
  // when the signed-in user or a manual reload changes, clear the previous
  // profile and reload cleanly. React commits this state wholesale with the
  // render, avoiding a synchronous setState inside the effect below.
  const stateKey = `${userId ?? 'signed-out'}#${reloadToken}`
  const [lastStateKey, setLastStateKey] = useState(stateKey)
  if (lastStateKey !== stateKey) {
    setLastStateKey(stateKey)
    setProfile(null)
    setLoading(Boolean(userId))
    setError(null)
  }

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  useEffect(() => {
    if (!userId) return

    let cancelled = false

    getCurrentProfile(userId)
      .then((result) => {
        if (!cancelled) setProfile(result)
      })
      .catch((reason: unknown) => {
        if (!cancelled) setError(reason)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [userId, reloadToken])

  return { profile, loading, error, reload }
}
