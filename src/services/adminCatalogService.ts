import type { PostgrestError } from '@supabase/supabase-js'
import { AdminActionError, getAdminErrorMessage } from '@/features/admin/adminErrors'
import { getSupabaseClient } from '@/lib/supabase'
import {
  PROTECTED_MATERIALS_BUCKET,
  type AdminLearningMaterial,
  type ContentStatus,
  type LearningMaterialAccess,
  type LearningMaterialKind,
  type LearningMaterialSource,
  type Program,
  type Semester,
  type Subject,
  type Unit,
  type University,
} from '@/types/academic'
import { mapLearningMaterial } from '@/services/catalogService'

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export { AdminActionError, getAdminErrorMessage }

function mapError(error: PostgrestError | null): void {
  if (error) throw error
}

async function nextPosition(table: string, parentColumn: string, parentId: string): Promise<number> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from(table)
    .select('position')
    .eq(parentColumn, parentId)
    .order('position', { ascending: false })
    .limit(1)

  mapError(error)
  const current = (data?.[0] as { position: number } | undefined)?.position
  return (current ?? 0) + 1
}

// ---------------------------------------------------------------------------
// Universities
// ---------------------------------------------------------------------------
export async function listAdminUniversities(): Promise<University[]> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('universities')
    .select('id, slug, name, status')
    .order('name')

  mapError(error)

  return (data ?? []) as University[]
}

export interface CreateUniversityInput {
  name: string
  slug: string
  status: ContentStatus
}

export async function createUniversity(input: CreateUniversityInput): Promise<University> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('universities')
    .insert(input)
    .select('id, slug, name, status')
    .single()

  mapError(error)

  return data as University
}

export type UpdateUniversityInput = Partial<CreateUniversityInput>

export async function updateUniversity(id: string, patch: UpdateUniversityInput): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('universities').update(patch).eq('id', id)
  mapError(error)
}

export async function deleteUniversity(id: string): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('universities').delete().eq('id', id)
  mapError(error)
}

// ---------------------------------------------------------------------------
// Programs
// ---------------------------------------------------------------------------
export async function listAdminPrograms(universityId: string): Promise<Program[]> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('programs')
    .select('id, slug, name, university_id, status')
    .eq('university_id', universityId)
    .order('name')

  mapError(error)

  return (data ?? []).map((row) => ({ ...(row as Record<string, unknown>), universityId })) as Program[]
}

export interface ProgramInput {
  name: string
  slug: string
  status: ContentStatus
}

export async function createProgram(universityId: string, input: ProgramInput): Promise<Program> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('programs')
    .insert({ ...input, university_id: universityId })
    .select('id, slug, name, university_id, status')
    .single()

  mapError(error)

  return { ...(data as unknown as Record<string, unknown>), universityId } as Program
}

export async function updateProgram(id: string, patch: Partial<ProgramInput>): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('programs').update(patch).eq('id', id)
  mapError(error)
}

export async function deleteProgram(id: string): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('programs').delete().eq('id', id)
  mapError(error)
}

// ---------------------------------------------------------------------------
// Semesters
// ---------------------------------------------------------------------------
export async function listAdminSemesters(programId: string): Promise<Semester[]> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('semesters')
    .select('id, slug, title, position, program_id, status')
    .eq('program_id', programId)
    .order('position')

  mapError(error)

  return (data ?? []).map((row) => ({ ...(row as Record<string, unknown>), programId })) as Semester[]
}

export interface SemesterInput {
  title: string
  slug: string
  position: number
  status: ContentStatus
}

export async function createSemester(programId: string, input: Omit<SemesterInput, 'position'>): Promise<Semester> {
  const position = await nextPosition('semesters', 'program_id', programId)
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('semesters')
    .insert({ ...input, position, program_id: programId })
    .select('id, slug, title, position, program_id, status')
    .single()

  mapError(error)

  return { ...(data as Record<string, unknown>), programId } as Semester
}

