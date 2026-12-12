import { AlertCircle, LoaderCircle, RefreshCw } from 'lucide-react'
import { useState } from 'react'

interface HostedVideoPlayerProps {
  title: string
  url: string | null
  loading: boolean
  error: string | null
  onReload: () => void
}

/** Plays an uploaded video through its short-lived signed URL. */
export function HostedVideoPlayer({ title, url, loading, error, onReload }: HostedVideoPlayerProps) {
  // Remember *which* URL failed, so a new signed link clears the error without
  // a reset effect (and without rendering a stale failure).
  const [failedUrl, setFailedUrl] = useState<string | null>(null)
  const mediaError = Boolean(failedUrl && failedUrl === url)

  if (loading) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-3" role="status">
        <LoaderCircle className="size-7 animate-spin text-primary" aria-hidden="true" />
        <span className="text-sm text-muted-foreground">Preparing video…</span>
      </div>
    )
  }

  if (error || mediaError) {
    return (
      <div className="flex h-[50vh] flex-col items-center justify-center gap-3 p-8 text-center" role="alert">
        <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
        <p className="max-w-md text-sm leading-6 text-muted-foreground">
          {error ?? 'This video could not be played. It may have been moved or removed.'}
        </p>
        <button
          type="button"
          onClick={() => {
            setFailedUrl(null)
            onReload()
          }}
          className="mt-2 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </button>
      </div>
    )
  }

  if (!url) {
    return (
      <div className="flex h-[40vh] items-center justify-center p-8 text-center">
        <p className="text-sm text-muted-foreground">This video has no playable source.</p>
      </div>
    )
  }

  return (
    <video
      controls
      playsInline
      preload="metadata"
      className="max-h-[70vh] w-full bg-black"
      aria-label={title}
      onError={() => setFailedUrl(url)}
    >
      <source src={url} />
      Your browser cannot play this video.
    </video>
  )
}
