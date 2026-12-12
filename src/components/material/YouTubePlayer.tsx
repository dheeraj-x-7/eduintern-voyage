import { LoaderCircle } from 'lucide-react'
import { useState } from 'react'
import { youTubeEmbedUrl, type YouTubeResource } from '@/features/materials/youtube'

interface YouTubePlayerProps {
  resource: YouTubeResource
  title: string
}

/**
 * Embeds a validated YouTube resource through the privacy-enhanced domain.
 * The embed URL is rebuilt from the parsed id, so the stored URL is never used
 * as page content.
 */
export function YouTubePlayer({ resource, title }: YouTubePlayerProps) {
  const [loaded, setLoaded] = useState(false)

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground" role="status">
          <LoaderCircle className="size-7 animate-spin text-primary" aria-hidden="true" />
          <span className="text-sm">Loading video…</span>
        </div>
      )}
      <iframe
        src={youTubeEmbedUrl(resource)}
        title={title}
        className="absolute inset-0 size-full"
        loading="lazy"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        onLoad={() => setLoaded(true)}
      />
    </div>
  )
}
