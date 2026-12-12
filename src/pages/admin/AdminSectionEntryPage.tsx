import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  FileStack,
  GraduationCap,
  Layers,
  type LucideIcon,
} from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import { Skeleton } from '@/components/common/skeleton'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { useAsyncData } from '@/hooks/useAsyncData'
import {
  getAdminErrorMessage,
  listAdminPrograms,
  listAdminSemesters,
  listAdminSubjects,
  listAdminUnits,
  listAdminUniversities,
} from '@/services/adminCatalogService'
import { cn } from '@/lib/utils'

export type AdminSectionKey = 'programs' | 'semesters' | 'subjects' | 'units' | 'materials'

type ContextLevel = 'university' | 'program' | 'semester' | 'subject' | 'unit'

interface SectionMeta {
  heading: string
  description: string
  cta: string
  icon: LucideIcon
  levels: ContextLevel[]
}

const SECTION_META: Record<AdminSectionKey, SectionMeta> = {
  programs: {
    heading: 'Programs',
    description: 'Programs belong to one university. Choose a university, then continue to its program manager.',
    cta: 'Open program manager',
    icon: GraduationCap,
    levels: ['university'],
  },
  semesters: {
    heading: 'Semesters',
    description:
      'Semesters belong to one program. Choose a university and program, then continue to the semester manager.',
    cta: 'Open semester manager',
    icon: CalendarDays,
    levels: ['university', 'program'],
  },
  subjects: {
    heading: 'Subjects',
    description: 'Subjects belong to one semester. Choose the full context, then continue to the subject manager.',
    cta: 'Open subject manager',
    icon: BookOpen,
    levels: ['university', 'program', 'semester'],
  },
  units: {
    heading: 'Units',
    description: 'Units belong to one subject. Choose the full context, then continue to the unit manager.',
    cta: 'Open unit manager',
    icon: Layers,
    levels: ['university', 'program', 'semester', 'subject'],
  },
  materials: {
    heading: 'Materials',
    description:
      'Learning materials belong to one unit. Choose the full context, then continue to the material manager.',
    cta: 'Open material manager',
    icon: FileStack,
    levels: ['university', 'program', 'semester', 'subject', 'unit'],
  },
}

const SELECT_CLASS =
  'flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30'

const LEVEL_LABELS: Record<ContextLevel, string> = {
  university: 'University',
  program: 'Program',
  semester: 'Semester',
  subject: 'Subject',
  unit: 'Unit',
}

const EMPTY_HINTS: Record<ContextLevel, string> = {
  university: 'No universities exist yet. Create a university first.',
  program: 'This university has no programs yet. Create one in the program manager.',
  semester: 'This program has no semesters yet. Create one in the semester manager.',
  subject: 'This semester has no subjects yet. Create one in the subject manager.',
  unit: 'This subject has no units yet. Create one in the unit manager.',
}

const LEVEL_ORDER: ContextLevel[] = ['university', 'program', 'semester', 'subject', 'unit']

/**
 * Entry point for the flat admin nav sections (`/admin/programs`,
 * `/admin/semesters`, `/admin/subjects`, `/admin/units`, `/admin/materials`).
 *
 * Those sections only exist inside the academic hierarchy, so this page asks
 * for the branch of the tree the admin means and then hands off to the
 * existing, contextual manager page. Nothing is duplicated: creating, editing,
 * publishing and deleting keep happening in the managers themselves.
 *
 * Selections are derived rather than copied into state: the stored choice is
 * used when it is still a valid child of its parent, otherwise the first
 * available child becomes the effective value.
 */
