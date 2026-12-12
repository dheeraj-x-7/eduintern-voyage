import type { PostgrestError } from '@supabase/supabase-js'
import { getSupabaseClient } from '@/lib/supabase'
import {
  PROTECTED_MATERIALS_BUCKET,
  type LearningMaterial,
  type LearningMaterialAccess,
  type LearningMaterialKind,
  type LearningMaterialSource,
  type Program,
  type Semester,
  type Subject,
  type Unit,
  type University,
} from '@/types/academic'

// ---------------------------------------------------------------------------
// Raw database rows (snake_case) — mapped to the app's camelCase types below.
// ---------------------------------------------------------------------------
interface DbStatusRow {
  id: string
  slug: string
  name?: string
  title?: string
  description?: string
  position?: number
  status: string
  university_id?: string
  program_id?: string
  semester_id?: string
  subject_id?: string
}

interface DbLearningMaterialRow extends Record<string, unknown> {
  id: string
  unit_id: string
  slug: string
  title: string
  description: string | null
  label: string | null
  kind: string
  source_type: string
  /** Not selectable by students: it is resolved through material_link_url(). */
  url?: string | null
  access_level: string
  position: number
  status: string
}

export class CatalogNotConfiguredError extends Error {
  constructor() {
    super('Academic content is not configured yet.')
    this.name = 'CatalogNotConfiguredError'
  }
}

/**
 * User-facing copy for a failed read.
 *
 * Raw PostgREST/Supabase messages are never shown to students: they can expose
 * table names, policy details and query text. Only the two situations the owner
 * can act on are described specifically; everything else gets a plain retry
 * message.
 */
export function getCatalogErrorMessage(error: unknown): string {
  if (error instanceof CatalogNotConfiguredError) {
    return 'Academic content is not set up yet. The database migrations still need to be applied by the site owner.'
  }

  if (error && typeof error === 'object' && 'code' in error) {
    const pgError = error as PostgrestError
    if (
      pgError.code === '42P01' ||
      pgError.code === '42883' ||
      pgError.code === 'PGRST205' ||
      pgError.code === 'PGRST202' ||
      /could not find the table/i.test(pgError.message)
    ) {
      return 'Learning materials are being updated by the site owner. Please try again later.'
    }
  }

  if (error instanceof TypeError && /fetch|network/i.test(error.message)) {
    return 'We could not reach the content service. Check your connection and try again.'
  }

  return 'We could not load this content right now. Please try again in a moment.'
}

// ---------------------------------------------------------------------------
// Mappers
// ---------------------------------------------------------------------------
function mapStatus(row: DbStatusRow): Pick<Program, 'status'>['status'] {
  return row.status === 'published' ? 'published' : 'draft'
}

export function mapLearningMaterial(row: DbLearningMaterialRow): LearningMaterial {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    kind: row.kind as LearningMaterialKind,
    sourceType: row.source_type as LearningMaterialSource,
    accessLevel: row.access_level as LearningMaterialAccess,
    url: typeof row.url === 'string' && row.url !== '' ? row.url : undefined,
    label: row.label ?? undefined,
    description: row.description ?? undefined,
    position: row.position,
    status: mapStatus({ status: row.status, id: row.id, slug: row.slug }),
    unitId: row.unit_id,
  }
}

function mapCatalogEntity<T extends DbStatusRow>(row: T): Omit<T, keyof DbStatusRow> & { status: Program['status'] } {
  return {
    ...row,
    position: row.position ?? 0,
    description: row.description ?? undefined,
    status: mapStatus(row),
  } as Omit<T, keyof DbStatusRow> & { status: Program['status'] }
}

function handleSupabaseError(error: PostgrestError | null): void {
  if (error) throw error
}

/**
 * Counts published children for many parents in one request.
 *
 * A single filtered read returns only the foreign key of each published row,
 * so a listing costs one extra request instead of one per card. Rows are
 * counted here because the catalogue is small and the anon/authenticated
 * policies already expose published rows. No URL or storage column is read.
 */
