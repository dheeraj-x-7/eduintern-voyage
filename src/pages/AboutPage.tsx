import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  Check,
  Compass,
  GraduationCap,
  Lightbulb,
  Target,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Card } from '@/components/ui/card'
import { buttonVariants } from '@/components/ui/button-variants'
import { cn } from '@/lib/utils'

const supportAreas = [
  {
    title: 'Academic learning',
    status: 'Available now',
    description:
      'Your syllabus has a clear order. Open your university, program, semester, subject and unit, then read the notes and watch the videos for each unit.',
    icon: BookOpen,
  },
  {
    title: 'Practical skills',
    status: 'Starting now',
    description:
      'Team-made notes and educational videos explain concepts in a practical way. A wider skills area is planned for a later release.',
    icon: Lightbulb,
  },
  {
    title: 'Experience',
    status: 'Planned',
    description:
      'The internships section is not open yet. It is planned for a later release, with opportunities that you can review before you apply.',
    icon: BriefcaseBusiness,
  },
  {
    title: 'Career preparation',
    status: 'Planned',
    description:
      'Career resources and preparation guides are planned. No career content is published in this release.',
    icon: Target,
  },
]

const currentRelease = [
  'Programs, semesters, subjects and units that the team publishes in the catalogue.',
  'Team-made study notes and educational videos inside the material viewer.',
  'Free student accounts with email confirmation and password recovery.',
  'Materials reserved for registered students stay closed until you sign in.',
]

const plannedNext = [
  'More universities and programs beyond B.Com General.',
  'Courses and internship listings.',
  'Career preparation resources.',
]

