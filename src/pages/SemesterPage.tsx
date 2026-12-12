import { ArrowRight, BookOpen, GraduationCap, RefreshCcw } from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AcademicBreadcrumbs } from '@/components/academic/AcademicBreadcrumbs'
import { AcademicNotFound } from '@/components/academic/AcademicNotFound'
import { Skeleton } from '@/components/common/skeleton'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCatalogErrorMessage, getSemesterWithSubjects } from '@/services/catalogService'
import { programPath, subjectPath, universityPath } from '@/routes/academicPaths'

export function SemesterPage() {
  const { universitySlug, programSlug, semesterSlug } = useParams<{
    universitySlug: string
    programSlug: string
    semesterSlug: string
  }>()
  const { data, loading, error, reload } = useAsyncData(
    () =>
      universitySlug && programSlug && semesterSlug
        ? getSemesterWithSubjects(universitySlug, programSlug, semesterSlug)
        : Promise.resolve(null),
    [universitySlug, programSlug, semesterSlug],
  )

  // Only trust data that belongs to this exact university + program + semester,
  // so a slow new route can never render the previous semester's content.
  const semesterContext =
    data &&
    data.university.slug === universitySlug &&
    data.program.slug === programSlug &&
    data.semester.slug === semesterSlug
      ? data
      : null

  const backTo = universitySlug && programSlug ? programPath(universitySlug, programSlug) : '/academics'

  useEffect(() => {
    document.title = semesterContext
      ? `${semesterContext.semester.title} | ${semesterContext.program.name} | EduIntern Voyage`
      : 'Academic Semester | EduIntern Voyage'
  }, [semesterContext])

  if (!loading && !error && !semesterContext) {
    return (
      <AcademicNotFound
        headingId="semester-not-found-heading"
        title="Semester not found"
        description="We could not find that semester in this program. Return to the program to choose an available semester."
        backTo={backTo}
        backLabel="Back to the program"
      />
    )
  }

  return (
    <section aria-labelledby="semester-page-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <AcademicBreadcrumbs
          className="mb-10"
          items={[
            { label: 'Academic Learning', to: '/academics' },
            {
              label: semesterContext?.university.name ?? 'University',
              to: universitySlug ? universityPath(universitySlug) : '/academics',
            },
            { label: semesterContext?.program.name ?? 'Program', to: backTo },
            { label: semesterContext?.semester.title ?? 'Semester' },
          ]}
        />

        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Academic learning</p>
          <div className="mt-6 flex items-start gap-4">
            <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <GraduationCap className="size-6" />
            </div>
            <div>
              <h1 id="semester-page-heading" className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                {loading ? <Skeleton className="h-10 w-52" /> : semesterContext?.semester.title ?? 'Semester not found'}
              </h1>
              {semesterContext && (
                <>
                  <p className="mt-2 text-base font-medium text-primary">{semesterContext.program.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{semesterContext.university.name}</p>
                </>
              )}
            </div>
          </div>
          <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
            Explore the subjects and learning resources for this semester.
          </p>
        </header>

        <section aria-labelledby="subjects-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2 id="subjects-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Subjects</h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Choose a subject to explore its units and learning resources.
            </p>
            {semesterContext && semesterContext.subjects.length > 0 && (
              <p className="mt-2 text-sm font-medium text-primary">
                {semesterContext.subjects.length} published {semesterContext.subjects.length === 1 ? 'subject' : 'subjects'}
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
              <p className="text-base font-medium text-foreground">We could not load this semester</p>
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
          ) : !semesterContext || semesterContext.subjects.length === 0 ? (
            <div role="status" className="mt-8 max-w-xl rounded-xl border border-border/80 bg-card/70 p-8 shadow-sm">
              <p className="text-lg font-semibold text-foreground">Subjects coming soon</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Subject information for this semester is being prepared and will appear here when it is available.
              </p>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {semesterContext.subjects.map((subject) => {
                const unitCount = subject.unitCount ?? 0
                const unitLabel = unitCount === 0 ? 'No units yet' : `${unitCount} ${unitCount === 1 ? 'unit' : 'units'}`

                return (
                  <Link
                    key={subject.id}
                    to={
                      universitySlug && programSlug && semesterSlug
                        ? subjectPath(universitySlug, programSlug, semesterSlug, subject.slug)
                        : '/academics'
                    }
                    aria-label={`Explore ${subject.title}, ${unitLabel}`}
                    className="group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:border-primary/40 motion-safe:group-hover:shadow-md">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                          <BookOpen className="size-5" aria-hidden="true" />
                        </div>
                        <ArrowRight className="mt-2 size-4 text-muted-foreground transition-colors motion-safe:group-hover:text-primary" aria-hidden="true" />
                      </div>
                      <h3 className="mt-6 text-lg font-semibold text-foreground">{subject.title}</h3>
                      {subject.description && <p className="mt-3 text-sm leading-6 text-muted-foreground">{subject.description}</p>}
                      <div className="mt-4">
                        <Badge
                          variant={unitCount === 0 ? 'outline' : 'secondary'}
                          className={unitCount === 0 ? 'font-medium text-muted-foreground' : 'font-medium text-secondary-foreground'}
                        >
                          {unitLabel}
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