async function countPublishedByParent(
  table: 'units' | 'learning_materials',
  foreignKey: 'subject_id' | 'unit_id',
  parentIds: string[],
): Promise<Map<string, number>> {
  const counts = new Map<string, number>()
  if (parentIds.length === 0) return counts

  const client = getSupabaseClient()
  const { data, error } = await client
    .from(table)
    .select(foreignKey)
    .in(foreignKey, parentIds)
    .eq('status', 'published')

  handleSupabaseError(error)

  for (const row of data ?? []) {
    const parentId = (row as Record<string, string>)[foreignKey]
    if (typeof parentId !== 'string') continue
    counts.set(parentId, (counts.get(parentId) ?? 0) + 1)
  }

  return counts
}

// ---------------------------------------------------------------------------
// Reads
// ---------------------------------------------------------------------------

/** Every published university, ordered by name. No university is privileged. */
export async function listUniversities(): Promise<University[]> {
  const client = getSupabaseClient()

  const { data, error } = await client
    .from('universities')
    .select('id, slug, name, status')
    .eq('status', 'published')
    .order('name')

  handleSupabaseError(error)

  return (data ?? []).map((university) => ({
    id: university.id,
    slug: university.slug,
    name: university.name,
    status: mapStatus(university as DbStatusRow),
  })) as University[]
}

/**
 * One published university with its published programs.
 *
 * Program slugs are unique per university (unique (university_id, slug)), so
 * two universities may legitimately share a program slug. The university slug
 * is therefore always part of the read.
 */
export async function getUniversityWithPrograms(universitySlug: string): Promise<University | null> {
  const client = getSupabaseClient()

  const { data: universities, error: universityError } = await client
    .from('universities')
    .select('id, slug, name, status')
    .eq('slug', universitySlug)
    .eq('status', 'published')
    .limit(1)

  handleSupabaseError(universityError)

  const university = universities?.[0]
  if (!university) return null

  const { data: programs, error: programError } = await client
    .from('programs')
    .select('id, slug, name, status, university_id')
    .eq('university_id', university.id)
    .eq('status', 'published')
    .order('name')

  handleSupabaseError(programError)

  return {
    id: university.id,
    slug: university.slug,
    name: university.name,
    status: mapStatus(university as DbStatusRow),
    programs: (programs ?? []).map((program) => mapCatalogEntity(program as DbStatusRow)) as Program[],
  }
}

interface ProgramContext {
  program: Program
  university: { id: string; slug: string; name: string }
}

/** PostgREST returns a to-one embedded row as an object; accept an array too. */
function firstEmbedded<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null
  return value ?? null
}

/**
 * A published program that belongs to the given university.
 *
 * The university is read in the same request as the program (embedded
 * resource), so ancestry validation costs one read instead of two sequential
 * ones. Only catalogue columns are selected; no material data is involved.
 */
async function loadProgramContext(
  universitySlug: string,
  programSlug: string,
): Promise<ProgramContext | null> {
  const client = getSupabaseClient()

  const { data, error } = await client
    .from('programs')
    .select('id, slug, name, university_id, status, universities!inner(id, slug, name)')
    .eq('slug', programSlug)
    .eq('status', 'published')
    .eq('universities.slug', universitySlug)
    .limit(1)

  handleSupabaseError(error)

  const row = data?.[0]
  if (!row) return null

  const university = firstEmbedded(
    (row as { universities?: { id: string; slug: string; name: string } | { id: string; slug: string; name: string }[] }).universities,
  )
  if (!university) return null

  return {
    program: {
      id: row.id,
      slug: row.slug,
      name: row.name,
      universityId: row.university_id,
      status: mapStatus(row as DbStatusRow),
    },
    university: { id: university.id, slug: university.slug, name: university.name },
  }
}

export interface ProgramWithSemesters extends Program {
  /** Ancestry of the program, so pages can show the real university name. */
  university: { id: string; slug: string; name: string }
  semesters: Semester[]
}

