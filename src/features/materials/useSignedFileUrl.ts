import { useCallback, useEffect, useRef, useState } from 'react'
import { createProtectedFileUrl, getMaterialStoragePath } from '@/services/catalogService'

/**
 * Five minutes: short enough that a copied link goes stale quickly, still long
 * enough to load a document or start a video. The URL only ever lives in
 * component state — never in storage, logs or the URL bar.
 */
const SIGNED_URL_TTL_SECONDS = 5 * 60
/** Re-sign while the current link still has this much time left. */
const REFRESH_MARGIN_MS = 60 * 1000

export interface SignedFileState {
  url: string | null
  loading: boolean
  error: string | null
  /** Re-requests the path and a fresh signed URL (used after expiry/failure). */
  reload: () => void
}

interface InternalState {
  url: string | null
  loading: boolean
  error: string | null
}

const FILE_UNAVAILABLE = 'This file is not available to your account. It may be unpublished or removed.'
const FILE_ERROR = 'We could not open this file. Please try again.'

function initialState(materialId: string | null): InternalState {
  return { url: null, loading: Boolean(materialId), error: null }
}

/**
 * Resolves an uploaded material through the access-checked database function
 * and exchanges the path for a short-lived signed URL.
 *
 * Expiry is handled without guesswork: the URL is refreshed when the tab becomes
 * visible again and the link is about to expire, or on an explicit retry.
 *
 * The link is deliberately not re-signed on a timer while the reader is on the
 * page: replacing the URL remounts the document/video surface, which would reset
 * reading position or playback. A session still open when the link expires is
 * renewed by the visibility check or the viewer's own Reload action.
 */
export function useSignedFileUrl(materialId: string | null): SignedFileState {
  const [state, setState] = useState<InternalState>(() => initialState(materialId))
  const [reloadToken, setReloadToken] = useState(0)
  const expiresAtRef = useRef(0)

  const stateKey = `${materialId ?? 'none'}#${reloadToken}`
  const [lastStateKey, setLastStateKey] = useState(stateKey)
  if (lastStateKey !== stateKey) {
    setLastStateKey(stateKey)
    setState(initialState(materialId))
  }

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  useEffect(() => {
    if (!materialId) return

    let cancelled = false
    // Reset expiry for this request; the visibility handler ignores 0.
    expiresAtRef.current = 0

    // The database function applies the same rules as Storage RLS and returns
    // null for callers who may not read the file.
    getMaterialStoragePath(materialId)
      .then((storagePath) => {
        if (cancelled) return
        if (!storagePath) {
          setState({ url: null, loading: false, error: FILE_UNAVAILABLE })
          return
        }

        return createProtectedFileUrl(storagePath, SIGNED_URL_TTL_SECONDS).then((url) => {
          if (cancelled) return
          expiresAtRef.current = Date.now() + SIGNED_URL_TTL_SECONDS * 1000
          setState({ url, loading: false, error: null })
        })
      })
      .catch(() => {
        if (!cancelled) setState({ url: null, loading: false, error: FILE_ERROR })
      })

    return () => {
      cancelled = true
    }
  }, [materialId, reloadToken])

  // A tab that was left open past the link's lifetime gets a fresh URL when the
  // reader comes back, instead of a silently broken document.
  useEffect(() => {
    if (!materialId) return

    function handleVisibilityChange() {
      if (document.visibilityState !== 'visible') return
      if (expiresAtRef.current === 0) return
      if (Date.now() < expiresAtRef.current - REFRESH_MARGIN_MS) return
      setReloadToken((token) => token + 1)
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [materialId])

  return { ...state, reload }
}
