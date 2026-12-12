import { useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { FieldLabel } from '@/components/auth/AuthCard'
import { Input } from '@/components/ui/input'
import { authRedirectUrl, AUTH_CONFIRM_PATH } from '@/features/auth/authLinks'
import { resendConfirmationEmail } from '@/services/authService'

const NEUTRAL_MESSAGE =
  'If that address needs confirmation, a new confirmation email is on its way. Check your inbox and spam folder.'

interface ResendConfirmationFormProps {
  initialEmail?: string
}

/**
 * Sends Supabase's signup confirmation email again.
 *
 * The success and error text never say whether the address belongs to an
 * account, and the form is used by both the registration screen and the
 * confirmation landing page.
 */
export function ResendConfirmationForm({ initialEmail = '' }: ResendConfirmationFormProps) {
  const [email, setEmail] = useState(initialEmail)
  const [status, setStatus] = useState<'idle' | 'sent' | 'error'>('idle')
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const trimmedEmail = email.trim()
    if (!trimmedEmail) {
      setStatus('error')
      return
    }

    setIsSubmitting(true)
    setStatus('idle')

    try {
      await resendConfirmationEmail(trimmedEmail, authRedirectUrl(AUTH_CONFIRM_PATH))
      setStatus('sent')
    } catch {
      setStatus('error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="text-left">
      <FieldLabel htmlFor="resend-confirmation-email">Email</FieldLabel>
      <Input
        id="resend-confirmation-email"
        name="email"
        type="email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
        autoComplete="email"
        required
        aria-required="true"
        className="mt-2"
      />

      {status === 'sent' && (
        <p role="status" className="mt-3 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-sm leading-6 text-foreground">
          {NEUTRAL_MESSAGE}
        </p>
      )}

      {status === 'error' && (
        <p role="alert" className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive-foreground">
          We could not resend the email right now. Please try again in a few minutes.
        </p>
      )}

      <Button type="submit" variant="outline" size="sm" className="mt-4" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting ? 'Sending…' : 'Resend confirmation email'}
      </Button>
    </form>
  )
}
