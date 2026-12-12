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
  createUnit,
  deleteUnit,
  getAdminErrorMessage,
  listAdminUnits,
  reorderItem,
  slugify,
  updateUnit,
} from '@/services/adminCatalogService'
import type { Unit } from '@/types/academic'

const CREATE_FIELDS: AdminFieldDef[] = [
  { name: 'title', label: 'Unit title', type: 'text', required: true, placeholder: 'Unit 1' },
  { name: 'slug', label: 'Slug (URL identifier)', type: 'text', required: true, placeholder: 'unit-1', helper: 'Lowercase letters, numbers and dashes only. Leave blank to auto-generate from the title.' },
  CONTENT_STATUS_FIELD,
]

export function AdminUnitsPage() {
  const { universityId, programId, semesterId, subjectId } = useParams<{
    universityId: string
    programId: string
    semesterId: string
    subjectId: string
  }>()
  const { data, loading, error, reload } = useAsyncData(
    () => (subjectId ? listAdminUnits(subjectId) : Promise.resolve([])),
    [subjectId],
  )

  const [formValues, setFormValues] = useState<AdminFormValues>({})
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  useEffect(() => {
    document.title = 'Units · Admin | EduIntern Voyage'
  }, [])

  const createForm = (
    <AdminEntityForm
      idPrefix="create-unit"
      fields={CREATE_FIELDS}
      values={formValues}
      onChange={setFormValues}
      onSubmit={() => {
        if (!subjectId) return
        setCreateBusy(true)
        setCreateError('')
        setActionSuccess('')
        const title = (formValues.title ?? '').trim()
        const slug = slugify(formValues.slug || title)
        createUnit(subjectId, { title, slug, status: (formValues.status as 'draft' | 'published') ?? 'draft' })
          .then(() => {
            setFormValues({ title: '', slug: '', status: 'draft' })
            setActionSuccess(`Unit "${title}" created.`)
            reload()
          })
          .catch((reason: unknown) => setCreateError(getAdminErrorMessage(reason)))
          .finally(() => setCreateBusy(false))
      }}
      onCancel={() => setFormValues({})}
      busy={createBusy}
      submitLabel="Create unit"
      error={createError}
    />
  )

  const rows: AdminEntityRow<Unit>[] | null = data
    ? data.map((unit) => ({
        item: unit,
        title: unit.title,
        meta: `slug: ${unit.slug}`,
        status: unit.status,
        linkTo: `/admin/universities/${universityId}/programs/${programId}/semesters/${semesterId}/subjects/${subjectId}/units/${unit.id}/materials`,
        linkLabel: 'Materials',
      }))
    : null

  return (
    <AdminShell>
      <AdminEntityList
        heading="Units"
        description="Units group the learning materials inside one subject. Deleting a unit removes its materials and their files."
        parentBreadcrumbs={[
          { label: 'Universities', to: '/admin/universities' },
          { label: 'Programs', to: `/admin/universities/${universityId ?? ''}/programs` },
          { label: 'Semesters', to: `/admin/universities/${universityId ?? ''}/programs/${programId ?? ''}/semesters` },
          { label: 'Subjects', to: `/admin/universities/${universityId ?? ''}/programs/${programId ?? ''}/semesters/${semesterId ?? ''}/subjects` },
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
            await updateUnit(row.item.id, { status: row.status === 'published' ? 'draft' : 'published' })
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
            await deleteUnit(row.item.id)
            setActionSuccess(`"${row.title}" deleted.`)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          }
        }}
        onReorder={async (row, direction) => {
          if (!subjectId) return
          setActionError('')
          try {
            await reorderItem('units', row.item.id, subjectId, direction)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          }
        }}
        createButtonLabel="Add unit"
        createForm={createForm}
        emptyState={
          <div className="mt-6 rounded-xl border border-border/80 bg-card/70 p-8 text-center">
            <p className="text-base font-medium text-foreground">No units for this subject yet</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Create units such as “Unit 1” to hold learning materials.</p>
          </div>
        }
        renderEditForm={(row, close) => {
          const unit = row.item
          return (
            <div>
              <p className="mb-3 text-sm font-medium text-muted-foreground">Editing “{unit.title}”</p>
              <UnitEditForm
                unit={unit}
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

function UnitEditForm({ unit, close, busy, error, onBusy, onError, onDone }: {
  unit: Unit
  close: () => void
  busy: boolean
  error: string
  onBusy: (value: boolean) => void
  onError: (value: string) => void
  onDone: () => void
}) {
  const [values, setValues] = useState<AdminFormValues>({
    title: unit.title,
    slug: unit.slug,
    status: unit.status,
  })

  return (
    <AdminEntityForm
      idPrefix={`edit-unit-${unit.id}`}
      fields={CREATE_FIELDS}
      values={values}
      onChange={setValues}
      onSubmit={() => {
        onBusy(true)
        onError('')
        updateUnit(unit.id, {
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
