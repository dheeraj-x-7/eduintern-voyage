import { Link } from 'react-router-dom'

interface AcademicNotFoundProps {
  /** Unique id for the heading, so the section's aria-labelledby resolves. */
  headingId: string
  title: string
  description: string
  backTo: string
  backLabel: string
}

/**
 * Dedicated state for a URL that points at a record which does not exist.
 *
 * This is deliberately different from an entity that exists with no children:
 * a real subject with no units still renders its normal "Units coming soon"
 * empty section, while an unknown slug never pretends the record is empty.
 */
export function AcademicNotFound({ headingId, title, description, backTo, backLabel }: AcademicNotFoundProps) {
  return (
    <section aria-labelledby={headingId} className="bg-background">
      <div className="mx-auto flex min-h-[60vh] w-full max-w-3xl items-center justify-center px-4 py-16 text-center sm:px-6 lg:px-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Academic learning</p>
          <h1 id={headingId} className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            {title}
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">{description}</p>
          <Link
            to={backTo}
            className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {backLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}
