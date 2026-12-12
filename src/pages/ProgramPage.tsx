import { ArrowRight, BookOpen, GraduationCap, RefreshCcw } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AcademicBreadcrumbs } from '@/components/academic/AcademicBreadcrumbs'
import { AcademicNotFound } from '@/components/academic/AcademicNotFound'
import { Skeleton } from '@/components/common/skeleton'
import { Card } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCatalogErrorMessage, getProgramWithSemesters } from '@/services/catalogService'
import { semesterPath, universityPath } from '@/routes/academicPaths'

export function ProgramPage() {
  const { universitySlug, programSlug } = useParams<{ universitySlug: string; programSlug: string }>()
  const { data, loading, error, reload } = useAsyncData(
    () =>
      universitySlug && programSlug
        ? getProgramWithSemesters(universitySlug, programSlug)
        : Promise.resolve(null),
    [universitySlug, programSlug],
  )

  // Only trust data that belongs to the program and university in the URL, so
  // a slow new route can never render the previous program's content.
  const program =
    data && data.slug === programSlug && data.university.slug === universitySlug ? data : null

  const backTo = universitySlug ? universityPath(universitySlug) : '/academics'

  useEffect(() => {
    document.title = program ? `${program.name} | EduIntern Voyage` : 'Program | EduIntern Voyage'
  }, [program])

  if (!loading && !error && !program) {
    return (
      <AcademicNotFound
        headingId="program-not-found-heading"
        title="Program not found"
        description="We could not find that program. Return to the academic structure to choose an available program."
        backTo={backTo}
        backLabel="Back to the university"
      />
    )
  }

  return (
    <section aria-labelledby="program-page-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <AcademicBreadcrumbs
          className="mb-10"
          items={[
            { label: 'Academic Learning', to: '/academics' },
            { label: program?.university.name ?? 'University', to: backTo },
            { label: program?.name ?? 'Program' },
          ]}
        />

        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Academic learning</p>
          <div className="mt-6 flex items-start gap-4">
            <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="size-6" />
            </div>
            <div>
              <h1 id="program-page-heading" className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                {loading ? <Skeleton className="h-10 w-64" /> : program?.name ?? 'Program not found'}
              </h1>
              {program && <p className="mt-2 text-base font-medium text-primary">{program.university.name}</p>}
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Explore the semesters of this program and continue your learning journey.
          </p>
        </header>

        <section aria-labelledby="semesters-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2 id="semesters-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Semesters</h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Choose a semester to explore its subjects and learning resources.
            </p>
            {program && (program.semesters?.length ?? 0) > 0 && (
              <p className="mt-2 text-sm font-medium text-primary">
                {program.semesters?.length} published {program.semesters?.length === 1 ? 'semester' : 'semesters'}
              </p>
            )}
          </div>

          {loading ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-36 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="mt-8 max-w-2xl rounded-xl border border-border/80 bg-card/70 p-8 text-center" role="alert">
              <p className="text-base font-medium text-foreground">We could not load this program</p>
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
          ) : !program || (program.semesters?.length ?? 0) === 0 ? (
            <div className="mt-8 max-w-xl rounded-xl border border-border/80 bg-card/70 p-8 text-center">
              <p className="text-base font-medium text-foreground">No semesters published yet</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Semesters will appear here once the content team publishes them.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {program?.semesters?.map((semester) => (
                <Link
                  key={semester.id}
                  to={semesterPath(program.university.slug, program.slug, semester.slug)}
                  aria-label={`Explore ${semester.title}`}
                  className="group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:border-primary/40 motion-safe:group-hover:shadow-md">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <BookOpen className="size-5" aria-hidden="true" />
                      </div>
                      <ArrowRight className="mt-2 size-4 text-muted-foreground transition-colors duration-200 motion-safe:group-hover:text-primary" aria-hidden="true" />
                    </div>
                    <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Semester</p>
                    <h3 className="mt-2 text-xl font-semibold text-foreground">{semester.title}</h3>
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
