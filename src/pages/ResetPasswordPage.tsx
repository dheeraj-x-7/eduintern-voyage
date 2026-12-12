import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { FieldLabel, PasswordField } from '@/components/auth/AuthCard'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/useAuth'
import { getAuthErrorMessage, updatePassword } from '@/services/authService'

export function ResetPasswordPage() {
  const { user, passwordRecovery, clearPasswordRecovery, signOut } = useAuth()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isDone, setIsDone] = useState(false)
  const [stayedSignedIn, setStayedSignedIn] = useState(false)

  useEffect(() => {
    document.title =
      isDone || (passwordRecovery && user)
        ? 'Choose a new password | EduIntern Voyage'
        : 'Reset link is not valid | EduIntern Voyage'
  }, [isDone, passwordRecovery, user])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')

    if (password.length < 8) {
      setErrorMessage('Use at least 8 characters for your new password.')
      return
    }

    if (password !== confirmation) {
      setErrorMessage('The two passwords do not match.')
      return
    }

    setIsSubmitting(true)

    try {
      await updatePassword(password)
      clearPasswordRecovery()
      setIsDone(true)

      // End the short-lived recovery session on this device, so the next
      // sign-in proves the new password.
      try {
        await signOut()
      } catch {
        setStayedSignedIn(true)
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Both checks are required: a recovery link must have been seen, and it must
  // have produced a session. A forged `#type=recovery` URL has no session and
  // must never show a form that cannot work.
  if ((!passwordRecovery || !user) && !isDone) {
    return (
      <section
        aria-label="Reset link is not valid"
        className="page-glow flex flex-1 items-center justify-center px-4 py-16"
      >
        <Card
          className="w-full max-w-md border-border/80 bg-card/85 p-6 text-center shadow-md backdrop-blur-sm sm:p-8"
          role="alert"
        >
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            This reset link is not valid
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            The link may have expired, it may have been used already, or it was opened outside the
            password-reset flow. Request a new link to choose a new password.
          </p>
          <Link to="/forgot-password" className={`${buttonVariants({ size: 'lg' })} mt-6 w-full`}>
            Request a new reset link
          </Link>
          <Link
            to="/login"
            className="mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Back to sign in
          </Link>
        </Card>
      </section>
    )
  }

  if (isDone) {
    return (
      <section
        aria-label="Password updated"
        className="page-glow flex flex-1 items-center justify-center px-4 py-16"
      >
        <Card className="w-full max-w-md border-border/80 bg-card/85 p-6 text-center shadow-md backdrop-blur-sm sm:p-8">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Your password was updated
          </h1>
          <p role="status" className="mt-4 text-sm leading-6 text-muted-foreground">
            {stayedSignedIn
              ? 'Your new password is saved. This device is still signed in, so you can continue to your dashboard.'
              : 'Your new password is saved. Sign in with your new password to continue.'}
          </p>
          <Link
            to={stayedSignedIn ? '/dashboard' : '/login'}
            className={`${buttonVariants({ size: 'lg' })} mt-6 w-full`}
          >
            {stayedSignedIn ? 'Open dashboard' : 'Back to sign in'}
          </Link>
        </Card>
      </section>
    )
  }

  return (
    <section
      aria-label="Choose a new password"
      className="page-glow flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20"
    >
      <Card className="w-full max-w-md border-border/80 bg-card/85 p-6 shadow-md backdrop-blur-sm sm:p-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Account recovery</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-foreground">
            Choose a new password
          </h1>
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            Use at least 8 characters. A longer password is safer.
          </p>
        </div>

        <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
          <div>
            <FieldLabel htmlFor="reset-password">New password</FieldLabel>
            <PasswordField
              id="reset-password"
              name="new-password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
            />
          </div>
          <div>
            <FieldLabel htmlFor="reset-confirmation">Confirm new password</FieldLabel>
            <PasswordField
              id="reset-confirmation"
              name="confirm-password"
              value={confirmation}
              onChange={setConfirmation}
              autoComplete="new-password"
            />
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive-foreground"
            >
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            className={`${buttonVariants({ size: 'lg' })} w-full`}
          >
            {isSubmitting ? 'Saving…' : 'Save new password'}
          </button>
        </form>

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