/** A published program with its published semesters and its university. */
export async function getProgramWithSemesters(
  universitySlug: string,
  programSlug: string,
): Promise<ProgramWithSemesters | null> {
  const context = await loadProgramContext(universitySlug, programSlug)
  if (!context) return null

  const client = getSupabaseClient()
  const { data: semesters, error: semesterError } = await client
    .from('semesters')
    .select('id, slug, title, position, status, program_id')
    .eq('program_id', context.program.id)
    .eq('status', 'published')
    .order('position')

  handleSupabaseError(semesterError)

  return {
    ...context.program,
    university: context.university,
    semesters: (semesters ?? []).map((semester) => mapCatalogEntity(semester as unknown as DbStatusRow)) as unknown as Semester[],
  }
}

interface SemesterContext {
  university: { id: string; slug: string; name: string }
  program: { id: string; slug: string; name: string }
  semester: Semester
  subjects: Subject[]
}

/** A published semester with its published subjects. */
export async function getSemesterWithSubjects(
  universitySlug: string,
  programSlug: string,
  semesterSlug: string,
): Promise<SemesterContext | null> {
  const context = await loadSemesterContext(universitySlug, programSlug, semesterSlug)
  if (!context || context.subjects.length === 0) return context

  const unitCounts = await countPublishedByParent('units', 'subject_id', context.subjects.map((subject) => subject.id))

  return {
    ...context,
    subjects: context.subjects.map((subject) => ({
      ...subject,
      unitCount: unitCounts.get(subject.id) ?? 0,
    })),
  }
}

/**
 * Semester context without per-subject counts.
 *
 * The whole ancestry chain (university → program → semester) is validated in
 * one request: the semester query embeds the published program and its
 * university and filters by their slugs. This replaces the previous sequence
 * (programs → universities → semesters → universities again).
 */
async function loadSemesterContext(
  universitySlug: string,
  programSlug: string,
  semesterSlug: string,
): Promise<SemesterContext | null> {
  const client = getSupabaseClient()

  const { data, error } = await client
    .from('semesters')
    .select(
      'id, slug, title, position, status, program_id, programs!inner(id, slug, name, university_id, status, universities!inner(id, slug, name))',
    )
    .eq('slug', semesterSlug)
    .eq('status', 'published')
    .eq('programs.slug', programSlug)
    .eq('programs.status', 'published')
    .eq('programs.universities.slug', universitySlug)
    .limit(1)

  handleSupabaseError(error)

  const row = data?.[0]
  if (!row) return null

  type EmbeddedProgram = {
    id: string
    slug: string
    name: string
    university_id: string
    universities?: { id: string; slug: string; name: string } | { id: string; slug: string; name: string }[]
  }

  const programRow = firstEmbedded((row as { programs?: EmbeddedProgram | EmbeddedProgram[] }).programs)
  const university = programRow ? firstEmbedded(programRow.universities) : null
  if (!programRow || !university) return null

  const { data: subjects, error: subjectError } = await client
    .from('subjects')
    .select('id, slug, title, description, position, status, semester_id')
    .eq('semester_id', row.id)
    .eq('status', 'published')
    .order('position')

  handleSupabaseError(subjectError)

  return {
    university: { id: university.id, slug: university.slug, name: university.name },
    program: { id: programRow.id, slug: programRow.slug, name: programRow.name },
    semester: {
      id: row.id,
      slug: row.slug,
      title: row.title,
      programId: programRow.id,
      position: row.position ?? 0,
      status: mapStatus(row as DbStatusRow),
    },
    subjects: (subjects ?? []).map((subject) => ({
      ...mapCatalogEntity(subject as unknown as DbStatusRow),
      semesterId: row.id,
    })) as unknown as Subject[],
  }
}

interface SubjectContext {
  university: { slug: string; name: string }
  program: { slug: string; name: string }
  semester: Semester
  subject: Subject
  units: Unit[]
}

interface SubjectWithUnitsOptions {
  /**
   * Read the published-material count of every unit. The subject listing shows
   * these counts, so it is on by default; callers that only need one unit's
   * materials (unit and viewer pages) turn it off to save a request.
   */
  withMaterialCounts?: boolean
}

