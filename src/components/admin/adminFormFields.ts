export interface AdminFieldDef {
  name: string
  label: string
  type: 'text' | 'textarea' | 'select' | 'number'
  required?: boolean
  placeholder?: string
  helper?: string
  options?: { value: string; label: string }[]
}

export type AdminFormValues = Record<string, string>

const STATUS_OPTIONS = [
  { value: 'draft', label: 'Draft (hidden from students)' },
  { value: 'published', label: 'Published (visible to students)' },
]

export const CONTENT_STATUS_FIELD: AdminFieldDef = {
  name: 'status',
  label: 'Publication status',
  type: 'select',
  required: true,
  options: STATUS_OPTIONS,
}
