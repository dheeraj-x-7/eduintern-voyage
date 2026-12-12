import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { PageLoader } from '@/components/common/page-loader'
import { Card } from '@/components/ui/card'
import { useProfile } from '@/features/auth/useProfile'
import { ProtectedRoute } from '@/routes/ProtectedRoute'

interface AdminRouteProps {
  children: ReactNode
}

function UnauthorizedState() {
  return (
    <section className="page-glow flex flex-1 items-center justify-center px-4 py-16">
      <Card className="max-w-xl border-border/80 bg-card/80 p-8 text-center" role="alert">
        <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          <ShieldAlert className="size-5" aria-hidden="true" />
        </div>
        <h1 className="mt-5 text-2xl font-semibold text-foreground">Administrator access required</h1>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          Your account does not have the administrator role for this area. If you are the site owner, follow
          the promote-to-admin steps in <code className="rounded bg-secondary px-1.5 py-0.5">docs/supabase-content-setup.md</code>.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Return home
        </Link>
      </Card>
    </section>
  )
}

function AdminGate({ children }: AdminRouteProps) {
  const { profile, loading, error, reload } = useProfile()

  // Developer-only breadcrumb for the error state below. Only a PostgREST
  // error *code* (for example "PGRST116") is logged: messages can contain
  // technical detail, and tokens, URLs and personal data are never logged.
  useEffect(() => {
    if (!error || !import.meta.env.DEV) return

    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : 'unknown'

    console.error('[admin access] profile verification failed:', code)
  }, [error])

  if (loading) {
    return <PageLoader label="Checking your access" />
  }

  if (error) {
    return (
      <section className="page-glow flex flex-1 items-center justify-center px-4 py-16">
        <Card className="max-w-xl border-border/80 bg-card/80 p-8 text-center" role="alert">
          <h1 className="text-xl font-semibold text-foreground">We couldn't verify your administrator access</h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Please refresh the page or sign in again. If the problem continues, contact the project
            administrator.
          </p>
          <button
            type="button"
            onClick={reload}
            className="mt-6 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Try again
          </button>
        </Card>
      </section>
    )
  }

  if (profile?.role !== 'admin') {
    return <UnauthorizedState />
  }

  return <>{children}</>
}

export function AdminRoute({ children }: AdminRouteProps) {
  return (
    <ProtectedRoute>
      <AdminGate>{children}</AdminGate>
    </ProtectedRoute>
  )
}
