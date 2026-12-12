import { GraduationCap, RefreshCcw } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { AcademicNotFound } from '@/components/academic/AcademicNotFound'
import { Skeleton } from '@/components/common/skeleton'
import { Card } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/useAsyncData'
import {
  materialPath,
  programPath,
  semesterPath,
  subjectPath,
  unitPath,
} from '@/routes/academicPaths'
import {
  findPublishedProgramsBySlug,
  getCatalogErrorMessage,
  type ProgramLocator,
} from '@/services/catalogService'

export type LegacyAcademicLevel = 'program' | 'semester' | 'subject' | 'unit' | 'material'

interface LegacyRouteParams {
  programSlug?: string
  semesterSlug?: string
  subjectSlug?: string
  unitSlug?: string
  materialSlug?: string
}

/**
 * Canonical path for a resolved program, keeping every segment the old link
 * already carried. Returns null when the old URL is incomplete.
 */
function canonicalPath(
  level: LegacyAcademicLevel,
  locator: ProgramLocator,
  params: LegacyRouteParams,
): string | null {
  const universitySlug = locator.university.slug
  const programSlug = locator.program.slug

  switch (level) {
    case 'program':
      return programPath(universitySlug, programSlug)
    case 'semester':
      return params.semesterSlug ? semesterPath(universitySlug, programSlug, params.semesterSlug) : null
    case 'subject':
      return params.semesterSlug && params.subjectSlug
        ? subjectPath(universitySlug, programSlug, params.semesterSlug, params.subjectSlug)
        : null
    case 'unit':
      return params.semesterSlug && params.subjectSlug && params.unitSlug
        ? unitPath(universitySlug, programSlug, params.semesterSlug, params.subjectSlug, params.unitSlug)
        : null
    case 'material':
      return params.semesterSlug && params.subjectSlug && params.unitSlug && params.materialSlug
        ? materialPath(
            universitySlug,
            programSlug,
            params.semesterSlug,
            params.subjectSlug,
            params.unitSlug,
            params.materialSlug,
          )
        : null
  }
}

function LegacyLoading() {
  return (
    <section aria-labelledby="legacy-loading-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8">
        <h1 id="legacy-loading-heading" className="sr-only">
          Loading academic content
        </h1>
        <Skeleton className="h-10 w-72" />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-32 w-full" />
          ))}
        </div>
      </div>
    </section>
  )
}

function LegacyResolver({
  level,
  programSlug,
  params,
}: {
  level: LegacyAcademicLevel
  programSlug: string | undefined
  params: LegacyRouteParams
}) {
  const { data, loading, error, reload } = useAsyncData(
    () => (programSlug ? findPublishedProgramsBySlug(programSlug) : Promise.resolve([])),
    [programSlug],
  )

  if (loading) return <LegacyLoading />

  if (error) {
    return (
      <section aria-labelledby="legacy-error-heading" className="bg-background">
        <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="rounded-xl border border-border/80 bg-card/70 p-8 text-center" role="alert">
            <h1 id="legacy-error-heading" className="text-xl font-semibold text-foreground">
              We could not open this link
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{getCatalogErrorMessage(error)}</p>
            <button
              type="button"
              onClick={reload}
              className="mt-6 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <RefreshCcw className="size-4" aria-hidden="true" />
              Try again
            </button>
          </div>
        </div>
      </section>
    )
  }

  const matches = data ?? []

  if (matches.length === 0) {
    return (
      <AcademicNotFound
        headingId="legacy-not-found-heading"
        title="Academic page not found"
        description="We could not find that program. Return to the academic structure to choose an available university."
        backTo="/academics"
        backLabel="Back to academic learning"
      />
    )
  }

  if (matches.length === 1) {
    const target = canonicalPath(level, matches[0], params)
    if (target) return <Navigate to={target} replace />
  }

  // More than one published program has this slug. The university matters now,
  // so let the visitor choose instead of guessing.
  return (
    <section aria-labelledby="legacy-choose-heading" className="bg-background">
      <div className="mx-auto w-full max-w-4xl px-4 py-16 sm:px-6 sm:py-20">
        <header className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Academic learning</p>
          <h1
            id="legacy-choose-heading"
            className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
          >
            Choose your university
          </h1>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            More than one university offers this program. Choose the university to continue.
          </p>
        </header>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2">
          {matches.map((locator) => {
            const target = canonicalPath(level, locator, params)
            const key = `${locator.university.slug}-${locator.program.slug}`

            return (
              <li key={key}>
                {target ? (
                  <Link
                    to={target}
                    className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm transition-colors group-hover:border-primary/40">
                      <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <GraduationCap className="size-5" aria-hidden="true" />
                      </div>
                      <p className="mt-5 text-sm font-medium text-primary">{locator.university.name}</p>
                      <h2 className="mt-1 text-lg font-semibold text-foreground">{locator.program.name}</h2>
                    </Card>
                  </Link>
                ) : (
                  <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm">
                    <p className="text-sm font-medium text-primary">{locator.university.name}</p>
                    <h2 className="mt-1 text-lg font-semibold text-foreground">{locator.program.name}</h2>
                  </Card>
                )}
              </li>
            )
          })}
        </ul>

        <Link
          to="/academics"
          className="mt-10 inline-flex text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground"
        >
          Back to academic learning
        </Link>
      </div>
    </section>
  )
}

/**
 * Used by the university route when the single segment is really an old
 * `/academics/:program` link.
 */
export function LegacyProgramRedirect({ programSlug }: { programSlug: string }) {
  return <LegacyResolver level="program" programSlug={programSlug} params={{}} />
}

/**
 * Resolves the pre-multi-university academic URLs, which had no university
 * segment, to their canonical paths.
 */
export function LegacyAcademicRedirect({ level }: { level: LegacyAcademicLevel }) {
  const params = useParams<Record<string, string | undefined>>()

  return <LegacyResolver level={level} programSlug={params.programSlug} params={params} />
}
