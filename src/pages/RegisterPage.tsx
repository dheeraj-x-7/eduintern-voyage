import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthCard, FieldLabel, PasswordField } from '@/components/auth/AuthCard'
import { ResendConfirmationForm } from '@/components/auth/ResendConfirmationForm'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { authRedirectUrl, AUTH_CONFIRM_PATH } from '@/features/auth/authLinks'
import { returnPathFromState } from '@/features/auth/returnPath'
import { useAuth } from '@/features/auth/useAuth'
import { getAuthErrorMessage } from '@/services/authService'

export function RegisterPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isAwaitingConfirmation, setIsAwaitingConfirmation] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signUp } = useAuth()

  // New students land back on whatever page asked them to sign in.
  const returnTo = returnPathFromState(location.state) ?? '/dashboard'

  useEffect(() => {
    document.title = 'Create Account | EduIntern Voyage'
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    setIsSubmitting(true)

    try {
      const { session } = await signUp(
        name,
        email,
        password,
        authRedirectUrl(AUTH_CONFIRM_PATH),
      )

      if (session) {
        navigate(returnTo, { replace: true })
      } else {
        setIsAwaitingConfirmation(true)
        setSuccessMessage(
          'Your account was created. Check your email to confirm your account before signing in.',
        )
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  // An active session does not need the registration form.
  if (user) {
    return <Navigate to={returnTo} replace />
  }

  return (
    <section aria-label="Create account" className="page-glow flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20">
      <div className="w-full max-w-md space-y-6">
        <AuthCard
          eyebrow="Start your journey"
          title="Create Your EduIntern Voyage Account"
          description="Create an account to access protected learning resources and personalize your learning journey."
          submitLabel="Create Account"
          footerText="Already have an account?"
          footerLinkLabel="Sign in"
          footerLinkTo="/login"
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          errorMessage={errorMessage}
          successMessage={successMessage}
        >
          <div>
            <FieldLabel htmlFor="register-name">Name</FieldLabel>
            <Input
              id="register-name"
              name="name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              autoComplete="name"
              required
              aria-required="true"
              className="mt-2"
            />
          </div>
          <div>
            <FieldLabel htmlFor="register-email">Email</FieldLabel>
            <Input
              id="register-email"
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
          <div>
            <FieldLabel htmlFor="register-password">Password</FieldLabel>
            <PasswordField
              id="register-password"
              name="password"
              value={password}
              onChange={setPassword}
              autoComplete="new-password"
            />
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Choose a password you do not use on another site.
            </p>
          </div>
        </AuthCard>

        {isAwaitingConfirmation && (
          <Card className="border-border/80 bg-card/85 p-6 shadow-md backdrop-blur-sm">
            <h2 className="text-base font-semibold text-foreground">Didn't get the email?</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Send the confirmation email again. Check your spam folder if it does not arrive.
            </p>
            <div className="mt-4">
              <ResendConfirmationForm initialEmail={email.trim()} />
            </div>
          </Card>
        )}
      </div>
    </section>
  )
}
