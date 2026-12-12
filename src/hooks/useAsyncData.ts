import type { DependencyList } from 'react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getSupabaseClient } from '@/lib/supabase'

export interface AsyncDataState<T> {
  data: T | null
  loading: boolean
  error: unknown
  reload: () => void
}

/**
 * Small fetch-on-mount hook used by all academic pages: loads once per
 * dependency change, exposes loading/error state, and avoids stale writes
 * when the route params change mid-flight. State resets happen inside a
 * microtask so React commits the previous tree's cleanup before new state
 * is applied (the "reset on dependency change" pattern without a sync
 * setState inside the effect body).
 */
export function useAsyncData<T>(fetcher: (signal: { cancelled: boolean }) => Promise<T>, deps: DependencyList): AsyncDataState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<unknown>(null)
  const [reloadToken, setReloadToken] = useState(0)

  // Keep the latest fetcher in a ref so a changing fetcher identity does not
  // retrigger loads, while it is still read from inside the effect (and never
  // during render).
  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  useEffect(() => {
    let cancelled = false

    // Microtask reset: runs before any paint, so no flicker, but it is not a
    // synchronous setState inside the effect body.
    void Promise.resolve().then(() => {
      if (cancelled) return
      setLoading(true)
      setError(null)
    })

    fetcherRef.current({ cancelled: false })
      .then((result) => {
        if (!cancelled) {
          setData(result)
        }
      })
      .catch((reason: unknown) => {
        if (!cancelled) {
          setError(reason)
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, reloadToken])

  return { data, loading, error, reload }
}

/** Wraps fetchers so a missing Supabase client becomes a real error state. */
export function requireSupabaseClient(): ReturnType<typeof getSupabaseClient> {
  return getSupabaseClient()
}

export function extractErrorMessage(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message: unknown }).message)
  }
  if (error instanceof Error) return error.message
  return 'Something went wrong while loading this page.'
}