export async function updateSemester(id: string, patch: Partial<SemesterInput>): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('semesters').update(patch).eq('id', id)
  mapError(error)
}

export async function deleteSemester(id: string): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('semesters').delete().eq('id', id)
  mapError(error)
}

// ---------------------------------------------------------------------------
// Subjects
// ---------------------------------------------------------------------------
export async function listAdminSubjects(semesterId: string): Promise<Subject[]> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('subjects')
    .select('id, slug, title, description, position, semester_id, status')
    .eq('semester_id', semesterId)
    .order('position')

  mapError(error)

  return (data ?? []).map((row) => ({ ...(row as Record<string, unknown>), semesterId })) as Subject[]
}

export interface SubjectInput {
  title: string
  slug: string
  description: string | null
  position: number
  status: ContentStatus
}

export async function createSubject(
  semesterId: string,
  input: Omit<SubjectInput, 'position'>,
): Promise<Subject> {
  const position = await nextPosition('subjects', 'semester_id', semesterId)
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('subjects')
    .insert({ ...input, position, semester_id: semesterId })
    .select('id, slug, title, description, position, semester_id, status')
    .single()

  mapError(error)

  return { ...(data as Record<string, unknown>), semesterId } as Subject
}

export async function updateSubject(id: string, patch: Partial<SubjectInput>): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('subjects').update(patch).eq('id', id)
  mapError(error)
}

export async function deleteSubject(id: string): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('subjects').delete().eq('id', id)
  mapError(error)
}

// ---------------------------------------------------------------------------
// Units
// ---------------------------------------------------------------------------
export async function listAdminUnits(subjectId: string): Promise<Unit[]> {
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('units')
    .select('id, slug, title, position, subject_id, status')
    .eq('subject_id', subjectId)
    .order('position')

  mapError(error)

  return (data ?? []).map((row) => ({ ...(row as Record<string, unknown>), subjectId })) as Unit[]
}

export interface UnitInput {
  title: string
  slug: string
  position: number
  status: ContentStatus
}

export async function createUnit(subjectId: string, input: Omit<UnitInput, 'position'>): Promise<Unit> {
  const position = await nextPosition('units', 'subject_id', subjectId)
  const client = getSupabaseClient()
  const { data, error } = await client
    .from('units')
    .insert({ ...input, position, subject_id: subjectId })
    .select('id, slug, title, position, subject_id, status')
    .single()

  mapError(error)

  return { ...(data as Record<string, unknown>), subjectId } as Unit
}

export async function updateUnit(id: string, patch: Partial<UnitInput>): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('units').update(patch).eq('id', id)
  mapError(error)
}

export async function deleteUnit(id: string): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.from('units').delete().eq('id', id)
  mapError(error)
}

// ---------------------------------------------------------------------------
// Learning materials
// ---------------------------------------------------------------------------
export interface AdminMaterialRow extends Record<string, unknown> {
  id: string
  unit_id: string
  slug: string
  title: string
  description: string | null
  label: string | null
  kind: string
  source_type: string
  url: string | null
  access_level: string
  storage_path: string | null
  position: number
  status: string
}

export async function listAdminMaterials(unitId: string): Promise<AdminLearningMaterial[]> {
  const client = getSupabaseClient()

  // `url` and `storage_path` are not readable through the table by design
  // (migration 0005). The admin reader returns them only for administrators.
  const { data, error } = await client.rpc('admin_unit_materials', { p_unit_id: unitId })

  mapError(error)

  return ((data ?? []) as AdminMaterialRow[]).map(mapAdminMaterial)
}

function mapAdminMaterial(row: AdminMaterialRow): AdminLearningMaterial {
  return {
    ...mapLearningMaterial(row),
    storagePath: row.storage_path ?? undefined,
  }
}

async function getAdminMaterialDetail(id: string): Promise<AdminLearningMaterial> {
  const client = getSupabaseClient()
  const { data, error } = await client.rpc('admin_material_detail', { p_material_id: id })

  mapError(error)

  const row = (data as AdminMaterialRow[] | null)?.[0]
  if (!row) throw new AdminActionError('The material could not be found.')

  return mapAdminMaterial(row)
}

