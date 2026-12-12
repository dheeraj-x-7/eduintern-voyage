import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'
import {
  AdminEntityForm,
  AdminEntityList,
  type AdminEntityRow,
} from '@/components/admin/AdminEntityList'
import { CONTENT_STATUS_FIELD, type AdminFieldDef, type AdminFormValues } from '@/components/admin/adminFormFields'
import { useAsyncData, extractErrorMessage } from '@/hooks/useAsyncData'
import {
  createUniversity,
  deleteUniversity,
  getAdminErrorMessage,
  listAdminUniversities,
  slugify,
  updateUniversity,
} from '@/services/adminCatalogService'
import type { University } from '@/types/academic'

const FIELDS: AdminFieldDef[] = [
  { name: 'name', label: 'University name', type: 'text', required: true, placeholder: 'University of Madras' },
  { name: 'slug', label: 'Slug (URL identifier)', type: 'text', required: true, placeholder: 'university-of-madras', helper: 'Lowercase letters, numbers and dashes only. Leave blank to auto-generate from the name.' },
  CONTENT_STATUS_FIELD,
]

const CREATE_STATUS_FIELD: AdminFieldDef[] = [FIELDS[0], FIELDS[1], CONTENT_STATUS_FIELD]

export function AdminUniversitiesPage() {
  const { data, loading, error, reload } = useAsyncData(() => listAdminUniversities(), [])
  const [formValues, setFormValues] = useState<AdminFormValues>({})
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const [actionBusy, setActionBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  useEffect(() => {
    document.title = 'Universities · Admin | EduIntern Voyage'
  }, [])

  const createForm = (
    <AdminEntityForm
      idPrefix="create-university"
      fields={CREATE_STATUS_FIELD}
      values={formValues}
      onChange={setFormValues}
      onSubmit={() => {
        setCreateBusy(true)
        setCreateError('')
        setActionSuccess('')
        const name = (formValues.name ?? '').trim()
        const slug = slugify(formValues.slug || name)
        createUniversity({ name, slug, status: (formValues.status as 'draft' | 'published') ?? 'draft' })
          .then(() => {
            setFormValues({ name: '', slug: '', status: 'draft' })
            setActionSuccess(`University "${name}" created.`)
            reload()
          })
          .catch((reason: unknown) => setCreateError(getAdminErrorMessage(reason)))
          .finally(() => setCreateBusy(false))
      }}
      onCancel={() => setFormValues({})}
      busy={createBusy}
      submitLabel="Create university"
      error={createError}
    />
  )

  const rows: AdminEntityRow<University>[] | null = data
    ? data.map((university) => ({
        item: university,
        title: university.name,
        meta: `slug: ${university.slug} · programs: manage below`,
        status: university.status,
        linkTo: `/admin/universities/${university.id}/programs`,
        linkLabel: 'Programs',
      }))
    : null

  return (
    <AdminShell>
      <AdminEntityList
        heading="Universities"
        description="Top level of the academic catalogue. Deleting a university removes its programs, semesters, subjects, units and materials."
        rows={rows}
        loading={loading}
        listError={error ? getAdminErrorMessage(error) || extractErrorMessage(error) : ''}
        actionError={actionError}
        actionSuccess={actionSuccess}
        onReload={reload}
        onToggleStatus={async (row) => {
          setActionBusy(true)
          setActionError('')
          setActionSuccess('')
          try {
            await updateUniversity(row.item.id, { status: row.status === 'published' ? 'draft' : 'published' })
            setActionSuccess(`"${row.title}" ${row.status === 'published' ? 'unpublished' : 'published'}.`)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          } finally {
            setActionBusy(false)
          }
        }}
        onDelete={async (row) => {
          setActionBusy(true)
          setActionError('')
          setActionSuccess('')
          try {
            await deleteUniversity(row.item.id)
            setActionSuccess(`"${row.title}" deleted.`)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          } finally {
            setActionBusy(false)
          }
        }}
        createButtonLabel="Add university"
        createForm={createForm}
        emptyState={
          <div className="mt-6 rounded-xl border border-border/80 bg-card/70 p-8 text-center">
            <p className="text-base font-medium text-foreground">No universities yet</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Create your first university to start building the catalogue.</p>
          </div>
        }
        renderEditForm={(row, close) => {
          const university = row.item
          return (
            <div>
              <p className="mb-3 text-sm font-medium text-muted-foreground">Editing “{university.name}”</p>
              <EditForm university={university} busy={editBusy} error={editError} close={close} onBusy={setEditBusy} onError={setEditError} onDone={reload} success={setActionSuccess} />
            </div>
          )
        }}
      />
      {actionBusy && !actionError && !actionSuccess ? (
        <p className="sr-only">Working...</p>
      ) : null}
    </AdminShell>
  )
}

interface EditFormProps {
  university: University
  busy: boolean
  error: string
  close: () => void
  onBusy: (value: boolean) => void
  onError: (value: string) => void
  onDone: () => void
  success: (message: string) => void
}

function EditForm({ university, busy, error, close, onBusy, onError, onDone, success }: EditFormProps) {
  const [values, setValues] = useState<AdminFormValues>({
    name: university.name,
    slug: university.slug,
    status: university.status,
  })

  return (
    <AdminEntityForm
      idPrefix={`edit-university-${university.id}`}
      fields={[FIELDS[0], FIELDS[1], CONTENT_STATUS_FIELD]}
      values={values}
      onChange={setValues}
      onSubmit={() => {
        onBusy(true)
        onError('')
        const name = (values.name ?? '').trim()
        const slug = (values.slug ?? '').trim() || slugify(name)
        updateUniversity(university.id, { name, slug, status: values.status as 'draft' | 'published' })
          .then(() => {
            success(`"${name}" updated.`)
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
