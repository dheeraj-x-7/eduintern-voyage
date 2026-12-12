/**
 * Single source of truth for student-facing academic URLs.
 *
 * Every academic path carries the university slug, because a program slug is
 * only unique inside one university: two universities may both offer
 * `b-com-general`. Build paths here, not in components.
 */

function segment(value: string): string {
  return encodeURIComponent(value)
}

export function universityPath(universitySlug: string): string {
  return `/academics/${segment(universitySlug)}`
}

export function programPath(universitySlug: string, programSlug: string): string {
  return `${universityPath(universitySlug)}/${segment(programSlug)}`
}

export function semesterPath(universitySlug: string, programSlug: string, semesterSlug: string): string {
  return `${programPath(universitySlug, programSlug)}/semester/${segment(semesterSlug)}`
}

export function subjectPath(
  universitySlug: string,
  programSlug: string,
  semesterSlug: string,
  subjectSlug: string,
): string {
  return `${semesterPath(universitySlug, programSlug, semesterSlug)}/subject/${segment(subjectSlug)}`
}

export function unitPath(
  universitySlug: string,
  programSlug: string,
  semesterSlug: string,
  subjectSlug: string,
  unitSlug: string,
): string {
  return `${subjectPath(universitySlug, programSlug, semesterSlug, subjectSlug)}/unit/${segment(unitSlug)}`
}

export function materialPath(
  universitySlug: string,
  programSlug: string,
  semesterSlug: string,
  subjectSlug: string,
  unitSlug: string,
  materialSlug: string,
): string {
  return `${unitPath(universitySlug, programSlug, semesterSlug, subjectSlug, unitSlug)}/material/${segment(materialSlug)}`
}
