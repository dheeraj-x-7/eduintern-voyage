import { ArrowRight, BookOpen, GraduationCap, RefreshCcw } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AcademicBreadcrumbs } from '@/components/academic/AcademicBreadcrumbs'
import { AcademicNotFound } from '@/components/academic/AcademicNotFound'
import { Skeleton } from '@/components/common/skeleton'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCatalogErrorMessage, getSubjectWithUnits } from '@/services/catalogService'
import { programPath, semesterPath, unitPath, universityPath } from '@/routes/academicPaths'

export function SubjectPage() {
  const {
    universitySlug,
    programSlug,
    semesterSlug,
    subjectSlug,
  } = useParams<{
    universitySlug: string
    programSlug: string
    semesterSlug: string
    subjectSlug: string
  }>()
  const { data, loading, error, reload } = useAsyncData(
    () =>
      universitySlug && programSlug && semesterSlug && subjectSlug
        ? getSubjectWithUnits(universitySlug, programSlug, semesterSlug, subjectSlug)
        : Promise.resolve(null),
    [universitySlug, programSlug, semesterSlug, subjectSlug],
  )

  // Only trust data that belongs to this exact university + program + semester
  // + subject, so a slow new route can never render the previous subject.
  const subjectContext =
    data &&
    data.university.slug === universitySlug &&
    data.program.slug === programSlug &&
    data.semester.slug === semesterSlug &&
    data.subject.slug === subjectSlug
      ? data
      : null

  useEffect(() => {
    document.title = subjectContext
      ? `${subjectContext.subject.title} | ${subjectContext.semester.title} | EduIntern Voyage`
      : 'Subject | EduIntern Voyage'
  }, [subjectContext])

  const semesterHref =
    universitySlug && programSlug && semesterSlug
      ? semesterPath(universitySlug, programSlug, semesterSlug)
      : '/academics'

  if (!loading && !error && !subjectContext) {
    return (
      <AcademicNotFound
        headingId="subject-not-found-heading"
        title="Subject not found"
        description="We could not find that subject in this semester. Return to the semester to choose an available subject."
        backTo={semesterHref}
        backLabel="Back to the semester"
      />
    )
  }

  return (
    <section aria-labelledby="subject-page-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <AcademicBreadcrumbs
          className="mb-10"
          items={[
            { label: 'Academic Learning', to: '/academics' },
            {
              label: subjectContext?.university.name ?? 'University',
              to: universitySlug ? universityPath(universitySlug) : '/academics',
            },
            {
              label: subjectContext?.program.name ?? 'Program',
              to:
                universitySlug && programSlug
                  ? programPath(universitySlug, programSlug)
                  : '/academics',
            },
            { label: subjectContext?.semester.title ?? 'Semester', to: semesterHref },
            { label: subjectContext?.subject.title ?? 'Subject' },
          ]}
        />

        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Academic learning</p>
          <div className="mt-6 flex items-start gap-4">
            <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="size-6" />
            </div>
            <div>
              <h1 id="subject-page-heading" className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                {loading ? <Skeleton className="h-10 w-64" /> : subjectContext?.subject.title ?? 'Subject not found'}
              </h1>
              {subjectContext && (
                <>
                  <p className="mt-2 text-base font-medium text-primary">{subjectContext.program.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{subjectContext.university.name}</p>
                </>
              )}
            </div>
          </div>
          {subjectContext?.subject.description && (
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              {subjectContext.subject.description}
            </p>
          )}
        </header>

        <section aria-labelledby="units-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2 id="units-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Units</h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Choose a unit to explore its learning materials.
            </p>
            {subjectContext && subjectContext.units.length > 0 && (
              <p className="mt-2 text-sm font-medium text-primary">
                {subjectContext.units.length} published {subjectContext.units.length === 1 ? 'unit' : 'units'}
              </p>
            )}
          </div>

          {loading ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 5 }, (_, index) => (
                <Skeleton key={index} className="h-36 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="mt-8 max-w-2xl rounded-xl border border-border/80 bg-card/70 p-8 text-center" role="alert">
              <p className="text-base font-medium text-foreground">We could not load this subject</p>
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
          ) : !subjectContext || subjectContext.units.length === 0 ? (
            <div role="status" className="mt-8 max-w-xl rounded-xl border border-border/80 bg-card/70 p-8 shadow-sm">
              <p className="text-lg font-semibold text-foreground">Units coming soon</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Learning content for this subject is being prepared and will appear here when it is available.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {subjectContext.units.map((unit) => {
                const materialCount = unit.materialCount ?? 0
                const materialLabel =
                  materialCount === 0
                    ? 'No materials yet'
                    : `${materialCount} ${materialCount === 1 ? 'material' : 'materials'}`

                return (
                  <Link
                    key={unit.id}
                    to={
                      universitySlug && programSlug && semesterSlug && subjectSlug
                        ? unitPath(universitySlug, programSlug, semesterSlug, subjectSlug, unit.slug)
                        : '/academics'
                    }
                    aria-label={`Explore ${unit.title}, ${materialLabel}`}
                    className="group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:border-primary/40 motion-safe:group-hover:shadow-md">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <BookOpen className="size-5" aria-hidden="true" />
                        </div>
                        <ArrowRight className="mt-2 size-4 text-muted-foreground transition-colors motion-safe:group-hover:text-primary" aria-hidden="true" />
                      </div>
                      <h3 className="mt-6 text-lg font-semibold text-foreground">{unit.title}</h3>
                      <div className="mt-4">
                        <Badge
                          variant={materialCount === 0 ? 'outline' : 'secondary'}
                          className="font-medium text-muted-foreground"
                        >
                          {materialLabel}
                        </Badge>
                      </div>
                    </Card>
                  </Link>
                )
              })}
            </div>
          )}
        </section>
      </div>
    </section>
  )
}
