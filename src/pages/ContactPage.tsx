import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Camera,
  KeyRound,
  Mail,
  MessageSquare,
  Send,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button-variants'
import {
  SOCIAL_PROFILES,
  TEAM_CONTACTS,
  type SocialProfile,
} from '@/features/contact/contactDetails'
import { cn } from '@/lib/utils'

// lucide v1 has no brand icons, so each profile uses a matching line icon.
const socialIcons: Record<SocialProfile['label'], LucideIcon> = {
  Instagram: Camera,
  LinkedIn: Briefcase,
}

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
              Questions about your account, the study material or the platform? Use the links below
              to find the answer on the site, or write to the team member who handles your topic.
              Contact goes to one person, not to a shared company mailbox.
            </p>
          </header>
        </div>
      </section>

      <section
        aria-labelledby="contact-methods-heading"
        className="border-t border-border/70 bg-background-deep"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Helpful links
            </p>
            <h2
              id="contact-methods-heading"
              className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              Help Yourself First
            </h2>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              These pages work on their own. They do not send a message to the team.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:gap-6">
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

          </div>
        </div>
      </section>

      <section
        aria-labelledby="contact-team-heading"
        className="border-t border-border/70 bg-background"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              Direct team contact
            </p>
            <h2
              id="contact-team-heading"
              className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              Write to the Right Person
            </h2>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Choose the member who handles your topic. These are individual team contacts.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:gap-6">
            {TEAM_CONTACTS.map((contact) => (
              <Card
                key={contact.email}
                className="flex h-full flex-col border-primary/30 bg-card p-6 shadow-sm sm:p-7"
              >
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary"
                >
                  <Mail className="size-5" />
                </span>
                <p className="mt-5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  {contact.responsibility}
                </p>
                <h3 className="mt-1 text-lg font-semibold text-foreground">{contact.name}</h3>
                <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">
                  <span className="font-medium text-foreground">Contact for:</span>{' '}
                  {contact.purpose}
                </p>
                <a
                  href={contact.emailHref}
                  className="mt-5 rounded text-sm font-medium break-all text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {contact.email}
                </a>
                <div className="mt-4">
                  <a
                    href={contact.emailHref}
                    className={cn(buttonVariants({ variant: 'outline', size: 'lg' }), 'min-h-11 w-full')}
                  >
                    <Send className="size-4" aria-hidden="true" />
                    Email {contact.name.split(' ')[0]}
                  </a>
                </div>
              </Card>
            ))}
          </div>

          <p className="mx-auto mt-8 max-w-2xl rounded-lg border border-border/70 bg-background-deep/60 p-4 text-center text-sm leading-6 text-muted-foreground">
            EduIntern Voyage does not have a shared official email address yet. The addresses above
            belong to the two team members listed, not to a company mailbox.
          </p>

          <div className="mt-10 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Official profiles
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              {SOCIAL_PROFILES.map((profile) => {
                const Icon = socialIcons[profile.label]

                return (
                  <a
                    key={profile.label}
                    href={profile.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ variant: 'outline', size: 'default' }),
                      'min-h-11 gap-2 px-4',
                    )}
                  >
                    <Icon className="size-4" aria-hidden="true" />
                    {profile.label}
                    <span className="sr-only">(opens in a new tab)</span>
                  </a>
                )
              })}
            </div>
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
