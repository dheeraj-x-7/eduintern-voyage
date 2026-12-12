import { AlertCircle, ExternalLink, LoaderCircle, RefreshCw } from 'lucide-react'

interface PdfViewerProps {
  title: string
  url: string | null
  loading: boolean
  error: string | null
  onReload: () => void
}

/**
 * In-page PDF reading surface.
 *
 * The document is fetched through a short-lived signed URL held in memory. When
 * that link expires the viewer can request a fresh one, and browsers that refuse
 * to render PDFs inline (notably iOS Safari) keep a viewing fallback that opens
 * the same temporary link in a tab — never a permanent public file URL.
 */
export function PdfViewer({ title, url, loading, error, onReload }: PdfViewerProps) {
  return (
    <div className="flex min-h-[50vh] flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2.5">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">Document</p>
        <div className="flex items-center gap-2">
          {url && (
            <a
              href={url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-input px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Open in new tab
            </a>
          )}
          <button
            type="button"
            onClick={onReload}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg border border-input px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
          >
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Reload
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex h-[70vh] flex-col items-center justify-center gap-3" role="status">
          <LoaderCircle className="size-7 animate-spin text-primary" aria-hidden="true" />
          <span className="text-sm text-muted-foreground">Opening document…</span>
        </div>
      ) : error ? (
        <div className="flex h-[50vh] flex-col items-center justify-center gap-3 p-8 text-center" role="alert">
          <AlertCircle className="size-8 text-destructive" aria-hidden="true" />
          <p className="max-w-md text-sm leading-6 text-muted-foreground">{error}</p>
          <button
            type="button"
            onClick={onReload}
            className="mt-2 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : url ? (
        <iframe
          src={url}
          title={title}
          className="h-[70vh] w-full bg-white sm:h-[78vh]"
          referrerPolicy="strict-origin-when-cross-origin"
        />
      ) : (
        <div className="flex h-[40vh] items-center justify-center p-8 text-center">
          <p className="text-sm text-muted-foreground">This document has no readable content.</p>
        </div>
      )}

      <p className="border-t border-border/70 px-4 py-2.5 text-xs leading-5 text-muted-foreground">
        Documents open in a temporary, authorised link. If the page stays blank, use
        <span className="font-medium text-foreground"> Open in new tab</span> — some mobile browsers only show PDFs in a tab.
      </p>
    </div>
  )
}
