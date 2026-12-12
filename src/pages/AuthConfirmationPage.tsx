import { CheckCircle2, MailQuestion, TriangleAlert } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ResendConfirmationForm } from '@/components/auth/ResendConfirmationForm'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/useAuth'
import { initialAuthCallback } from '@/lib/supabase'

export function AuthConfirmationPage() {
  const { user } = useAuth()

  useEffect(() => {
    document.title = 'Email confirmation | EduIntern Voyage'
  }, [])

  const hasLinkError = initialAuthCallback.errorCode !== null
  const confirmedLinkType =
    initialAuthCallback.type === 'signup' ||
    initialAuthCallback.type === 'email_change' ||
    initialAuthCallback.type === 'invite'

  const state = hasLinkError ? 'failed' : user && confirmedLinkType ? 'confirmed' : 'pending'

  if (state === 'confirmed') {
    return (
      <section
        aria-label="Email confirmed"
        className="page-glow flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20"
      >
        <Card className="w-full max-w-md border-border/80 bg-card/85 p-6 text-center shadow-md backdrop-blur-sm sm:p-8">
          <div
            aria-hidden="true"
            className="mx-auto flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary"
          >
            <CheckCircle2 className="size-5" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">
            Your email is confirmed
          </h1>
          <p role="status" className="mt-4 text-sm leading-6 text-muted-foreground">
            Your EduIntern Voyage account is ready. Open your dashboard to start with your semester.
          </p>
          <Link to="/dashboard" className={`${buttonVariants({ size: 'lg' })} mt-6 w-full`}>
            Open dashboard
          </Link>
        </Card>
      </section>
    )
  }

  if (state === 'failed') {
    return (
      <section
        aria-label="Confirmation link is not valid"
        className="page-glow flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20"
      >
        <Card
          className="w-full max-w-md border-border/80 bg-card/85 p-6 shadow-md backdrop-blur-sm sm:p-8"
          role="alert"
        >
          <div
            aria-hidden="true"
            className="mx-auto flex size-12 items-center justify-center rounded-lg bg-destructive/10 text-destructive-foreground"
          >
            <TriangleAlert className="size-5" />
          </div>
          <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight text-foreground">
            This confirmation link is not valid
          </h1>
          <p className="mt-3 text-center text-sm leading-6 text-muted-foreground">
            The link may have expired or it was used already. Enter your email address to get a new
            confirmation link.
          </p>
          <div className="mt-6">
            <ResendConfirmationForm />
          </div>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            <Link
              to="/login"
              className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Back to sign in
            </Link>
          </p>
        </Card>
      </section>
    )
  }

  return (
    <section
      aria-label="Email confirmation pending"
      className="page-glow flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20"
    >
      <Card className="w-full max-w-md border-border/80 bg-card/85 p-6 shadow-md backdrop-blur-sm sm:p-8">
        <div
          aria-hidden="true"
          className="mx-auto flex size-12 items-center justify-center rounded-lg bg-secondary text-muted-foreground"
        >
          <MailQuestion className="size-5" />
        </div>
        <h1 className="mt-5 text-center text-2xl font-semibold tracking-tight text-foreground">
          Confirm your email address
        </h1>
        <p className="mt-3 text-center text-sm leading-6 text-muted-foreground">
          Open the confirmation link in your email to activate your account. If the link expired or
          did not arrive, send a new one below.
        </p>
        <div className="mt-6">
          <ResendConfirmationForm />
        </div>
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already confirmed?{' '}
          <Link
            to="/login"
            className="font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </section>
  )
}
