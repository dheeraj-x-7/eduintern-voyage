import { Link } from 'react-router-dom'

/**
 * Fallback for URLs that match no route.
 *
 * Academic pages keep their own "record not found" states, so this page only
 * handles addresses outside the known route tree.
 */
export function NotFoundPage() {
  return (
    <section aria-labelledby="not-found-heading" className="bg-background">
      <div className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Error 404</p>
          <h1
            id="not-found-heading"
            className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            This page does not exist
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            The address may be misspelled, or the page may have moved. Check the link, or start again
            from the homepage or the academic library.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
            >
              Go to homepage
            </Link>
            <Link
              to="/academics"
              className="inline-flex h-11 w-full items-center justify-center rounded-lg border border-border/80 bg-card/70 px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:w-auto"
            >
              Browse academics
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}
