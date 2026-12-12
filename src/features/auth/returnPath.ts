/**
 * Reads the "where the visitor was going" path that `ProtectedRoute` and the
 * material viewer place in router state. Only same-site absolute paths are
 * accepted, so a crafted state value can never turn into an open redirect.
 */
export function returnPathFromState(state: unknown): string | undefined {
  if (!state || typeof state !== 'object') return undefined

  const from = (state as { from?: unknown }).from

  if (typeof from === 'string') {
    return isSafePath(from) ? from : undefined
  }

  if (from && typeof from === 'object' && 'pathname' in from) {
    const pathname = (from as { pathname?: unknown }).pathname
    return typeof pathname === 'string' && isSafePath(pathname) ? pathname : undefined
  }

  return undefined
}

function isSafePath(value: string): boolean {
  return value.startsWith('/') && !value.startsWith('//')
}
