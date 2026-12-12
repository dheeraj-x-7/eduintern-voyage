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
  createSubject,
  deleteSubject,
  getAdminErrorMessage,
  listAdminSubjects,
  reorderItem,
  slugify,
  updateSubject,
} from '@/services/adminCatalogService'
import type { Subject } from '@/types/academic'

const CREATE_FIELDS: AdminFieldDef[] = [
  { name: 'title', label: 'Subject title', type: 'text', required: true, placeholder: 'Financial Accounting 1' },
  { name: 'slug', label: 'Slug (URL identifier)', type: 'text', required: true, placeholder: 'financial-accounting-1', helper: 'Lowercase letters, numbers and dashes only. Leave blank to auto-generate from the title.' },
  { name: 'description', label: 'Short description', type: 'textarea', placeholder: 'A one-line summary shown on the subject card.' },
  CONTENT_STATUS_FIELD,
]

function SubjectEditForm({ subject, close, busy, error, onBusy, onError, onDone }: {
  subject: Subject
  close: () => void
  busy: boolean
  error: string
  onBusy: (value: boolean) => void
  onError: (value: string) => void
  onDone: () => void
}) {
  const [values, setValues] = useState<AdminFormValues>({
    title: subject.title,
    slug: subject.slug,
    description: subject.description ?? '',
    status: subject.status,
  })

  return (
    <AdminEntityForm
      idPrefix={`edit-subject-${subject.id}`}
      fields={CREATE_FIELDS}
      values={values}
      onChange={setValues}
      onSubmit={() => {
        onBusy(true)
        onError('')
        updateSubject(subject.id, {
          title: (values.title ?? '').trim(),
          slug: (values.slug ?? '').trim(),
          description: values.description ? values.description.trim() : null,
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

export function AdminSubjectsPage() {
  const { universityId, programId, semesterId } = useParams<{
    universityId: string
    programId: string
    semesterId: string
  }>()
  const { data, loading, error, reload } = useAsyncData(
    () => (semesterId ? listAdminSubjects(semesterId) : Promise.resolve([])),
    [semesterId],
  )

  const [formValues, setFormValues] = useState<AdminFormValues>({})
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [editBusy, setEditBusy] = useState(false)
  const [editError, setEditError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  useEffect(() => {
    document.title = 'Subjects · Admin | EduIntern Voyage'
  }, [])

  const createForm = (
    <AdminEntityForm
      idPrefix="create-subject"
      fields={CREATE_FIELDS}
      values={formValues}
      onChange={setFormValues}
      onSubmit={() => {
        if (!semesterId) return
        setCreateBusy(true)
        setCreateError('')
        setActionSuccess('')
        const title = (formValues.title ?? '').trim()
        const slug = slugify(formValues.slug || title)
        createSubject(semesterId, {
          title,
          slug,
          description: formValues.description ? formValues.description.trim() : null,
          status: (formValues.status as 'draft' | 'published') ?? 'draft',
        })
          .then(() => {
            setFormValues({ title: '', slug: '', description: '', status: 'draft' })
            setActionSuccess(`Subject "${title}" created.`)
            reload()
          })
          .catch((reason: unknown) => setCreateError(getAdminErrorMessage(reason)))
          .finally(() => setCreateBusy(false))
      }}
      onCancel={() => setFormValues({})}
      busy={createBusy}
      submitLabel="Create subject"
      error={createError}
    />
  )

  const rows: AdminEntityRow<Subject>[] | null = data
    ? data.map((subject) => ({
        item: subject,
        title: subject.title,
        meta: `slug: ${subject.slug}${subject.description ? ` · ${subject.description}` : ''}`,
        status: subject.status,
        linkTo: `/admin/universities/${universityId}/programs/${programId}/semesters/${semesterId}/subjects/${subject.id}/units`,
        linkLabel: 'Units',
      }))
    : null

  return (
    <AdminShell>
      <AdminEntityList
        heading="Subjects"
        description="Subjects belong to one semester. Deleting a subject removes its units and materials."
        parentBreadcrumbs={[
          { label: 'Universities', to: '/admin/universities' },
          { label: 'Programs', to: `/admin/universities/${universityId ?? ''}/programs` },
          { label: 'Semesters', to: `/admin/universities/${universityId ?? ''}/programs/${programId ?? ''}/semesters` },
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
            await updateSubject(row.item.id, { status: row.status === 'published' ? 'draft' : 'published' })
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
            await deleteSubject(row.item.id)
            setActionSuccess(`"${row.title}" deleted.`)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          }
        }}
        onReorder={async (row, direction) => {
          if (!semesterId) return
          setActionError('')
          try {
            await reorderItem('subjects', row.item.id, semesterId, direction)
            reload()
          } catch (reason: unknown) {
            setActionError(getAdminErrorMessage(reason))
          }
        }}
        createButtonLabel="Add subject"
        createForm={createForm}
        emptyState={
          <div className="mt-6 rounded-xl border border-border/80 bg-card/70 p-8 text-center">
            <p className="text-base font-medium text-foreground">No subjects for this semester yet</p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">Create subjects to hold units and learning materials.</p>
          </div>
        }
        renderEditForm={(row, close) => (
          <div>
            <p className="mb-3 text-sm font-medium text-muted-foreground">Editing “{row.title}”</p>
            <SubjectEditForm
              subject={row.item}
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
        )}
      />
    </AdminShell>
  )
}