export function AdminSectionEntryPage({ section }: { section: AdminSectionKey }) {
  const meta = SECTION_META[section]

  const [chosenUniversityId, setChosenUniversityId] = useState('')
  const [chosenProgramId, setChosenProgramId] = useState('')
  const [chosenSemesterId, setChosenSemesterId] = useState('')
  const [chosenSubjectId, setChosenSubjectId] = useState('')
  const [chosenUnitId, setChosenUnitId] = useState('')

  const universitiesQuery = useAsyncData(() => listAdminUniversities(), [])
  const universities = universitiesQuery.data ?? []
  const university = universities.find((item) => item.id === chosenUniversityId) ?? universities[0]
  const universityId = university?.id ?? ''

  const programsQuery = useAsyncData(
    () => (universityId ? listAdminPrograms(universityId) : Promise.resolve([])),
    [universityId],
  )
  const programs = universityId
    ? (programsQuery.data ?? []).filter((item) => item.universityId === universityId)
    : []
  const program = programs.find((item) => item.id === chosenProgramId) ?? programs[0]
  const programId = program?.id ?? ''

  const semestersQuery = useAsyncData(
    () => (programId ? listAdminSemesters(programId) : Promise.resolve([])),
    [programId],
  )
  const semesters = programId ? (semestersQuery.data ?? []).filter((item) => item.programId === programId) : []
  const semester = semesters.find((item) => item.id === chosenSemesterId) ?? semesters[0]
  const semesterId = semester?.id ?? ''

  const subjectsQuery = useAsyncData(
    () => (semesterId ? listAdminSubjects(semesterId) : Promise.resolve([])),
    [semesterId],
  )
  const subjects = semesterId ? (subjectsQuery.data ?? []).filter((item) => item.semesterId === semesterId) : []
  const subject = subjects.find((item) => item.id === chosenSubjectId) ?? subjects[0]
  const subjectId = subject?.id ?? ''

  const unitsQuery = useAsyncData(() => (subjectId ? listAdminUnits(subjectId) : Promise.resolve([])), [subjectId])
  const units = subjectId ? (unitsQuery.data ?? []).filter((item) => item.subjectId === subjectId) : []
  const unit = units.find((item) => item.id === chosenUnitId) ?? units[0]
  const unitId = unit?.id ?? ''

  useEffect(() => {
    document.title = `${meta.heading} · Admin | EduIntern Voyage`
  }, [meta.heading])

  function chooseUniversity(value: string) {
    setChosenUniversityId(value)
    setChosenProgramId('')
    setChosenSemesterId('')
    setChosenSubjectId('')
    setChosenUnitId('')
  }

  function chooseProgram(value: string) {
    setChosenProgramId(value)
    setChosenSemesterId('')
    setChosenSubjectId('')
    setChosenUnitId('')
  }

  function chooseSemester(value: string) {
    setChosenSemesterId(value)
    setChosenSubjectId('')
    setChosenUnitId('')
  }

  function chooseSubject(value: string) {
    setChosenSubjectId(value)
    setChosenUnitId('')
  }

  const optionsByLevel: Record<ContextLevel, { value: string; label: string }[]> = {
    university: universities.map((item) => ({ value: item.id, label: item.name })),
    program: programs.map((item) => ({ value: item.id, label: item.name })),
    semester: semesters.map((item) => ({ value: item.id, label: item.title })),
    subject: subjects.map((item) => ({ value: item.id, label: item.title })),
    unit: units.map((item) => ({ value: item.id, label: item.title })),
  }

  const valuesByLevel: Record<ContextLevel, string> = {
    university: universityId,
    program: programId,
    semester: semesterId,
    subject: subjectId,
    unit: unitId,
  }

  const loadingByLevel: Record<ContextLevel, boolean> = {
    university: universitiesQuery.loading,
    program: programsQuery.loading,
    semester: semestersQuery.loading,
    subject: subjectsQuery.loading,
    unit: unitsQuery.loading,
  }

  const onLevelChange: Record<ContextLevel, (value: string) => void> = {
    university: chooseUniversity,
    program: chooseProgram,
    semester: chooseSemester,
    subject: chooseSubject,
    unit: setChosenUnitId,
  }

  const targetPath = buildManagerPath(section, { universityId, programId, semesterId, subjectId, unitId })
  const chainComplete = meta.levels.every((level) => Boolean(valuesByLevel[level]))

  const failure =
    universitiesQuery.error ??
    programsQuery.error ??
    semestersQuery.error ??
    subjectsQuery.error ??
    unitsQuery.error ??
    null
  const failureMessage = failure ? getAdminErrorMessage(failure) : ''

  function retryAll() {
    universitiesQuery.reload()
    programsQuery.reload()
    semestersQuery.reload()
    subjectsQuery.reload()
    unitsQuery.reload()
  }

  // Show a level once its parent has a value, so the form grows one step at a
  // time instead of showing five disabled selects.
  const visibleLevels = meta.levels.filter(
    (_level, index) => index === 0 || Boolean(valuesByLevel[meta.levels[index - 1]]),
  )
  const nextMissing = LEVEL_ORDER.find((level) => meta.levels.includes(level) && !valuesByLevel[level])

  return (
    <AdminShell>
      <nav aria-label="Breadcrumb" className="mb-6">
        <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
          <li>
            <Link
              to="/admin/universities"
              className="rounded transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Universities
            </Link>
          </li>
          {meta.levels
            .filter((level) => valuesByLevel[level])
            .map((level) => {
              const label = optionsByLevel[level].find((option) => option.value === valuesByLevel[level])?.label
              if (!label) return null
              return (
                <li key={level} className="flex items-center gap-1">
                  <span aria-hidden="true">/</span>
                  <span>{label}</span>
                </li>
              )
            })}
        </ol>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            <meta.icon className="size-6 text-primary" aria-hidden="true" />
            {meta.heading}
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{meta.description}</p>
        </div>
      </div>

      {failure && (
        <div className="mt-6 max-w-2xl rounded-xl border border-destructive/40 bg-destructive/10 p-5" role="alert">
          <p className="text-sm leading-6 text-foreground">
            {failureMessage || 'This part of the catalogue could not be loaded.'}
          </p>
          <button
            type="button"
            onClick={retryAll}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'mt-3')}
          >
            Try again
          </button>
        </div>
      )}

      {universitiesQuery.loading && universities.length === 0 ? (
        <div className="mt-8 max-w-3xl space-y-3" aria-busy="true" aria-label="Loading universities">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-2/3" />
        </div>
      ) : universities.length === 0 ? (
        <Card className="mt-8 max-w-2xl border-border/80 bg-card/80 p-6">
          <p className="text-base font-medium text-foreground">No universities yet</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {meta.heading} are organised under universities, so create a university first.
          </p>
          <Link to="/admin/universities" className={cn(buttonVariants({}), 'mt-4')}>
            Go to universities
          </Link>
        </Card>
      ) : (
        <Card className="mt-8 max-w-3xl border-border/80 bg-card/80 p-5 sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Content context</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {visibleLevels.map((level) => {
              const options = optionsByLevel[level]
              const inputId = `admin-section-${section}-${level}`
              return (
                <div key={level}>
                  <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-foreground">
                    {LEVEL_LABELS[level]}
                  </label>
                  {loadingByLevel[level] && options.length === 0 ? (
                    <Skeleton className="h-10 w-full" />
                  ) : options.length === 0 ? (
                    <p className="rounded-lg border border-border/80 bg-background/60 px-3 py-2 text-sm leading-6 text-muted-foreground">
                      {EMPTY_HINTS[level]}
                    </p>
                  ) : (
                    <select
                      id={inputId}
                      value={valuesByLevel[level]}
                      onChange={(event) => onLevelChange[level](event.target.value)}
                      className={SELECT_CLASS}
                    >
                      {options.map((option) => (
                        <option key={option.value} value={option.value} className="bg-card text-foreground">
                          {option.label}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              )
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-border/60 pt-5">
            {chainComplete ? (
              <Link to={targetPath} className={buttonVariants({})}>
                {meta.cta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            ) : (
              <button type="button" disabled className={buttonVariants({})}>
                {meta.cta}
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            )}
            <p className="text-sm text-muted-foreground">
              {chainComplete
                ? 'Opens the existing manager for this branch of the catalogue.'
                : `Choose a ${LEVEL_LABELS[nextMissing ?? 'university'].toLowerCase()} to continue.`}
            </p>
          </div>
        </Card>
      )}
    </AdminShell>
  )
}

interface ContextSelection {
  universityId: string
  programId: string
  semesterId: string
  subjectId: string
  unitId: string
}

function buildManagerPath(section: AdminSectionKey, selection: ContextSelection): string {
  const base = `/admin/universities/${selection.universityId}`
  if (section === 'programs') return `${base}/programs`
  const program = `${base}/programs/${selection.programId}`
  if (section === 'semesters') return `${program}/semesters`
  const semester = `${program}/semesters/${selection.semesterId}`
  if (section === 'subjects') return `${semester}/subjects`
  const subject = `${semester}/subjects/${selection.subjectId}`
  if (section === 'units') return `${subject}/units`
  return `${subject}/units/${selection.unitId}/materials`
}

export function AdminProgramsEntryPage() {
  return <AdminSectionEntryPage section="programs" />
}

export function AdminSemestersEntryPage() {
  return <AdminSectionEntryPage section="semesters" />
}

export function AdminSubjectsEntryPage() {
  return <AdminSectionEntryPage section="subjects" />
}

export function AdminUnitsEntryPage() {
  return <AdminSectionEntryPage section="units" />
}

export function AdminMaterialsEntryPage() {
  return <AdminSectionEntryPage section="materials" />
}
