/**
 * YouTube URL parsing and embed-URL building.
 *
 * Only allow-listed YouTube hosts are accepted, and every embed URL is built
 * from a validated id — never from the raw string — so an arbitrary URL can
 * never become page content.
 */

export type YouTubeResource =
  | { type: 'video'; videoId: string }
  | { type: 'playlist'; playlistId: string }

const VIDEO_ID = /^[A-Za-z0-9_-]{11}$/
const PLAYLIST_ID = /^[A-Za-z0-9_-]{10,64}$/

const ALLOWED_HOSTS = new Set([
  'youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtube-nocookie.com',
  'youtu.be',
])

/** Parses a stored material URL into a YouTube resource, or null if unsupported. */
export function parseYouTubeUrl(value: string | null | undefined): YouTubeResource | null {
  if (!value) return null

  let url: URL
  try {
    url = new URL(value.trim())
  } catch {
    return null
  }

  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null

  const host = url.hostname.toLowerCase().replace(/^www\./, '')
  if (!ALLOWED_HOSTS.has(host)) return null

  const path = url.pathname.replace(/\/+$/, '')

  if (host === 'youtu.be') {
    const videoId = path.slice(1)
    return VIDEO_ID.test(videoId) ? { type: 'video', videoId } : null
  }

  if (path === '/watch') {
    const videoId = url.searchParams.get('v') ?? ''
    return VIDEO_ID.test(videoId) ? { type: 'video', videoId } : null
  }

  if (path === '/playlist') {
    const playlistId = url.searchParams.get('list') ?? ''
    return PLAYLIST_ID.test(playlistId) ? { type: 'playlist', playlistId } : null
  }

  const shortPath = path.match(/^\/(?:embed|shorts|live|v)\/([A-Za-z0-9_-]{11})$/)
  if (shortPath) return { type: 'video', videoId: shortPath[1] }

  return null
}

/** Privacy-conscious embed URL (`youtube-nocookie.com`) for a validated resource. */
export function youTubeEmbedUrl(resource: YouTubeResource): string {
  if (resource.type === 'video') {
    return `https://www.youtube-nocookie.com/embed/${resource.videoId}?rel=0&modestbranding=1&playsinline=1`
  }

  return `https://www.youtube-nocookie.com/embed/videoseries?list=${resource.playlistId}&rel=0&playsinline=1`
}

/** Public watch URL, used for the optional "Open on YouTube" action. */
export function youTubeWatchUrl(resource: YouTubeResource): string {
  return resource.type === 'video'
    ? `https://www.youtube.com/watch?v=${resource.videoId}`
    : `https://www.youtube.com/playlist?list=${resource.playlistId}`
}

/** Returns the URL only when it is a plain http(s) address, otherwise undefined. */
export function safeExternalUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined

  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : undefined
  } catch {
    return undefined
  }
}
