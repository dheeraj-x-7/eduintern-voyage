import {
  ArrowRight,
  BookOpen,
  KeyRound,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button-variants'
import { CONTACT_EMAIL, CONTACT_EMAIL_HREF } from '@/features/contact/contactDetails'
import { cn } from '@/lib/utils'

const messageChecklist = [
  'Your name and the email address on your account.',
  'The page address, copied from the browser bar.',
  'What you expected to happen and what happened instead.',
  'The subject or unit name, if the problem is about study material.',
]

export function ContactPage() {
  useEffect(() => {
    document.title = 'Contact | EduIntern Voyage'
  }, [])

  return (
    <>
      <section aria-labelledby="contact-heading" className="bg-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <header className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Contact</p>
            <div
              aria-hidden="true"
              className="mx-auto mt-6 flex size-12 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-primary"
            >
              <MessageSquare className="size-6" />
            </div>
            <h1
              id="contact-heading"
              className="mt-5 text-4xl font-semibold tracking-tight text-foreground sm:text-5xl"
            >
              Contact EduIntern Voyage
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Questions about your account, the study material or the platform? The links below
              help you find the answer on the site. Direct contact with the team is not available
              yet, because the verified project email address is not set.
            </p>
          </header>
        </div>
      </section>

      <section
        aria-labelledby="contact-methods-heading"
        className="border-t border-border/70 bg-background-deep"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <h2 id="contact-methods-heading" className="sr-only">
            Helpful links
          </h2>

          <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
            <Card className="flex h-full flex-col border-border/80 bg-card/80 p-6 shadow-sm sm:p-7">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary"
              >
                <KeyRound className="size-5" />
              </span>
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Self-service
              </p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Account help</h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                Sign in, confirm your email or choose a new password from the account pages. These
                pages work without a message to the team.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/login"
                  className="rounded text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Sign in
                </Link>
                <Link
                  to="/forgot-password"
                  className="rounded text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Reset your password
                </Link>
              </div>
            </Card>

            <Card className="flex h-full flex-col border-border/80 bg-card/80 p-6 shadow-sm sm:p-7">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary"
              >
                <BookOpen className="size-5" />
              </span>
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                Self-service
              </p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Study material</h3>
              <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                Check the unit page first. It lists every published material for that unit. If a
                material is marked for registered students, sign in to open it.
              </p>
              <div className="mt-5">
                <Link
                  to="/academics"
                  className="rounded text-sm font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  Browse academics
                </Link>
              </div>
            </Card>

            <Card className="flex h-full flex-col border-primary/30 bg-card p-6 shadow-sm sm:p-7">
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary"
              >
                <Mail className="size-5" />
              </span>
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                Direct team contact
              </p>
              <h3 className="mt-1 text-lg font-semibold text-foreground">Email</h3>
              {CONTACT_EMAIL_HREF ? (
                <>
                  <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                    Write to the team for anything that the pages above cannot solve.
                  </p>
                  <p className="mt-5 text-sm font-medium break-all text-foreground">{CONTACT_EMAIL}</p>
                  <div className="mt-4">
                    <a
                      href={CONTACT_EMAIL_HREF}
                      className={cn(buttonVariants({ size: 'lg' }), 'min-h-11 w-full')}
                    >
                      Send an email
                      <Send className="size-4" aria-hidden="true" />
                    </a>
                  </div>
                </>
              ) : (
                <>
                  <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                    Direct contact is not available yet. The verified project email address is not
                    set, so no address or email link is shown here. It will appear on this page once
                    it is confirmed.
                  </p>
                  <p className="mt-5 rounded-lg border border-border/70 bg-background/40 p-3 text-sm leading-6 text-muted-foreground">
                    Until then, use the self-service links on this page. They do not send a message
                    to the team.
                  </p>
                </>
              )}
            </Card>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact-message-heading"
        className="border-t border-border/70 bg-background"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(24rem,1.1fr)] lg:gap-16">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Before you write
              </p>
              <h2
                id="contact-message-heading"
                className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
              >
                Help Us Find the Problem
              </h2>
              <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                A short message with the right details saves a long exchange. There is no contact
                form on this site: a form would need a mail service that the project does not use
                yet.
              </p>
            </div>

            <Card className="border-border/80 bg-card/80 p-6 shadow-sm sm:p-7">
              <h3 className="text-base font-semibold text-foreground">Include these details</h3>
              <ul className="mt-4 space-y-3">
                {messageChecklist.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/60"
                    />
                    <span className="text-sm leading-6 text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-5 border-t border-border/70 pt-5 text-sm leading-6 text-muted-foreground">
                Never send your password. The team will not ask for it.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact-cta-heading"
        className="border-t border-border/70 bg-background-deep"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <Card className="relative isolate overflow-hidden border-border/80 bg-card/80 px-6 py-12 text-center shadow-md sm:px-10 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 -z-10 size-72 -translate-x-1/2 rounded-full bg-primary/5 blur-3xl"
            />
            <div className="relative mx-auto max-w-2xl">
              <h2
                id="contact-cta-heading"
                className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
              >
                Keep Learning
              </h2>
              <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Open your academic library, or read more about the platform and its current focus.
              </p>
              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  to="/academics"
                  className={cn(buttonVariants({ size: 'lg' }), 'min-h-11 w-full sm:w-auto')}
                >
                  Explore Academics
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/about"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'min-h-11 w-full sm:w-auto',
                  )}
                >
                  About EduIntern Voyage
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </section>
    </>
  )
}
