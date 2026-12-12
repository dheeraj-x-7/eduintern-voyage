import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Lock,
  PlayCircle,
  RefreshCcw,
  Sparkles,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AcademicBreadcrumbs } from '@/components/academic/AcademicBreadcrumbs'
import { AcademicNotFound } from '@/components/academic/AcademicNotFound'
import { Skeleton } from '@/components/common/skeleton'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/useAuth'
import { useAsyncData } from '@/hooks/useAsyncData'
import { createMaterialCardRoute } from '@/routes/materialCardRoute'
import { getCatalogErrorMessage, getUnitWithMaterials } from '@/services/catalogService'
import { programPath, semesterPath, subjectPath, unitPath, universityPath } from '@/routes/academicPaths'

function materialActionLabel(kind: string): string {
  if (kind === 'video') return 'Watch'
  if (kind === 'pdf') return 'Read'
  return 'Open'
}

function MaterialIcon({ kind }: { kind: string }) {
  if (kind === 'video') return <PlayCircle className="size-5" />
  if (kind === 'pdf') return <FileText className="size-5" />
  return <BookOpen className="size-5" />
}

function SignInBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground">
      <Lock className="size-3" aria-hidden="true" />
      Sign in to open
    </span>
  )
}

function PremiumBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-border/80 bg-secondary/60 px-2 py-0.5 text-xs text-muted-foreground">
      <Sparkles className="size-3" aria-hidden="true" />
      Planned for a future version
    </span>
  )
}

