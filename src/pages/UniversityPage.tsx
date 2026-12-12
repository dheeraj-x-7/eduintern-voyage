import { ArrowRight, GraduationCap, RefreshCcw } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AcademicBreadcrumbs } from '@/components/academic/AcademicBreadcrumbs'
import { Skeleton } from '@/components/common/skeleton'
import { Card } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/useAsyncData'
import { programPath } from '@/routes/academicPaths'
import { LegacyProgramRedirect } from '@/routes/LegacyAcademicRedirect'
import { getCatalogErrorMessage, getUniversityWithPrograms } from '@/services/catalogService'

function ProgramSkeleton() {
  return (
    <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-36 w-full" />
      ))}
    </div>
  )
}

export function UniversityPage() {
  const { universitySlug: routeUniversitySlug } = useParams<{ universitySlug: string }>()
  const { data, loading, error, reload } = useAsyncData(
    () => (routeUniversitySlug ? getUniversityWithPrograms(routeUniversitySlug) : Promise.resolve(null)),
    [routeUniversitySlug],
  )

  // Only trust data that belongs to the university in the URL.
  const university = data && data.slug === routeUniversitySlug ? data : null

  useEffect(() => {
    document.title = university ? `${university.name} | EduIntern Voyage` : 'University | EduIntern Voyage'
  }, [university])

  if (!loading && !error && !university && routeUniversitySlug) {
    // Links written before the university slug existed point at a program slug.
    // Resolve them instead of showing "University not found".
    return <LegacyProgramRedirect programSlug={routeUniversitySlug} />
  }

  return (
    <section aria-labelledby="university-page-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <AcademicBreadcrumbs
          className="mb-10"
          items={[
            { label: 'Academic Learning', to: '/academics' },
            { label: university?.name ?? 'University' },
          ]}
        />

        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Academic learning</p>
          <div className="mt-6 flex items-start gap-4">
            <div
              aria-hidden="true"
              className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
            >
              <GraduationCap className="size-6" />
            </div>
            <div>
              <h1
                id="university-page-heading"
                className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl"
              >
                {loading ? <Skeleton className="h-10 w-64" /> : university?.name ?? 'University not found'}
              </h1>
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Explore the programs offered by this university and continue your learning journey.
          </p>
        </header>

        <section aria-labelledby="university-programs-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2
              id="university-programs-heading"
              className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl"
            >
              Programs
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Choose a program to explore its semesters, subjects and learning resources.
            </p>
            {university && (university.programs?.length ?? 0) > 0 && (
              <p className="mt-2 text-sm font-medium text-primary">
                {university.programs?.length} published{' '}
                {university.programs?.length === 1 ? 'program' : 'programs'}
              </p>
            )}
          </div>

          {loading ? (
            <ProgramSkeleton />
          ) : error ? (
            <div
              className="mt-8 max-w-2xl rounded-xl border border-border/80 bg-card/70 p-8 text-center"
              role="alert"
            >
              <p className="text-base font-medium text-foreground">We could not load this university</p>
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
          ) : !university || (university.programs?.length ?? 0) === 0 ? (
            <div className="mt-8 max-w-xl rounded-xl border border-border/80 bg-card/70 p-8 text-center">
              <p className="text-base font-medium text-foreground">No programs published yet</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Published programs will appear here when the content team makes them available.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {university.programs?.map((program) => (
                <Link
                  key={program.id}
                  to={programPath(university.slug, program.slug)}
                  aria-label={`Explore ${program.name}`}
                  className="group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:border-primary/40 motion-safe:group-hover:shadow-md">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <GraduationCap className="size-5" aria-hidden="true" />
                      </div>
                      <ArrowRight
                        className="mt-2 size-4 text-muted-foreground transition-colors duration-200 motion-safe:group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      {university.name}
                    </p>
                    <h3 className="mt-2 text-xl font-semibold text-foreground">{program.name}</h3>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