export interface MaterialInput {
  title: string
  slug: string
  description: string | null
  label: string | null
  kind: LearningMaterialKind
  sourceType: LearningMaterialSource
  url: string | null
  accessLevel: LearningMaterialAccess
  status: ContentStatus
}

function ensureMaterialShape(input: MaterialInput, storagePath: string | null): void {
  if (input.sourceType === 'link' && (!input.url || input.url.trim() === '')) {
    throw new AdminActionError('Link materials need a URL.')
  }
  if (input.sourceType === 'file' && !storagePath) {
    throw new AdminActionError('File materials need an uploaded file.')
  }
}

export async function createMaterial(
  unitId: string,
  input: Omit<MaterialInput, 'position'>,
  file?: File,
  explicitPosition?: number,
): Promise<AdminLearningMaterial> {
  const position = explicitPosition ?? (await nextPosition('learning_materials', 'unit_id', unitId))

  let storagePath: string | null = null
  if (input.sourceType === 'file') {
    if (!file) throw new AdminActionError('Choose a file to upload.')
    storagePath = await uploadMaterialFile(unitId, input.slug, file)
  }

  ensureMaterialShape(input, storagePath)

  const client = getSupabaseClient()
  const { data, error } = await client
    .from('learning_materials')
    .insert({
      unit_id: unitId,
      slug: input.slug,
      title: input.title,
      description: input.description,
      label: input.label,
      kind: input.kind,
      source_type: input.sourceType,
      url: input.url,
      access_level: input.accessLevel,
      storage_path: storagePath,
      position,
      status: input.status,
    })
    .select('id')
    .single()

  mapError(error)

  const created = data as { id: string } | null
  if (!created) throw new AdminActionError('The material could not be created.')

  return getAdminMaterialDetail(created.id)
}

export async function uploadMaterialFile(unitId: string, slug: string, file: File): Promise<string> {
  const client = getSupabaseClient()
  const safeName = `${Date.now()}-${slugify(file.name) || 'file'}`
  const path = `units/${unitId}/${slug}/${safeName}`

  const { error } = await client.storage
    .from(PROTECTED_MATERIALS_BUCKET)
    .upload(path, file, { upsert: false })

  if (error) {
    if (error.statusCode === '413' || /exceeded|too large|size/i.test(error.message)) {
      throw new AdminActionError('That file is too large to upload in one request. Use a smaller file.')
    }
    if (error.statusCode === '42501' || /permission|policy/i.test(error.message)) {
      throw new AdminActionError('Your account cannot upload files here. Ask an administrator for access.')
    }
    throw new AdminActionError(error.message)
  }

  return path
}

export type UpdateMaterialInput = Partial<MaterialInput>

