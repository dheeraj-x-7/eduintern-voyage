export const PROTECTED_MATERIALS_BUCKET = 'protected-materials'

export type ContentStatus = 'draft' | 'published'

export type LearningMaterialAccess = 'public' | 'registered' | 'premium'

export type LearningMaterialKind = 'pdf' | 'video' | 'other'

export type LearningMaterialSource = 'link' | 'file'

/**
 * Student-facing learning material. `url` is only present when the database
 * actually exposes it to the caller (never for premium rows).
 */
export interface LearningMaterial {
  id: string
  slug: string
  title: string
  kind: LearningMaterialKind
  sourceType: LearningMaterialSource
  accessLevel: LearningMaterialAccess
  url?: string
  label?: string
  description?: string
  position: number
  status: ContentStatus
  unitId: string
}

export interface Unit {
  id: string
  slug: string
  title: string
  subjectId: string
  position: number
  status: ContentStatus
  learningMaterials?: LearningMaterial[]
  /** Published materials in this unit. Set by listing queries only. */
  materialCount?: number
}

export interface Subject {
  id: string
  slug: string
  title: string
  description?: string
  semesterId: string
  position: number
  status: ContentStatus
  units?: Unit[]
  /** Published units in this subject. Set by listing queries only. */
  unitCount?: number
}

export interface Semester {
  id: string
  slug: string
  title: string
  programId: string
  position: number
  status: ContentStatus
  subjects?: Subject[]
}

export interface Program {
  id: string
  slug: string
  name: string
  universityId: string
  status: ContentStatus
  semesters?: Semester[]
}

export interface University {
  id: string
  slug: string
  name: string
  status: ContentStatus
  programs?: Program[]
}

/** Admin view of a material: includes the restricted columns. */
export interface AdminLearningMaterial extends LearningMaterial {
  storagePath?: string
}

export interface UserAccountProfile {
  id: string
  name: string
  role: 'student' | 'admin'
}
