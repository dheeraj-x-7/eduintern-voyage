import { useCallback, useEffect, useState } from 'react'
import { getMaterialLinkUrl } from '@/services/catalogService'
import type { LearningMaterial } from '@/types/academic'

export interface MaterialLinkState {
  url: string | null
  loading: boolean
  /** The failure cause, so the page can explain it without raw database text. */
  error: unknown | null
  reload: () => void
}

interface InternalState {
  url: string | null
  loading: boolean
  error: unknown | null
}

function initialState(materialId: string | null): InternalState {
  return { url: null, loading: Boolean(materialId), error: null }
}

/**
 * Resolves an external material destination on demand.
 *
 * The URL is not part of the catalogue response (registered-only links must not
 * reach anonymous callers), so the destination is asked for separately and the
 * database decides whether this caller may have it. `url === null` after a
 * successful call means "not available to this account", which is different
 * from a failed request.
 */
export function useMaterialLinkUrl(material: LearningMaterial | null): MaterialLinkState {
  const materialId = material?.id ?? null
  const accessLevel = material?.accessLevel ?? null

  const [reloadToken, setReloadToken] = useState(0)
  const stateKey = `${materialId ?? 'none'}#${reloadToken}`
  const [lastStateKey, setLastStateKey] = useState(stateKey)
  const [state, setState] = useState<InternalState>(() => initialState(materialId))

  if (lastStateKey !== stateKey) {
    setLastStateKey(stateKey)
    setState(initialState(materialId))
  }

  const reload = useCallback(() => setReloadToken((token) => token + 1), [])

  useEffect(() => {
    if (!materialId || !accessLevel) return

    let cancelled = false

    getMaterialLinkUrl({ id: materialId, accessLevel })
      .then((url) => {
        if (!cancelled) setState({ url, loading: false, error: null })
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ url: null, loading: false, error })
      })

    return () => {
      cancelled = true
    }
  }, [materialId, accessLevel, reloadToken])

  return { ...state, reload }
}