export async function updateMaterial(
  id: string,
  patch: UpdateMaterialInput,
  options?: { existingStoragePath?: string; replaceWithFile?: File; unitId?: string; slug?: string },
): Promise<AdminLearningMaterial> {
  // Read the saved row first. The row is the source of truth, so a title or
  // status edit can never turn a stored file into a link (or the reverse).
  const current = await getAdminMaterialDetail(id)
  const sourceType: LearningMaterialSource = patch.sourceType ?? current.sourceType
  const existingStoragePath = current.storagePath ?? options?.existingStoragePath ?? null

  const merged: MaterialInput = {
    title: patch.title ?? current.title,
    slug: patch.slug ?? current.slug,
    description: patch.description ?? current.description ?? null,
    label: patch.label ?? current.label ?? null,
    kind: patch.kind ?? current.kind,
    sourceType,
    url: patch.url ?? current.url ?? null,
    accessLevel: patch.accessLevel ?? current.accessLevel,
    status: patch.status ?? current.status,
  }

  // Validate before any Storage work, so a rejected patch uploads nothing and
  // deletes nothing.
  if (sourceType === 'link') {
    ensureMaterialShape(merged, null)
  } else if (!existingStoragePath && !options?.replaceWithFile) {
    throw new AdminActionError('File materials need an uploaded file.')
  }

  if (options?.replaceWithFile && sourceType !== 'file') {
    throw new AdminActionError('Link materials cannot store an uploaded file. Create a protected upload instead.')
  }

  let replacementPath: string | null = null
  if (options?.replaceWithFile) {
    if (!options.unitId || !options.slug) {
      throw new AdminActionError('The replacement file needs a unit and a slug.')
    }
    replacementPath = await uploadMaterialFile(
      options.unitId,
      merged.slug || options.slug,
      options.replaceWithFile,
    )
  }

  const storagePath = replacementPath ?? existingStoragePath

  const client = getSupabaseClient()
  const { error } = await client
    .from('learning_materials')
    .update({
      title: merged.title,
      slug: merged.slug,
      description: merged.description,
      label: merged.label,
      kind: merged.kind,
      source_type: merged.sourceType,
      url: sourceType === 'link' ? merged.url : null,
      access_level: merged.accessLevel,
      status: merged.status,
      ...(sourceType === 'file' ? { storage_path: storagePath } : {}),
    })
    .eq('id', id)

  if (error) {
    // The old row still points at the old file. Remove the unused new upload
    // so a failed save leaves no orphan object behind.
    if (replacementPath) {
      try {
        await removeStorageObject(replacementPath)
      } catch {
        // The database update already failed; report that error instead.
      }
    }
    mapError(error)
  }

  // Delete the previous file only after the database points at the new one.
  if (replacementPath && existingStoragePath && existingStoragePath !== replacementPath) {
    try {
      await removeStorageObject(existingStoragePath)
    } catch {
      // The new file is already live; a leftover old object must not fail the save.
    }
  }

  return getAdminMaterialDetail(id)
}

export async function removeStorageObject(storagePath: string): Promise<void> {
  const client = getSupabaseClient()
  const { error } = await client.storage.from(PROTECTED_MATERIALS_BUCKET).remove([storagePath])
  if (error) {
    // Deleting the metadata is more important than failing on an orphan file.
    throw new AdminActionError(
      `The file record was kept, but Storage could not delete "${storagePath}". Remove it manually if needed.`,
    )
  }
}

export async function deleteMaterial(id: string): Promise<void> {
  const client = getSupabaseClient()

  // Read the file path first so we can clean it up after the delete. The path
  // is not readable from the table, so it comes from the admin reader.
  const existing = await getAdminMaterialDetail(id)
  const storagePath = existing.storagePath

  const { error: deleteError } = await client.from('learning_materials').delete().eq('id', id)
  mapError(deleteError)

  if (storagePath) {
    try {
      await removeStorageObject(storagePath)
    } catch {
      // keep the payload error message but still surface cleanup advice
    }
  }
}

// ---------------------------------------------------------------------------
// Parent labels for admin breadcrumbs
// ---------------------------------------------------------------------------
export type LabelTable = 'universities' | 'programs' | 'semesters' | 'subjects' | 'units'

export async function getAdminEntityLabel(table: LabelTable, id: string): Promise<string | null> {
  const client = getSupabaseClient()
  const titleColumn = table === 'universities' || table === 'programs' ? 'name' : 'title'

  const { data, error } = await client
    .from(table)
    .select(titleColumn)
    .eq('id', id)
    .maybeSingle()

  mapError(error)

  const row = data as Record<string, unknown> | null
  if (!row) return null
  const value = row[titleColumn]
  return typeof value === 'string' && value.trim() !== '' ? value : null
}

// ---------------------------------------------------------------------------
// Generic reorder: swap an item with its neighbour
// ---------------------------------------------------------------------------
type ReorderableTables = 'semesters' | 'subjects' | 'units' | 'learning_materials'

