import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BookOpen, CalendarDays, FileStack, Landmark, Layers, GraduationCap, RefreshCw } from 'lucide-react'
import { Skeleton } from '@/components/common/skeleton'
import { Card } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button-variants'
import { AdminShell } from '@/components/admin/AdminShell'
import { useAsyncData } from '@/hooks/useAsyncData'
import { classifyAdminError, getAdminErrorMessage } from '@/features/admin/adminErrors'
import { getAdminOverview, type AdminOverview, type AdminOverviewSection } from '@/services/adminCatalogService'

interface StatCardProps {
  label: string
  section: AdminOverviewSection<unknown>
  icon: typeof Landmark
  to: string
}

function sectionValue(section: AdminOverviewSection<unknown>): number | null {
  if (section.state === 'ok') return section.items.length
  if (section.state === 'empty') return 0
  return null
}

function sectionHint(section: AdminOverviewSection<unknown>): string | null {
  if (section.state === 'error') return 'Could not load'
  if (section.state === 'skipped') return 'Nothing above yet'
  return null
}

function StatCard({ label, section, icon: Icon, to }: StatCardProps) {
  const value = sectionValue(section)
  const hint = sectionHint(section)

  return (
    <Link to={to} className="group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring">
      <Card className="h-full border-border/80 bg-card/80 p-5 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:border-primary/40">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-semibold text-foreground">{value === null ? '—' : value}</p>
            <p className="text-sm text-muted-foreground">{label}</p>
            {hint && <p className="mt-1 text-xs text-muted-foreground/80">{hint}</p>}
          </div>
        </div>
      </Card>
    </Link>
  )
}

function OverviewSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 6 }, (_, index) => (
        <Skeleton key={index} className="h-[88px] w-full" />
      ))}
    </div>
  )
}

/** The first level that failed, so the banner names the real problem. */
function firstFailure(overview: AdminOverview): unknown {
  const sections: AdminOverviewSection<unknown>[] = [
    overview.universities,
    overview.programs,
    overview.semesters,
    overview.subjects,
    overview.units,
    overview.materials,
  ]

  return sections.find((section) => section.state === 'error')?.error
}

export function AdminDashboardPage() {
  const { data: overview, loading, error, reload } = useAsyncData<AdminOverview>(() => getAdminOverview(), [])

  useEffect(() => {
    document.title = 'Admin · Overview | EduIntern Voyage'
  }, [])

  const failure = overview ? firstFailure(overview) : null
  const anythingFailed = Boolean(error) || Boolean(failure)
  const setupIssue = classifyAdminError(error ?? failure) === 'setup'
  const catalogueEmpty = overview?.universities.state === 'empty'

  return (
    <AdminShell>
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Admin console</p>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">Content overview</h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
          Manage the academic catalogue without touching code. Publication status controls what students see, and
          Row Level Security in Supabase enforces it at the database level.
        </p>
      </header>

      <section aria-labelledby="stats-heading" className="mt-10">
        <h2 id="stats-heading" className="sr-only">Catalogue quickly-viewed counts</h2>

        {anythingFailed && (
          <div className="mb-6 rounded-xl border border-destructive/40 bg-destructive/10 p-5" role="alert">
            <p className="text-sm leading-6 text-foreground">
              {getAdminErrorMessage(error ?? failure)}
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {setupIssue
                ? 'Nothing else needs changing on this page once the migration is applied.'
                : 'Any level that did load is still shown below; the rest is marked unavailable.'}
            </p>
            <button type="button" onClick={reload} className={buttonVariants({ variant: 'outline', size: 'sm', className: 'mt-3' })}>
              <RefreshCw className="size-4" aria-hidden="true" />
              Try again
            </button>
          </div>
        )}

        {loading || !overview ? (
          <OverviewSkeleton />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Universities" section={overview.universities} icon={Landmark} to="/admin/universities" />
            <StatCard
              label="Programs (first university)"
              section={overview.programs}
              icon={GraduationCap}
              to={overview.universityId ? `/admin/universities/${overview.universityId}/programs` : '/admin/universities'}
            />
            <StatCard
              label="Semesters (first program)"
              section={overview.semesters}
              icon={CalendarDays}
              to={
                overview.universityId && overview.programId
                  ? `/admin/universities/${overview.universityId}/programs/${overview.programId}/semesters`
                  : '/admin/universities'
              }
            />
            <StatCard
              label="Subjects (first semester)"
              section={overview.subjects}
              icon={BookOpen}
              to={
                overview.universityId && overview.programId && overview.semesterId
                  ? `/admin/universities/${overview.universityId}/programs/${overview.programId}/semesters/${overview.semesterId}/subjects`
                  : '/admin/universities'
              }
            />
            <StatCard
              label="Units (first subject)"
              section={overview.units}
              icon={Layers}
              to={
                overview.universityId && overview.programId && overview.semesterId && overview.subjectId
                  ? `/admin/universities/${overview.universityId}/programs/${overview.programId}/semesters/${overview.semesterId}/subjects/${overview.subjectId}/units`
                  : '/admin/universities'
              }
            />
            <StatCard
              label="Materials (first unit)"
              section={overview.materials}
              icon={FileStack}
              to={
                overview.universityId && overview.programId && overview.semesterId && overview.subjectId && overview.unitId
                  ? `/admin/universities/${overview.universityId}/programs/${overview.programId}/semesters/${overview.semesterId}/subjects/${overview.subjectId}/units/${overview.unitId}/materials`
                  : '/admin/universities'
              }
            />
          </div>
        )}

        {catalogueEmpty && !anythingFailed && (
          <Card className="mt-6 max-w-3xl border-border/80 bg-card/70 p-6">
            <h2 className="text-lg font-semibold text-foreground">No universities yet</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              The catalogue is empty. Add a university, then work down through programs, semesters, subjects, units and
              materials. The migration seed (0003) adds the real University of Madras B.Com General content if you would
              rather start from that.
            </p>
            <Link to="/admin/universities" className={buttonVariants({ size: 'sm', className: 'mt-4' })}>
              <Landmark className="size-4" aria-hidden="true" />
              Add a university
            </Link>
          </Card>
        )}
      </section>
    </AdminShell>
  )
}
