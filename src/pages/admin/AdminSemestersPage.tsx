import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { AdminShell } from '@/components/admin/AdminShell'
import {
  AdminEntityForm,
  AdminEntityList,
  type AdminEntityRow,
} from '@/components/admin/AdminEntityList'
import { CONTENT_STATUS_FIELD, type AdminFieldDef, type AdminFormValues } from '@/components/admin/adminFormFields'
import { useAsyncData, extractErrorMessage } from '@/hooks/useAsyncData'
import {
  createSemester,
  deleteSemester,
  getAdminEntityLabel,
  getAdminErrorMessage,
  listAdminSemesters,
  slugify,
  updateSemester,
} from '@/services/adminCatalogService'
import type { Semester } from '@/types/academic'

const CREATE_FIELDS: AdminFieldDef[] = [
  { name: 'title', label: 'Semester title', type: 'text', required: true, placeholder: 'Semester 1' },
  { name: 'slug', label: 'Slug (URL identifier)', type: 'text', required: true, placeholder: 'semester-1', helper: 'Lowercase letters, numbers and dashes only. Leave blank to auto-generate from the title.' },
  CONTENT_STATUS_FIELD,
]

export function AdminSemestersPage() {
  const { universityId, programId } = useParams<{
    universityId: string
    programId: string
  }>()
  const parentTitle = useParentLabel('programs', programId)
  const universityTitle = useParentLabel('universities', universityId)

  const { data, loading, error, reload } = useAsyncData(
    () => (programId ? listAdminSemesters(programId) : Promise.resolve([])),
    [programId],
  )

  const [formValues, setFormValues] = useState<AdminFormValues>({})
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  useEffect(() => {
    document.title = 'Semesters · Admin | EduIntern Voyage'
  }, [])

  const headingSuffix = [universityTitle.value, parentTitle.value].filter(Boolean).join(' · ')

  const createForm = (
    <AdminEntityForm
      idPrefix="create-semester"
      fields={CREATE_FIELDS}
      values={formValues}
      onChange={setFormValues}
      onSubmit={() => {
        if (!programId) return
        setCreateBusy(true)
        setCreateError('')
        setActionSuccess('')
        const title = (formValues.title ?? '').trim()
        const slug = slugify(formValues.slug || title)
        createSemester(programId, { title, slug, status: (formValues.status as 'draft' | 'published') ?? 'draft' })
          .then(() => {
            setFormValues({ title: '', slug: '', status: 'draft' })
            setActionSuccess(`Semester "${title}" created.`)
            reload()
          })
          .catch((reason: unknown) => setCreateError(getAdminErrorMessage(reason)))
          .finally(() => setCreateBusy(false))
      }}
      onCancel={() => setFormValues({})}
      busy={createBusy}
      submitLabel="Create semester"
      error={createError}
    />
  )

  const rows: AdminEntityRow<Semester>[] | null = data
    ? data.map((semester) => ({
        item: semester,
        title: semester.title,
        meta: `slug: ${semester.slug}`,
        status: semester.status,
        linkTo: `/admin/universities/${universityId}/programs/${programId}/semesters/${semester.id}/subjects`,
        linkLabel: 'Subjects',
      }))
    : null

  return (
    <AdminShell>
      <AdminEntityList
        heading={`Semesters${headingSuffix ? ` · ${headingSuffix}` : ''}`}
        description="Semesters belong to one program and are ordered automatically by their position."
        parentBreadcrumbs={[
          { label: 'Universities', to: '/admin/universities' },
          ...(universityId ? [{ label: universityTitle.value || 'University', to: `/admin/universities/${universityId}/programs` }] : []),
        ]}
        rows={rows}
        loading={loading}
        listError={error ? getAdminErrorMessage(error) || extractErrorMessage(error) : ''}
        actionError={actionError}
        actionSuccess={actionSuccess}
        onReload={reload}
        onToggleStatus={async (row) => {
          setActionError('')
          setActionSuccess('')
          try {
            await updateSemester(row.item.id, { status: row.status === 'published' ? 'draft' : 'published' })
            setActionSuccess(`"${row.title}" ${row.status === 'published' ? 'unpublished' : 'published'}.`)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          }
        }}
        onDelete={async (row) => {
          setActionError('')
          setActionSuccess('')
          try {
            await deleteSemester(row.item.id)
            setActionSuccess(`"${row.title}" deleted.`)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          }
        }}
        createButtonLabel="Add semester"
        createForm={createForm}
        emptyState={
          <div className="mt-6 rounded-xl border border-border/80 bg-card/70 p-8 text-center">
            <p className="text-base font-medium text-foreground">No semesters for this program yet</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Create semesters such as “Semester 1” to structure subjects.</p>
          </div>
        }
        renderEditForm={(row, close) => {
          const semester = row.item
          return (
            <div>
              <p className="mb-3 text-sm font-medium text-muted-foreground">Editing “{semester.title}”</p>
              <SemesterEditForm
                semester={semester}
                close={close}
                busy={editBusy}
                error={editError}
                onBusy={setEditBusy}
                onError={setEditError}
                onDone={() => {
                  setActionSuccess('Changes saved.')
                  reload()
                }}
              />
            </div>
          )
        }}
      />
    </AdminShell>
  )
}

interface SemesterEditFormProps {
  semester: Semester
  close: () => void
  busy: boolean
  error: string
  onBusy: (value: boolean) => void
  onError: (value: string) => void
  onDone: () => void
}

function SemesterEditForm({ semester, close, busy, error, onBusy, onError, onDone }: SemesterEditFormProps) {
  const [values, setValues] = useState<AdminFormValues>({
    title: semester.title,
    slug: semester.slug,
    status: semester.status,
  })

  return (
    <AdminEntityForm
      idPrefix={`edit-semester-${semester.id}`}
      fields={CREATE_FIELDS}
      values={values}
      onChange={setValues}
      onSubmit={() => {
        onBusy(true)
        onError('')
        updateSemester(semester.id, {
          title: (values.title ?? '').trim(),
          slug: (values.slug ?? '').trim(),
          status: values.status as 'draft' | 'published',
        })
          .then(() => {
            onDone()
            close()
          })
          .catch((reason: unknown) => onError(getAdminErrorMessage(reason)))
          .finally(() => onBusy(false))
      }}
      onCancel={close}
      busy={busy}
      submitLabel="Save changes"
      error={error}
    />
  )
}

// -- shared helper used by child pages ---------------------------------------
interface ParentLabelState {
  value: string | null
  loading: boolean
}

function useParentLabel(
  table: 'universities' | 'programs' | 'semesters' | 'subjects' | 'units',
  id: string | undefined,
): ParentLabelState {
  const { data, loading } = useAsyncData(
    () => (id ? getAdminEntityLabel(table, id) : Promise.resolve(null)),
    [table, id],
  )

  return { value: data ?? null, loading }
}