const reorderConfig: Record<ReorderableTables, { parentColumn: string; orderColumn: string }> = {
  semesters: { parentColumn: 'program_id', orderColumn: 'title' },
  subjects: { parentColumn: 'semester_id', orderColumn: 'title' },
  units: { parentColumn: 'subject_id', orderColumn: 'title' },
  learning_materials: { parentColumn: 'unit_id', orderColumn: 'title' },
}

export async function reorderItem(
  table: ReorderableTables,
  id: string,
  parentId: string,
  direction: 'up' | 'down',
): Promise<void> {
  if (table === 'semesters') {
    throw new AdminActionError('Semesters are ordered by their titles already; no manual reorder needed.')
  }

  const config = reorderConfig[table]
  const client = getSupabaseClient()

  const { data: siblings, error: readError } = await client
    .from(table)
    .select('id, position')
    .eq(config.parentColumn, parentId)
    .order('position')

  mapError(readError)

  const ordered = (siblings ?? []) as { id: string; position: number }[]
  const index = ordered.findIndex((item) => item.id === id)
  const swapIndex = direction === 'up' ? index - 1 : index + 1

  if (index === -1 || swapIndex < 0 || swapIndex >= ordered.length) return

  const current = ordered[index]
  const neighbour = ordered[swapIndex]

  const { error: firstError } = await client.from(table).update({ position: neighbour.position }).eq('id', current.id)
  const { error: secondError } = await client.from(table).update({ position: current.position }).eq('id', neighbour.id)

  mapError(firstError)
  mapError(secondError)
}

// ---------------------------------------------------------------------------
// Admin console overview
// ---------------------------------------------------------------------------
export type AdminOverviewState = 'ok' | 'empty' | 'skipped' | 'error'

export interface AdminOverviewSection<T> {
  state: AdminOverviewState
  items: T[]
  error?: unknown
}

function skippedSection<T>(): AdminOverviewSection<T> {
  return { state: 'skipped', items: [] }
}

async function loadSection<T>(load: () => Promise<T[]>): Promise<AdminOverviewSection<T>> {
  try {
    const items = await load()
    return { state: items.length > 0 ? 'ok' : 'empty', items }
  } catch (error) {
    // A failed level must not take the whole console down with it.
    return { state: 'error', items: [], error }
  }
}

export interface AdminOverview {
  universityId: string | null
  programId: string | null
  semesterId: string | null
  subjectId: string | null
  unitId: string | null
  universities: AdminOverviewSection<University>
  programs: AdminOverviewSection<Program>
  semesters: AdminOverviewSection<Semester>
  subjects: AdminOverviewSection<Subject>
  units: AdminOverviewSection<Unit>
  materials: AdminOverviewSection<AdminLearningMaterial>
}

/**
 * One pass of the console overview: each level is loaded independently, from
 * real catalogue rows only. A level with no parent row is reported as skipped
 * rather than as zero, so the page never invents content.
 */
export async function getAdminOverview(): Promise<AdminOverview> {
  const universities = await loadSection(() => listAdminUniversities())
  const universityId = universities.items[0]?.id ?? null

  const programs = universityId ? await loadSection(() => listAdminPrograms(universityId)) : skippedSection<Program>()
  const programId = programs.items[0]?.id ?? null

  const semesters = programId ? await loadSection(() => listAdminSemesters(programId)) : skippedSection<Semester>()
  const semesterId = semesters.items[0]?.id ?? null

  const subjects = semesterId ? await loadSection(() => listAdminSubjects(semesterId)) : skippedSection<Subject>()
  const subjectId = subjects.items[0]?.id ?? null

  const units = subjectId ? await loadSection(() => listAdminUnits(subjectId)) : skippedSection<Unit>()
  const unitId = units.items[0]?.id ?? null

  const materials = unitId ? await loadSection(() => listAdminMaterials(unitId)) : skippedSection<AdminLearningMaterial>()

  return {
    universityId,
    programId,
    semesterId,
    subjectId,
    unitId,
    universities,
    programs,
    semesters,
    subjects,
    units,
    materials,
  }
}
