import type { FormEvent } from 'react'
import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { AuthCard, FieldLabel, PasswordField } from '@/components/auth/AuthCard'
import { Input } from '@/components/ui/input'
import { returnPathFromState } from '@/features/auth/returnPath'
import { useAuth } from '@/features/auth/useAuth'
import { getAuthErrorMessage } from '@/services/authService'

export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate()
  const location = useLocation()
  const { user, signIn } = useAuth()

  // Return the student to the protected material (or page) they asked for.
  const returnTo = returnPathFromState(location.state) ?? '/dashboard'

  useEffect(() => {
    document.title = 'Sign In | EduIntern Voyage'
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setIsSubmitting(true)

    try {
      const { session } = await signIn(email, password)

      if (session) {
        navigate(returnTo, { replace: true })
      } else {
        setErrorMessage('We could not confirm your session. Please try again.')
      }
    } catch (error) {
      setErrorMessage(getAuthErrorMessage(error))
    } finally {
      setIsSubmitting(false)
    }
  }

  // An active session never needs the sign-in form. The validated return path
  // keeps the destination the visitor originally asked for.
  if (user) {
    return <Navigate to={returnTo} replace />
  }

  return (
    <section aria-label="Sign in" className="page-glow flex flex-1 items-center justify-center px-4 py-16 sm:px-6 sm:py-20">
      <AuthCard
        eyebrow="Welcome back"
        title="Sign in to EduIntern Voyage"
        description="Sign in to continue learning and access your protected study resources."
        submitLabel="Sign In"
        footerText="Don't have an account?"
        footerLinkLabel="Create one"
        footerLinkTo="/register"
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        errorMessage={errorMessage}
      >
        <div>
          <FieldLabel htmlFor="login-email">Email</FieldLabel>
          <Input
            id="login-email"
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
          <div className="flex items-center justify-between gap-3">
            <FieldLabel htmlFor="login-password">Password</FieldLabel>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Forgot password?
            </Link>
          </div>
          <PasswordField
            id="login-password"
            name="password"
            value={password}
            onChange={setPassword}
            autoComplete="current-password"
          />
        </div>
      </AuthCard>
    </section>
  )
}