/** A published subject with its published units. */
export async function getSubjectWithUnits(
  universitySlug: string,
  programSlug: string,
  semesterSlug: string,
  subjectSlug: string,
  options: SubjectWithUnitsOptions = {},
): Promise<SubjectContext | null> {
  const context = await loadSemesterContext(universitySlug, programSlug, semesterSlug)
  if (!context) return null

  const subject = context.subjects.find((item) => item.slug === subjectSlug)
  if (!subject) return null

  const client = getSupabaseClient()
  const { data: units, error: unitError } = await client
    .from('units')
    .select('id, slug, title, position, status, subject_id')
    .eq('subject_id', subject.id)
    .eq('status', 'published')
    .order('position')

  handleSupabaseError(unitError)

  const unitRows = (units ?? []).map((unit) => ({
    ...mapCatalogEntity(unit as unknown as DbStatusRow),
    subjectId: subject.id,
  })) as unknown as Unit[]

  const materialCounts =
    options.withMaterialCounts === false
      ? null
      : await countPublishedByParent('learning_materials', 'unit_id', unitRows.map((unit) => unit.id))

  return {
    university: { slug: context.university.slug, name: context.university.name },
    program: { slug: context.program.slug, name: context.program.name },
    semester: context.semester,
    // The units just loaded are exactly this subject's published units.
    subject: { ...subject, unitCount: unitRows.length },
    units: materialCounts
      ? unitRows.map((unit) => ({ ...unit, materialCount: materialCounts.get(unit.id) ?? 0 }))
      : unitRows,
  }
}

interface UnitContext {
  university: { slug: string; name: string }
  program: { slug: string; name: string }
  semester: { slug: string; title: string }
  subject: Subject
  unit: Unit
  /** Every published unit of the subject, ordered by position. */
  units: Unit[]
  learningMaterials: LearningMaterial[]
}

/** A published unit with its published learning materials. */
export async function getUnitWithMaterials(
  universitySlug: string,
  programSlug: string,
  semesterSlug: string,
  subjectSlug: string,
  unitSlug: string,
): Promise<UnitContext | null> {
  // The unit page shows the current unit's materials and its siblings, so the
  // per-unit material counts used by the subject listing are not needed here.
  const context = await getSubjectWithUnits(universitySlug, programSlug, semesterSlug, subjectSlug, {
    withMaterialCounts: false,
  })
  if (!context) return null

  const unit = context.units.find((item) => item.slug === unitSlug)
  if (!unit) return null

  const client = getSupabaseClient()
  const { data: materials, error: materialError } = await client
    .from('learning_materials')
    // `url` is intentionally absent: external destinations are resolved by an
    // access-checked function so registered-only links are never delivered to
    // anonymous callers (migration 0005).
    .select('id, unit_id, slug, title, description, label, kind, source_type, access_level, position, status')
    .eq('unit_id', unit.id)
    .eq('status', 'published')
    .order('position')

  handleSupabaseError(materialError)

  return {
    university: { slug: context.university.slug, name: context.university.name },
    program: { slug: context.program.slug, name: context.program.name },
    semester: { slug: context.semester.slug, title: context.semester.title },
    subject: context.subject,
    unit,
    // The sibling list was already loaded and ordered by the subject read, so
    // previous/next navigation needs no extra request.
    units: context.units,
    learningMaterials: (materials ?? []).map((row) => mapLearningMaterial(row as DbLearningMaterialRow)),
  }
}

/**
 * Short-lived signed URL for a stored protected file. Reading the file is
 * authorized by Storage RLS based on the material's access level; this simply
 * asks Storage for the time-limited link.
 */
export async function createProtectedFileUrl(storagePath: string, expiresIn = 300): Promise<string> {
  const client = getSupabaseClient()
  const { data, error } = await client.storage
    .from(PROTECTED_MATERIALS_BUCKET)
    .createSignedUrl(storagePath, expiresIn)

  if (error) throw error

  return data.signedUrl
}

/**
 * Resolves the destination of a link material through the access-checked
 * database function. Returns null when the caller may not follow the link
 * (anonymous on registered material, students on premium material, drafts, or
 * a published material inside an unpublished parent).
 */
