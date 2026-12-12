import { ArrowRight, BookOpen, GraduationCap, LogOut, RefreshCcw, ShieldCheck, User } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Skeleton } from '@/components/common/skeleton'
import { Card } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button-variants'
import { useAuth } from '@/features/auth/useAuth'
import { useProfile } from '@/features/auth/useProfile'
import { useAsyncData } from '@/hooks/useAsyncData'
import { cn } from '@/lib/utils'
import { getCatalogErrorMessage, getLearningEntryPoints } from '@/services/catalogService'
import { programPath, semesterPath } from '@/routes/academicPaths'
import { updateCurrentProfileName } from '@/services/profileService'
import type { UserAccountProfile } from '@/types/academic'
import { Input } from '@/components/ui/input'

function displayName(profileName: string | undefined, metadata: Record<string, unknown> | undefined): string | undefined {
  const trimmedProfile = profileName?.trim()
  if (trimmedProfile) return trimmedProfile

  const metaName = metadata?.name
  return typeof metaName === 'string' && metaName.trim().length > 0 ? metaName.trim() : undefined
}

interface ProfileNameFormProps {
  profile: UserAccountProfile
  onSaved: (name: string) => void
}

function ProfileNameForm({ profile, onSaved }: ProfileNameFormProps) {
  const [value, setValue] = useState(profile.name)
  const [isSaving, setIsSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  // Derived-state reset during render: a profile reload with a different name
  // (for example after another device changed it) refreshes the input.
  const [lastProfileName, setLastProfileName] = useState(profile.name)
  if (lastProfileName !== profile.name) {
    setLastProfileName(profile.name)
    setValue(profile.name)
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    const trimmed = value.trim().replace(/\s+/g, ' ')
    if (!trimmed) {
      setErrorMessage('Enter the name you want to show on your account.')
      return
    }
    if (trimmed.length > 80) {
      setErrorMessage('Use 80 characters or fewer.')
      return
    }

    setIsSaving(true)

    try {
      const updated = await updateCurrentProfileName(profile.id, trimmed)

      if (!updated) {
        setErrorMessage('Your profile record is missing, so the name could not be saved.')
        return
      }

      setValue(updated.name)
      setSuccessMessage('Your name was saved.')
      onSaved(updated.name)
    } catch {
      setErrorMessage('We could not save your name. Please try again.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 border-t border-border/70 pt-6">
      <label htmlFor="profile-name" className="text-sm font-medium text-foreground">
        Display name
      </label>
      <p className="mt-1 text-xs leading-5 text-muted-foreground">
        This name appears on your dashboard. Your email and account role cannot be edited here.
      </p>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row">
        <Input
          id="profile-name"
          name="name"
          type="text"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="name"
          maxLength={80}
          required
          aria-required="true"
          aria-describedby="profile-name-help"
        />
        <button
          type="submit"
          disabled={isSaving}
          aria-busy={isSaving}
          className={cn(buttonVariants({ variant: 'outline' }), 'shrink-0')}
        >
          {isSaving ? 'Saving\u2026' : 'Save name'}
        </button>
      </div>
      <span id="profile-name-help" className="sr-only">
        At least one character and at most 80 characters.
      </span>
      {errorMessage && (
        <p role="alert" className="mt-3 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive-foreground">
          {errorMessage}
        </p>
      )}
      {successMessage && (
        <p role="status" className="mt-3 text-sm font-medium text-primary">
          {successMessage}
        </p>
      )}
    </form>
  )
}

export function DashboardPage() {
  const { user, signOut } = useAuth()
  const { profile, loading: profileLoading, error: profileError, reload: reloadProfile } = useProfile()
  const catalogue = useAsyncData(() => getLearningEntryPoints(), [])
  const navigate = useNavigate()
  const [signOutError, setSignOutError] = useState('')
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [savedName, setSavedName] = useState('')

  const name = savedName || displayName(profile?.name, user?.user_metadata)
  const email = user?.email
  const isAdmin = profile?.role === 'admin'

  useEffect(() => {
    document.title = 'Dashboard | EduIntern Voyage'
  }, [])

  async function handleSignOut(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSignOutError('')
    setIsSigningOut(true)

    try {
      await signOut()
      navigate('/')
    } catch {
      setSignOutError('We could not sign you out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <section aria-labelledby="dashboard-heading" className="bg-background">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <header className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Student dashboard</p>
          <div className="mt-6 flex items-start gap-4">
            <div aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <User className="size-6" />
            </div>
            <div>
              <h1 id="dashboard-heading" className="text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
                {name ? `Welcome, ${name}` : 'Welcome'}
              </h1>
              <p className="mt-2 text-base font-medium text-primary">Pick up your learning where you left off</p>
            </div>
          </div>
        </header>

        <section aria-labelledby="continue-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2 id="continue-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Continue learning
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Open the academic catalogue straight into a semester. Every link below is a published record from
              your course.
            </p>
          </div>

          {catalogue.loading ? (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <Skeleton key={index} className="h-28 w-full" />
              ))}
            </div>
          ) : catalogue.error ? (
            <div className="mt-8 max-w-2xl rounded-xl border border-border/80 bg-card/70 p-8 text-center" role="alert">
              <p className="text-base font-medium text-foreground">We could not load your catalogue</p>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{getCatalogErrorMessage(catalogue.error)}</p>
              <button
                type="button"
                onClick={catalogue.reload}
                className="mt-6 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <RefreshCcw className="size-4" aria-hidden="true" />
                Try again
              </button>
            </div>
          ) : !catalogue.data ? (
            <div role="status" className="mt-8 max-w-xl rounded-xl border border-border/80 bg-card/70 p-8 shadow-sm">
              <p className="text-lg font-semibold text-foreground">No published courses yet</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">
                Your catalogue will appear here as soon as a published program and semester exist.
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              <Card className="border-border/80 bg-card/80 p-6 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div aria-hidden="true" className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <GraduationCap className="size-5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                        {catalogue.data.universityName}
                      </p>
                      <h3 className="mt-1 text-xl font-semibold text-foreground">{catalogue.data.programName}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {catalogue.data.semesters.length}{' '}
                        {catalogue.data.semesters.length === 1 ? 'published semester' : 'published semesters'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={programPath(catalogue.data.universitySlug, catalogue.data.programSlug)}
                    className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'shrink-0')}
                  >
                    Open program
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </Card>

              {catalogue.data.semesters.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {catalogue.data.semesters.map((semester) => (
                    <Link
                      key={semester.id}
                      to={
                        catalogue.data
                          ? semesterPath(catalogue.data.universitySlug, catalogue.data.programSlug, semester.slug)
                          : '/academics'
                      }
                      aria-label={`Open ${semester.title}`}
                      className="group rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    >
                      <Card className="h-full border-border/80 bg-card/80 p-5 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:border-primary/40 motion-safe:group-hover:shadow-md">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <BookOpen className="size-5" aria-hidden="true" />
                          </div>
                          <ArrowRight
                            className="mt-1 size-4 text-muted-foreground transition-colors motion-safe:group-hover:text-primary"
                            aria-hidden="true"
                          />
                        </div>
                        <h3 className="mt-4 text-base font-semibold text-foreground">{semester.title}</h3>
                        <p className="mt-1 text-sm text-muted-foreground">View subjects</p>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <div role="status" className="max-w-xl rounded-xl border border-border/80 bg-card/70 p-6">
                  <p className="text-base font-semibold text-foreground">No published semesters yet</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Semesters will appear here once the course content is published.
                  </p>
                </div>
              )}
            </div>
          )}
        </section>

        {isAdmin && (
          <section aria-labelledby="admin-heading" className="mt-16 sm:mt-20">
            <div className="max-w-2xl">
              <h2 id="admin-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                Administration
              </h2>
              <p className="mt-3 text-base leading-7 text-muted-foreground">
                Your account has the administrator role.
              </p>
            </div>
            <Link
              to="/admin"
              aria-label="Open the admin console"
              className="group mt-8 block max-w-xl rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              <Card className="border-border/80 bg-card/80 p-6 shadow-sm transition-[border-color,box-shadow,transform] duration-200 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:border-primary/40 motion-safe:group-hover:shadow-md">
                <div className="flex items-center gap-4">
                  <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <ShieldCheck className="size-5" aria-hidden="true" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-foreground">Admin console</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Manage universities, programs, semesters, subjects, units and materials.
                    </p>
                  </div>
                  <ArrowRight className="size-4 text-muted-foreground transition-colors motion-safe:group-hover:text-primary" aria-hidden="true" />
                </div>
              </Card>
            </Link>
          </section>
        )}

        <section aria-labelledby="profile-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2 id="profile-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Account summary
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Basic account details linked to your EduIntern Voyage profile.
            </p>
          </div>
          <Card className="mt-8 max-w-2xl border-border/80 bg-card/80 p-6 shadow-sm sm:p-8">
            {profileLoading ? (
              <div className="space-y-5" role="status" aria-label="Loading your account details">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            ) : profileError ? (
              <div role="alert" className="text-center">
                <p className="text-base font-medium text-foreground">
                  We could not load your account details
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Your profile could not be checked, so your account role is not shown. Please try again.
                </p>
                <button
                  type="button"
                  onClick={reloadProfile}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <RefreshCcw className="size-4" aria-hidden="true" />
                  Try again
                </button>
              </div>
            ) : !profile ? (
              <div role="alert" className="text-center">
                <p className="text-base font-medium text-foreground">Your profile record is missing</p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Your account exists, but it has no profile row. Your name and account role cannot be
                  shown until an administrator creates it.
                </p>
                <button
                  type="button"
                  onClick={reloadProfile}
                  className="mt-5 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  <RefreshCcw className="size-4" aria-hidden="true" />
                  Check again
                </button>
              </div>
            ) : (
              <>
                <dl className="space-y-4">
                  <div className="grid grid-cols-[minmax(6rem,auto)_1fr] items-baseline gap-x-6">
                    <dt className="text-sm font-medium text-muted-foreground">Name</dt>
                    <dd className="text-sm font-medium text-foreground sm:text-base">{name ?? 'Not provided'}</dd>
                  </div>
                  <div className="grid grid-cols-[minmax(6rem,auto)_1fr] items-baseline gap-x-6">
                    <dt className="text-sm font-medium text-muted-foreground">Email</dt>
                    <dd className="break-all text-sm font-medium text-foreground sm:text-base">{email ?? 'Not provided'}</dd>
                  </div>
                  <div className="grid grid-cols-[minmax(6rem,auto)_1fr] items-baseline gap-x-6">
                    <dt className="text-sm font-medium text-muted-foreground">Account</dt>
                    <dd className="text-sm font-medium text-foreground sm:text-base">
                      {profile.role === 'admin' ? 'Administrator' : 'Student'}
                    </dd>
                  </div>
                </dl>
                {user && <ProfileNameForm profile={profile} onSaved={setSavedName} />}
              </>
            )}
          </Card>
        </section>

        <section aria-labelledby="account-settings-heading" className="mt-16 sm:mt-20">
          <div className="max-w-2xl">
            <h2 id="account-settings-heading" className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
              Account settings
            </h2>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              Change your display name above, or end your session on this device.
            </p>
          </div>
          <Card className="mt-8 max-w-2xl border-border/80 bg-card/80 p-6 shadow-sm sm:p-8">
            <form onSubmit={handleSignOut}>
              <h3 className="text-lg font-semibold text-foreground">Sign out</h3>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">End your current session on this device.</p>
              {signOutError && (
                <p role="alert" className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive-foreground">
                  {signOutError}
                </p>
              )}
              <button
                type="submit"
                disabled={isSigningOut}
                aria-busy={isSigningOut}
                className={cn(buttonVariants({ variant: 'outline' }), 'mt-6')}
              >
                <LogOut className="size-4" aria-hidden="true" />
                {isSigningOut ? 'Signing out...' : 'Sign out'}
              </button>
            </form>
          </Card>
        </section>
      </div>
    </section>
  )
}
