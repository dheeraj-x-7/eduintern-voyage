import { ArrowRight, GraduationCap, RefreshCcw } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '@/components/common/skeleton'
import { Card } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getAcademicOverview, getCatalogErrorMessage } from '@/services/catalogService'

function CatalogSkeleton() {
  return (
    <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-36 w-full" />
      ))}
    </div>
  )
}

function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="mx-auto mt-16 max-w-2xl rounded-xl border border-border/80 bg-card/70 p-8 text-center" role="alert">
      <p className="text-base font-medium text-foreground">We could not load the academic content</p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <RefreshCcw className="size-4" aria-hidden="true" />
        Try again
      </button>
    </div>
  )
}

export function AcademicsPage() {
  const { data, loading, error, reload } = useAsyncData(() => getAcademicOverview(), [])

  useEffect(() => {
    document.title = 'Academic Learning | EduIntern Voyage'
  }, [])

  return (
    <section aria-labelledby="academics-page-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <header className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            Academic learning
          </p>
          <div
            aria-hidden="true"
            className="mx-auto mt-6 flex size-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary"
          >
            <GraduationCap className="size-6" />
          </div>
          <h1
            id="academics-page-heading"
            className="mt-5 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl"
          >
            Academic Learning
          </h1>
        </header>

        {loading ? (
          <>
            <div className="mx-auto mt-8 max-w-md" aria-hidden="true">
              <Skeleton className="mx-auto h-5 w-48" />
              <Skeleton className="mx-auto mt-2 h-4 w-72" />
            </div>
            <CatalogSkeleton />
          </>
        ) : error ? (
          <ErrorState message={getCatalogErrorMessage(error)} onRetry={reload} />
        ) : !data ? (
          <div className="mx-auto mt-16 max-w-2xl rounded-xl border border-border/80 bg-card/70 p-8 text-center">
            <p className="text-base font-medium text-foreground">No universities published yet</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              The academic catalogue will appear here as soon as your university and programs are published.
            </p>
          </div>
        ) : (
          <>
            <p className="mx-auto mt-6 max-w-2xl text-center text-lg font-medium text-primary">
              {data.name}
            </p>

            <section aria-labelledby="programs-heading" className="mt-12 sm:mt-16">
              <h2 id="programs-heading" className="text-center text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Choose Your Program
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-center text-base leading-7 text-muted-foreground">
                Select a program to explore its semesters, subjects and learning resources.
              </p>

              {data?.programs?.length === 0 ? (
                <div className="mx-auto mt-10 max-w-xl rounded-xl border border-border/80 bg-card/70 p-8 text-center">
                  <p className="text-base font-medium text-foreground">No programs published yet</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Published programs will appear here when the content team makes them available.
                  </p>
                </div>
              ) : (
                <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {data?.programs?.map((program) => (
                    <Link
                      key={program.id}
                      to={`/academics/${program.slug}`}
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
                          {data.name}
                        </p>
                        <h3 className="mt-2 text-xl font-semibold text-foreground">{program.name}</h3>
                      </Card>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </section>
  )
}