export function AboutPage() {
  useEffect(() => {
    document.title = 'About | EduIntern Voyage'
  }, [])

  return (
    <>
      <section aria-labelledby="about-heading" className="bg-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
          <header className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">About</p>
            <h1
              id="about-heading"
              className="mt-4 text-4xl font-semibold leading-[1.1] tracking-tight text-foreground sm:text-5xl"
            >
              Learning, Skills and Opportunity in One Place
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              EduIntern Voyage is a learning platform for students. It brings academic study
              resources, practical skills and career preparation together in one clear place. The
              current release focuses on B.Com General at the University of Madras.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/academics"
                className={cn(buttonVariants({ size: 'lg' }), 'min-h-11 w-full sm:w-auto')}
              >
                Explore Academics
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                to="/contact"
                className={cn(
                  buttonVariants({ variant: 'outline', size: 'lg' }),
                  'min-h-11 w-full sm:w-auto',
                )}
              >
                Contact Us
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </header>
        </div>
      </section>

      <section
        aria-labelledby="about-what-heading"
        className="border-t border-border/70 bg-background-deep"
      >
        <div className="mx-auto grid w-full max-w-7xl items-start gap-12 px-4 py-20 sm:px-6 sm:py-24 lg:grid-cols-[minmax(0,1.1fr)_minmax(20rem,0.9fr)] lg:gap-20 lg:px-8 lg:py-28">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              What it is
            </p>
            <h2
              id="about-what-heading"
              className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              A Clear Path Through Your Syllabus
            </h2>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Study material is often spread across many files, links and messages. EduIntern
              Voyage puts it in one structure that follows your course: university, program,
              semester, subject, unit and material.
            </p>
            <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Each material is a note, a video or a link that the EduIntern Voyage team creates and
              publishes. Students create a free account to open the materials that are reserved for
              registered students.
            </p>
          </div>

          <Card className="relative overflow-hidden border-border/80 bg-card/80 p-6 shadow-md sm:p-8">
            <div
              aria-hidden="true"
              className="absolute right-0 top-0 size-48 rounded-full bg-primary/5 blur-3xl"
            />
            <div className="relative">
              <div className="flex items-start gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
                >
                  <GraduationCap className="size-6" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Current focus
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-foreground">B.Com General</h3>
                  <p className="mt-1 text-sm text-muted-foreground">University of Madras</p>
                </div>
              </div>

              <dl className="mt-7 space-y-4 border-t border-border/70 pt-6">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Study resources
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-foreground">
                    Team-made notes and educational videos
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Structure
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-foreground">
                    Semesters, subjects and units from the syllabus
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    Access
                  </dt>
                  <dd className="mt-1 text-sm leading-6 text-foreground">
                    A free account, with protected materials for signed-in students
                  </dd>
                </div>
              </dl>
            </div>
          </Card>
        </div>
      </section>

      <section
        aria-labelledby="about-mission-heading"
        className="border-t border-border/70 bg-background"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <h2 id="about-mission-heading" className="sr-only">
            Mission and vision
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
            <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm sm:p-8">
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary"
              >
                <Compass className="size-5" />
              </span>
              <h3 className="mt-6 text-xl font-semibold text-foreground">Our mission</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                Make academic learning, practical skills and career preparation easier to reach for
                every student, starting with the syllabus they already study.
              </p>
            </Card>
            <Card className="h-full border-border/80 bg-card/80 p-6 shadow-sm sm:p-8">
              <span
                aria-hidden="true"
                className="flex size-12 items-center justify-center rounded-lg bg-primary/10 text-primary"
              >
                <Target className="size-5" />
              </span>
              <h3 className="mt-6 text-xl font-semibold text-foreground">Our vision</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                One place where a student can understand the syllabus, build useful skills and find
                the next opportunity, without searching across many websites.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-support-heading"
        className="border-t border-border/70 bg-background-deep"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
              How we support students
            </p>
            <h2
              id="about-support-heading"
              className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
            >
              From Learning to the Next Step
            </h2>
            <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              The platform grows in stages. Each stage below says plainly what is open today and
              what is still planned.
            </p>
          </div>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">
            {supportAreas.map((area) => {
              const Icon = area.icon
              const isPlanned = area.status === 'Planned'

              return (
                <Card
                  key={area.title}
                  className="flex h-full flex-col border-border/80 bg-card/80 p-6 shadow-sm transition-[border-color,box-shadow] duration-200 motion-safe:hover:border-primary/40 sm:p-7"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary"
                    >
                      <Icon className="size-5" />
                    </span>
                    <span
                      className={cn(
                        'rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide',
                        isPlanned
                          ? 'border-border/80 bg-secondary/70 text-muted-foreground'
                          : 'border-primary/30 bg-primary/10 text-primary',
                      )}
                    >
                      {area.status}
                    </span>
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-foreground">{area.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{area.description}</p>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-release-heading"
        className="border-t border-border/70 bg-background"
      >
        <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(25rem,1.15fr)] lg:gap-16">
            <div className="max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">
                Where we start
              </p>
              <h2
                id="about-release-heading"
                className="mt-4 text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
              >
                A Small, Honest First Release
              </h2>
              <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                One program with real study material is a better start than a wide catalogue with
                nothing inside it. This release covers B.Com General at the University of Madras,
                and it grows one subject at a time.
              </p>
            </div>

            <div className="space-y-5">
              <Card className="border-border/80 bg-card/80 p-6 shadow-sm sm:p-7">
                <h3 className="text-lg font-semibold text-foreground">
                  University of Madras — B.Com General
                </h3>
                <ul className="mt-4 space-y-3">
                  {currentRelease.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary"
                      >
                        <Check className="size-3" />
                      </span>
                      <span className="text-sm leading-6 text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card className="border-border/80 bg-card/40 p-6 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                  <h3 className="text-base font-semibold text-foreground">Planned next</h3>
                  <span className="rounded-full border border-border/80 bg-secondary/70 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
                    Not yet available
                  </span>
                </div>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">
                  These items are directions, not current features. No date is promised.
                </p>
                <ul className="mt-4 space-y-2">
                  {plannedNext.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
                      <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-primary/60" />
                      {item}
                    </li>
                  ))}
                </ul>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="about-cta-heading"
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
                id="about-cta-heading"
                className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl"
              >
                Start With Your Syllabus
              </h2>
              <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                Open the academic library, or create a free account to keep your materials in one
                place.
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
                  to="/register"
                  className={cn(
                    buttonVariants({ variant: 'outline', size: 'lg' }),
                    'min-h-11 w-full sm:w-auto',
                  )}
                >
                  Create Your Account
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