export async function getMaterialLinkUrl(material: {
  id: string
  accessLevel: LearningMaterialAccess
}): Promise<string | null> {
  const client = getSupabaseClient()
  const { data, error } = await client.rpc('material_link_url', { p_material_id: material.id })

  if (error) {
    // Transitional bridge: a database that has not applied migration 0005 yet
    // has no resolver function. Public destinations are not secret and are
    // still readable there, so public playback keeps working until the owner
    // runs the migration. Registered and premium material never takes this
    // path. Safe to delete once 0005 is applied everywhere.
    if (
      (error.code === '42883' || error.code === 'PGRST202') &&
      material.accessLevel === 'public'
    ) {
      const legacy = await client.from('learning_materials').select('url').eq('id', material.id).maybeSingle()

      handleSupabaseError(legacy.error)

      const legacyUrl = (legacy.data as { url?: string | null } | null)?.url
      return typeof legacyUrl === 'string' && legacyUrl !== '' ? legacyUrl : null
    }

    throw error
  }

  return typeof data === 'string' && data !== '' ? data : null
}

/**
 * Resolves the storage path of an uploaded material through the access-checked
 * database function. Returns null when the caller is not allowed to view the
 * file (anonymous on registered materials, or premium in V1).
 */
export async function getMaterialStoragePath(materialId: string): Promise<string | null> {
  const client = getSupabaseClient()
  const { data, error } = await client.rpc('material_storage_path', { p_material_id: materialId })

  handleSupabaseError(error)

  return (data as string | null) ?? null
}

// ---------------------------------------------------------------------------
// Student dashboard entry points
// ---------------------------------------------------------------------------
export interface LearningEntryPoints {
  universityName: string
  universitySlug: string
  programName: string
  programSlug: string
  semesters: { id: string; slug: string; title: string; position: number }[]
}

/**
 * The first published program together with its published semesters.
 * Built only from real catalogue records — nothing here is derived from user
 * activity, so the dashboard cannot imply progress that does not exist.
 *
 * Rule: the alphabetically first published university and its first published
 * program, in name order.
 */
export async function getLearningEntryPoints(): Promise<LearningEntryPoints | null> {
  const universities = await listUniversities()
  const university = universities[0]
  if (!university) return null

  const detail = await getUniversityWithPrograms(university.slug)
  const program = detail?.programs?.[0]

  if (!detail || !program) return null

  const programDetail = await getProgramWithSemesters(detail.slug, program.slug)
  const semesters = (programDetail?.semesters ?? []).map((semester) => ({
    id: semester.id,
    slug: semester.slug,
    title: semester.title,
    position: semester.position,
  }))

  return {
    universityName: detail.name,
    universitySlug: detail.slug,
    programName: program.name,
    programSlug: program.slug,
    semesters,
  }
}

// ---------------------------------------------------------------------------
// Legacy URL resolution
// ---------------------------------------------------------------------------
export interface ProgramLocator {
  university: { slug: string; name: string }
  program: { slug: string; name: string }
}

/**
 * Every published program that has the given slug, across all universities.
 *
 * Used only to resolve links written before the university slug was part of
 * academic URLs. One result means a safe redirect; more than one means the
 * visitor must choose their university, never a guess.
 */
export async function findPublishedProgramsBySlug(programSlug: string): Promise<ProgramLocator[]> {
  const client = getSupabaseClient()

  const { data, error } = await client
    .from('programs')
    .select('id, slug, name, status, universities!inner(id, slug, name, status)')
    .eq('slug', programSlug)
    .eq('status', 'published')
    .eq('universities.status', 'published')
    .order('name')

  handleSupabaseError(error)

  const locators: ProgramLocator[] = []

  for (const row of data ?? []) {
    const university = firstEmbedded(
      (row as { universities?: { slug: string; name: string } | { slug: string; name: string }[] }).universities,
    )
    if (!university) continue

    locators.push({
      university: { slug: university.slug, name: university.name },
      program: { slug: row.slug, name: row.name },
    })
  }

  return locators
}