export function UnitPage() {
  const {
    universitySlug,
    programSlug,
    semesterSlug,
    subjectSlug,
    unitSlug,
  } = useParams<{
    universitySlug: string
    programSlug: string
    semesterSlug: string
    subjectSlug: string
    unitSlug: string
  }>()
  const { user } = useAuth()

  const { data, loading, error, reload } = useAsyncData(
    () =>
      universitySlug && programSlug && semesterSlug && subjectSlug && unitSlug
        ? getUnitWithMaterials(universitySlug, programSlug, semesterSlug, subjectSlug, unitSlug)
        : Promise.resolve(null),
    [universitySlug, programSlug, semesterSlug, subjectSlug, unitSlug],
  )

  // Only trust data that belongs to this exact route, so a slow new unit can
  // never render (or navigate from) the previous unit's content.
  const unitContext =
    data &&
    data.university.slug === universitySlug &&
    data.program.slug === programSlug &&
    data.semester.slug === semesterSlug &&
    data.subject.slug === subjectSlug &&
    data.unit.slug === unitSlug
      ? data
      : null

  useEffect(() => {
    document.title = unitContext
      ? `${unitContext.unit.title} | ${unitContext.subject.title} | EduIntern Voyage`
      : 'Unit | EduIntern Voyage'
  }, [unitContext])

  const subjectHref =
    universitySlug && programSlug && semesterSlug && subjectSlug
      ? subjectPath(universitySlug, programSlug, semesterSlug, subjectSlug)
      : '/academics'
  const unitHref =
    universitySlug && programSlug && semesterSlug && subjectSlug && unitSlug
      ? unitPath(universitySlug, programSlug, semesterSlug, subjectSlug, unitSlug)
      : '/academics'

  // Sibling units come from the subject read that already loaded this page, in
  // publication position order.
  const currentUnitIndex = unitContext
    ? unitContext.units.findIndex((item) => item.slug === unitContext.unit.slug)
    : -1
  const previousUnit = currentUnitIndex > 0 ? unitContext?.units[currentUnitIndex - 1] : undefined
  const nextUnit =
    unitContext && currentUnitIndex >= 0 && currentUnitIndex < unitContext.units.length - 1
      ? unitContext.units[currentUnitIndex + 1]
      : undefined

  if (!loading && !error && !unitContext) {
    return (
      <AcademicNotFound
        headingId="unit-not-found-heading"
        title="Unit not found"
        description="We could not find that unit. Return to the academic structure to choose an available level."
        backTo={subjectHref}
        backLabel="Back to the subject"
      />
    )
  }

  const materialCount = unitContext?.learningMaterials.length ?? 0

  return (
    <section aria-labelledby="unit-page-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <AcademicBreadcrumbs
          className="mb-10"
          items={[
            { label: 'Academic Learning', to: '/academics' },
            {
              label: unitContext?.university.name ?? 'University',
              to: universitySlug ? universityPath(universitySlug) : '/academics',
            },
            {
              label: unitContext?.program.name ?? 'Program',
              to:
                universitySlug && programSlug
                  ? programPath(universitySlug, programSlug)
                  : '/academics',
            },
            {
              label: unitContext?.semester.title ?? 'Semester',
              to:
                universitySlug && programSlug && semesterSlug
                  ? semesterPath(universitySlug, programSlug, semesterSlug)
                  : '/academics',
            },
            { label: unitContext?.subject.title ?? 'Subject', to: subjectHref },
            { label: unitContext?.unit.title ?? 'Unit' },
          ]}
        />

        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Academic learning</p>
          <div className="mt-6 flex items-start gap-4">
            <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <BookOpen className="size-6" />
            </div>
            <div>
              <h1 id="unit-page-heading" className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                {loading ? <Skeleton className="h-10 w-40" /> : unitContext?.unit.title ?? 'Unit'}
              </h1>
              <p className="mt-2 text-base font-medium text-primary">{unitContext?.subject.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {unitContext?.program.name}
                {unitContext?.university.name ? ` · ${unitContext.university.name}` : ''}
                {unitContext && !loading ? ` · ${materialCount} ${materialCount === 1 ? 'material' : 'materials'}` : ''}
              </p>
            </div>
          </div>
        </header>

        <section aria-labelledby="learning-materials-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2 id="learning-materials-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Learning Materials
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Choose a resource to continue learning. Videos play inside the platform and PDFs open in the reading view.
            </p>
          </div>

          {loading ? (
            <div className="mt-8 grid gap-4 lg:max-w-4xl" aria-hidden="true">
              {Array.from({ length: 4 }, (_, index) => (
                <Skeleton key={index} className="h-24 w-full" />
              ))}
            </div>
          ) : error ? (
            <div className="mt-8 max-w-2xl rounded-xl border border-border/80 bg-card/70 p-8 text-center" role="alert">
              <p className="text-base font-medium text-foreground">We could not load the learning materials</p>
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
          ) : unitContext && materialCount === 0 ? (
            <div role="status" className="mt-8 max-w-xl rounded-xl border border-border/80 bg-card/70 p-8 shadow-sm">
              <p className="text-lg font-semibold text-foreground">No learning materials available yet</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Learning resources for this unit are being prepared and will appear here when they are available.
              </p>
            </div>
          ) : (
            unitContext && (
              <div className="mt-8 grid gap-4 lg:max-w-4xl">
                {unitContext.learningMaterials.map((material) => {
                  const route = createMaterialCardRoute(material, unitHref)
                  const needsSignIn = material.accessLevel === 'registered' && !user

                  if (route.type === 'locked') {
                    return (
                      <Card key={material.id} className="border-border/80 bg-card/80 p-5 opacity-90 shadow-sm sm:p-6">
                        <div className="flex items-start gap-4">
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
                            <MaterialIcon kind={material.kind} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3 className="text-base font-semibold text-foreground sm:text-lg">{material.title}</h3>
                            <p className="mt-3"><PremiumBadge /></p>
                          </div>
                        </div>
                      </Card>
                    )
                  }

                  return (
                    <Link
                      key={material.id}
                      to={route.to}
                      aria-label={`${materialActionLabel(material.kind)} ${material.title}`}
                      className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    >
                      <Card className="border-border/80 bg-card/80 p-5 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:border-primary/40 motion-safe:group-hover:shadow-md sm:p-6">
                        <div className="flex items-start gap-4">
                          <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <MaterialIcon kind={material.kind} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-4">
                              <h3 className="text-base font-semibold text-foreground sm:text-lg">{material.title}</h3>
                              <ArrowRight
                                className="mt-1 size-4 shrink-0 text-muted-foreground transition-colors motion-safe:group-hover:text-primary"
                                aria-hidden="true"
                              />
                            </div>
                            <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                              <span>{material.kind === 'pdf' ? 'PDF' : material.kind === 'video' ? 'Video' : 'Resource'}</span>
                              {material.label && (
                                <>
                                  <span aria-hidden="true">•</span>
                                  <span>{material.label}</span>
                                </>
                              )}
                              {material.sourceType === 'link' && material.kind !== 'video' && (
                                <>
                                  <span aria-hidden="true">•</span>
                                  <span className="inline-flex items-center gap-1">
                                    External <ExternalLink className="size-3" aria-hidden="true" />
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="mt-3 flex flex-wrap items-center gap-3">
                              <p className="text-sm font-medium text-primary">{materialActionLabel(material.kind)}</p>
                              {needsSignIn && <SignInBadge />}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </Link>
                  )
                })}
              </div>
            )
          )}
        </section>

        {unitContext && (previousUnit || nextUnit) && (
          <nav aria-labelledby="unit-navigation-heading" className="mt-16 border-t border-border/80 pt-8 sm:mt-20">
            <h2
              id="unit-navigation-heading"
              className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground"
            >
              Units in {unitContext.subject.title}
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {previousUnit && (
                <Link
                  to={
                    universitySlug && programSlug && semesterSlug && subjectSlug
                      ? unitPath(universitySlug, programSlug, semesterSlug, subjectSlug, previousUnit.slug)
                      : '/academics'
                  }
                  aria-label={`Previous unit: ${previousUnit.title}`}
                  className="group flex flex-col gap-1 rounded-xl border border-border/80 bg-card/70 p-4 transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors motion-safe:group-hover:text-primary">
                    <ChevronLeft className="size-4" aria-hidden="true" />
                    Previous unit
                  </span>
                  <span className="text-base font-medium text-foreground">{previousUnit.title}</span>
                </Link>
              )}
              {nextUnit && (
                <Link
                  to={
                    universitySlug && programSlug && semesterSlug && subjectSlug
                      ? unitPath(universitySlug, programSlug, semesterSlug, subjectSlug, nextUnit.slug)
                      : '/academics'
                  }
                  aria-label={`Next unit: ${nextUnit.title}`}
                  className="group flex flex-col gap-1 rounded-xl border border-border/80 bg-card/70 p-4 transition-colors hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:col-start-2 sm:items-end sm:text-right"
                >
                  <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground transition-colors motion-safe:group-hover:text-primary">
                    Next unit
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </span>
                  <span className="text-base font-medium text-foreground">{nextUnit.title}</span>
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </section>
  )
}
