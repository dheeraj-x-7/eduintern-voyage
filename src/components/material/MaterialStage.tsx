import { AlertCircle, ExternalLink } from 'lucide-react'
import { HostedVideoPlayer } from '@/components/material/HostedVideoPlayer'
import { PdfViewer } from '@/components/material/PdfViewer'
import { YouTubePlayer } from '@/components/material/YouTubePlayer'
import type { SignedFileState } from '@/features/materials/useSignedFileUrl'
import { parseYouTubeUrl, safeExternalUrl } from '@/features/materials/youtube'
import type { LearningMaterial } from '@/types/academic'

interface MaterialStageProps {
  material: LearningMaterial
  file: SignedFileState
}

function ExternalResource({
  href,
  actionLabel,
  note,
}: {
  href: string | undefined
  actionLabel: string
  note: string
}) {
  return (
    <div className="flex h-[40vh] flex-col items-center justify-center gap-4 p-8 text-center">
      <AlertCircle className="size-8 text-muted-foreground" aria-hidden="true" />
      <p className="max-w-md text-sm leading-6 text-muted-foreground">{note}</p>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noreferrer noopener"
          className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {actionLabel}
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      ) : (
        <p className="text-sm font-medium text-foreground">No usable link was found for this material.</p>
      )}
    </div>
  )
}

/**
 * Chooses the reader for a material:
 * uploaded PDF/video via authorised signed URLs, YouTube links via a validated
 * privacy-enhanced embed, and anything else behind an explicit external action
 * (never inline HTML from an untrusted URL).
 */
export function MaterialStage({ material, file }: MaterialStageProps) {
  if (material.sourceType === 'file') {
    if (material.kind === 'pdf') {
      return (
        <PdfViewer
          title={material.title}
          url={file.url}
          loading={file.loading}
          error={file.error}
          onReload={file.reload}
        />
      )
    }

    if (material.kind === 'video') {
      return (
        <HostedVideoPlayer
          title={material.title}
          url={file.url}
          loading={file.loading}
          error={file.error}
          onReload={file.reload}
        />
      )
    }

    return (
      <ExternalResource
        href={undefined}
        actionLabel="Open resource"
        note="This uploaded file type cannot be displayed in the app yet. Ask an administrator to publish it as a PDF or video."
      />
    )
  }

  if (material.kind === 'video') {
    const resource = parseYouTubeUrl(material.url)

    if (resource) {
      return <YouTubePlayer resource={resource} title={material.title} />
    }

    return (
      <ExternalResource
        href={safeExternalUrl(material.url)}
        actionLabel="Watch video"
        note="This video is hosted outside EduIntern Voyage, so it opens on the source site."
      />
    )
  }

  if (material.kind === 'pdf') {
    return (
      <ExternalResource
        href={safeExternalUrl(material.url)}
        actionLabel="Open document"
        note="This PDF is hosted outside EduIntern Voyage, so it opens on the source site."
      />
    )
  }

  return (
    <ExternalResource
      href={safeExternalUrl(material.url)}
      actionLabel="Open resource"
      note="This resource is hosted outside EduIntern Voyage, so it opens on the source site."
    />
  )
}
