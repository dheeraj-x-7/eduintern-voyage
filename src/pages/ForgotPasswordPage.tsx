import { MailCheck } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { authRedirectUrl, PASSWORD_RESET_PATH } from '@/features/auth/authLinks'
import { getAuthErrorMessage, requestPasswordReset } from '@/services/authService'
import { AuthCard, FieldLabel } from '@/components/auth/AuthCard'
import { Input } from '@/components/ui/input'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'

const NEUTRAL_MESSAGE =
  'If an account exists for that email address, a password reset link is on its way. Check your inbox and spam folder.'

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSent, setIsSent] = useState(false)

  useEffect(() => {
    document.title = 'Reset your password | EduIntern Voyage'
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setErrorMessage('Enter the email address of your account.')
      return
    }

    setIsSubmitting(true)

    try {
      await requestPasswordReset(trimmedEmail, authRedirectUrl(PASSWORD_RESET_PATH))
      setIsSent(true)
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      aria-label="Reset your password"
      className="page-glow flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20"
    >
      {isSent ? (
        <Card className="w-full max-w-md border-border/80 bg-card/85 p-6 text-center shadow-md backdrop-blur-sm sm:p-8">
          <div
            aria-hidden="true"
            className="mx-auto flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary"
          >
            <MailCheck className="size-5" />
          </div>
          <h1 className="mt-5 text-2xl font-semibold tracking-tight text-foreground">Check your email</h1>
          <p role="status" className="mt-4 text-sm leading-6 text-muted-foreground">
            {NEUTRAL_MESSAGE}
          </p>
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            The link expires after a short time. You can request another one if it does not arrive.
          </p>
          <Link to="/login" className={`${buttonVariants({ size: 'lg' })} mt-6 w-full`}>
            Back to sign in
          </Link>
          <button
            type="button"
            onClick={() => setIsSent(false)}
            className="mt-4 text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Use a different email
          </button>
        </Card>
      ) : (
        <AuthCard
          eyebrow="Account recovery"
          title="Reset your password"
          description="Enter the email address of your account. We will send you a link to choose a new password."
          submitLabel="Send reset link"
          footerText="Remembered it?"
          footerLinkLabel="Back to sign in"
          footerLinkTo="/login"
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
        >
          <div>
            <FieldLabel htmlFor="forgot-email">Email</FieldLabel>
            <Input
              id="forgot-email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              required
              aria-required="true"
              className="mt-2"
            />
          </div>
        </AuthCard>
      )}
    </section>
  )
}
