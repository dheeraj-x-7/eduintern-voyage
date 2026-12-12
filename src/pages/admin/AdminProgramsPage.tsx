import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { AdminShell } from '@/components/admin/AdminShell'
import {
  AdminEntityForm,
  AdminEntityList,
  type AdminEntityRow,
} from '@/components/admin/AdminEntityList'
import { CONTENT_STATUS_FIELD, type AdminFieldDef, type AdminFormValues } from '@/components/admin/adminFormFields'
import { useAsyncData, extractErrorMessage } from '@/hooks/useAsyncData'
import {
  createProgram,
  deleteProgram,
  getAdminErrorMessage,
  listAdminPrograms,
  listAdminUniversities,
  slugify,
  updateProgram,
} from '@/services/adminCatalogService'
import type { Program } from '@/types/academic'

const FIELDS: AdminFieldDef[] = [
  { name: 'name', label: 'Program name', type: 'text', required: true, placeholder: 'B.Com General' },
  { name: 'slug', label: 'Slug (URL identifier)', type: 'text', required: true, placeholder: 'b-com-general', helper: 'Lowercase letters, numbers and dashes only. Leave blank to auto-generate from the name.' },
]

const CREATE_FIELDS: AdminFieldDef[] = [...FIELDS, CONTENT_STATUS_FIELD]

export function AdminProgramsPage() {
  const { universityId } = useParams<{ universityId: string }>()
  const { data: universities, error: universityError } = useAsyncData(
    () => (universityId ? listAdminUniversities() : Promise.resolve([])),
    [universityId],
  )
  const parent = universities?.find((entry) => entry.id === universityId)

  const { data, loading, error, reload } = useAsyncData(
    () => (universityId ? listAdminPrograms(universityId) : Promise.resolve([])),
    [universityId],
  )

  const [formValues, setFormValues] = useState<AdminFormValues>({})
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  useEffect(() => {
    document.title = 'Programs · Admin | EduIntern Voyage'
  }, [])

  const createForm = (
    <AdminEntityForm
      idPrefix="create-program"
      fields={CREATE_FIELDS}
      values={formValues}
      onChange={setFormValues}
      onSubmit={() => {
        if (!universityId) return
        setCreateBusy(true)
        setCreateError('')
        setActionSuccess('')
        const name = (formValues.name ?? '').trim()
        const slug = slugify(formValues.slug || name)
        createProgram(universityId, { name, slug, status: (formValues.status as 'draft' | 'published') ?? 'draft' })
          .then(() => {
            setFormValues({ name: '', slug: '', status: 'draft' })
            setActionSuccess(`Program "${name}" created.`)
            reload()
          })
          .catch((reason: unknown) => setCreateError(getAdminErrorMessage(reason)))
          .finally(() => setCreateBusy(false))
      }}
      onCancel={() => setFormValues({})}
      busy={createBusy}
      submitLabel="Create program"
      error={createError}
    />
  )

  const rows: AdminEntityRow<Program>[] | null = data
    ? data.map((program) => ({
        item: program,
        title: program.name,
        meta: `slug: ${program.slug}`,
        status: program.status,
        linkTo: `/admin/universities/${universityId}/programs/${program.id}/semesters`,
        linkLabel: 'Semesters',
      }))
    : null

  return (
    <AdminShell>
      <AdminEntityList
        heading={`Programs${parent ? ` · ${parent.name}` : ''}`}
        description="Programs (degrees/courses) belong to one university. Deleting a program removes its semesters, subjects, units and materials."
        parentBreadcrumbs={[{ label: 'Universities', to: '/admin/universities' }]}
        rows={rows}
        loading={loading || (!universityId && false)}
        listError={error ? getAdminErrorMessage(error) || extractErrorMessage(error) : universityError ? getAdminErrorMessage(universityError) : ''}
        actionError={actionError}
        actionSuccess={actionSuccess}
        onReload={reload}
        onToggleStatus={async (row) => {
          setActionError('')
          setActionSuccess('')
          try {
            await updateProgram(row.item.id, { status: row.status === 'published' ? 'draft' : 'published' })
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
            await deleteProgram(row.item.id)
            setActionSuccess(`"${row.title}" deleted.`)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          }
        }}
        createButtonLabel="Add program"
        createForm={createForm}
        emptyState={
          <div className="mt-6 rounded-xl border border-border/80 bg-card/70 p-8 text-center">
            <p className="text-base font-medium text-foreground">No programs for this university yet</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Create the first program to structure this university.</p>
          </div>
        }
        renderEditForm={(row, close) => {
          const program = row.item
          return (
            <div>
              <p className="mb-3 text-sm font-medium text-muted-foreground">Editing “{program.name}”</p>
              <EntityEditForm
                initial={{ name: program.name, slug: program.slug, status: program.status }}
                busy={editBusy}
                error={editError}
                close={close}
                onSave={(next) => updateProgram(program.id, next)}
                onBusy={setEditBusy}
                onError={setEditError}
                onDone={() => {
                  reload()
                }}
                success={setActionSuccess}
              />
            </div>
          )
        }}
      />
      {!universityId && (
        <p className="mt-6 text-sm text-muted-foreground">
          Open this page from <Link to="/admin/universities" className="text-primary underline-offset-4 hover:underline">Universities</Link> so a university can be selected.
        </p>
      )}
    </AdminShell>
  )
}

export interface EntityEditFormProps {
  initial: AdminFormValues
  busy: boolean
  error: string
  close: () => void
  onSave: (values: AdminFormValues) => Promise<void>
  onBusy: (value: boolean) => void
  onError: (value: string) => void
  onDone: () => void
  success: (message: string) => void
  fields?: AdminFieldDef[]
}

export function EntityEditForm({
  initial,
  busy,
  error,
  close,
  onSave,
  onBusy,
  onError,
  onDone,
  success,
  fields = CREATE_FIELDS,
}: EntityEditFormProps) {
  const [values, setValues] = useState<AdminFormValues>(initial)

  return (
    <AdminEntityForm
      idPrefix={`edit-${initial.id ?? 'row'}`}
      fields={fields}
      values={values}
      onChange={setValues}
      onSubmit={() => {
        onBusy(true)
        onError('')
        onSave(values)
          .then(() => {
            success('Changes saved.')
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
