import { FileText, Link2, LoaderCircle, PlayCircle, UploadCloud } from 'lucide-react'
import { useEffect, useState, type ChangeEvent } from 'react'
import { useParams } from 'react-router-dom'
import { AdminShell } from '@/components/admin/AdminShell'
import { AdminConfirm, AdminEntityForm } from '@/components/admin/AdminEntityList'
import { CONTENT_STATUS_FIELD, type AdminFieldDef, type AdminFormValues } from '@/components/admin/adminFormFields'
import { Skeleton } from '@/components/common/skeleton'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { buttonVariants } from '@/components/ui/button-variants'
import { useAsyncData, extractErrorMessage } from '@/hooks/useAsyncData'
import {
  createMaterial,
  deleteMaterial,
  getAdminErrorMessage,
  listAdminMaterials,
  reorderItem,
  slugify,
  updateMaterial,
  type MaterialInput,
} from '@/services/adminCatalogService'
import type { AdminLearningMaterial } from '@/types/academic'

const MAX_UPLOAD_BYTES = 50 * 1024 * 1024

const ACCESS_OPTIONS = [
  { value: 'public', label: 'Public (no sign-in)' },
  { value: 'registered', label: 'Registered (students only)' },
  { value: 'premium', label: 'Premium (locked in V1)' },
]

const MATERIAL_STATUS_OPTIONS = CONTENT_STATUS_FIELD.options!.slice() as { value: string; label: string }[]
const KIND_OPTIONS = [
  { value: 'pdf', label: 'PDF (view in app)' },
  { value: 'video', label: 'Video (YouTube/external or uploaded)' },
  { value: 'other', label: 'Other (external resource)' },
]

const FIELDS_LINK: AdminFieldDef[] = [
  { name: 'title', label: 'Title', type: 'text', required: true, placeholder: 'Unit 1 playlist', helper: 'Shown on the unit page.' },
  { name: 'slug', label: 'Slug', type: 'text', required: true, placeholder: 'unit-1-playlist', helper: 'Auto-generated from the title when left blank.' },
  { name: 'url', label: 'URL', type: 'text', required: true, placeholder: 'https://youtube.com/playlist?…or other official link', helper: 'Use official/provider links only.' },
  { name: 'label', label: 'Short label', type: 'text', placeholder: 'playlist, 2 mark, 10 mark Part 1…' },
  { name: 'kind', label: 'Material kind', type: 'select', required: true, options: KIND_OPTIONS },
  { name: 'accessLevel', label: 'Access level', type: 'select', required: true, options: ACCESS_OPTIONS },
  CONTENT_STATUS_FIELD,
]

interface CreateState {
  values: AdminFormValues
  file: File | null
  fileError: string
}

export function AdminMaterialsPage() {
  const { unitId } = useParams<{ unitId: string }>()
  const { data, loading, error, reload } = useAsyncData(
    () => (unitId ? listAdminMaterials(unitId) : Promise.resolve([])),
    [unitId],
  )

  const [mode, setMode] = useState<'link' | 'file'>('link')
  const [open, setOpen] = useState(false)
  const [createState, setCreateState] = useState<CreateState>({
    values: {},
    file: null,
    fileError: '',
  })
  const [createBusy, setCreateBusy] = useState(false)
  const [createError, setCreateError] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')
  const [editBusyId, setEditBusyId] = useState<string | null>(null)
  const [confirmTarget, setConfirmTarget] = useState<AdminLearningMaterial | null>(null)
  const [deleting, setDeleting] = useState(false)
  const [fileEpoch, setFileEpoch] = useState(0)

  useEffect(() => {
    document.title = 'Materials · Admin | EduIntern Voyage'
  }, [])

  function updateCreateValues(patch: AdminFormValues): void {
    setCreateState((state) => ({ ...state, values: { ...state.values, ...patch } }))
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>): void {
    const file = event.target.files?.[0] ?? null

    if (file && file.size > MAX_UPLOAD_BYTES) {
      setCreateState((state) => ({ ...state, file: null, fileError: 'That file is larger than 50 MB. Pick a smaller file.' }))
      setFileEpoch((epoch) => epoch + 1)
      return
    }

    setCreateState((state) => ({ ...state, file, fileError: '' }))
  }

  function submitCreate(): void {
    if (!unitId) return

    const { values, file } = createState
    const title = (values.title ?? '').trim()
    const slug = slugify(values.slug || title)
    const sourceType = mode
    const url = mode === 'link' ? (values.url ?? '').trim() || null : null
    const kind = values.kind || (mode === 'file' ? 'pdf' : 'video')

    if (mode === 'file' && !file) {
      setCreateError('Choose a file to upload first.')
      return
    }

    setCreateBusy(true)
    setCreateError('')
    setActionSuccess('')

    const input: Omit<MaterialInput, 'position'> = {
      title,
      slug,
      description: null,
      label: values.label ? values.label.trim() || null : null,
      kind: kind as 'pdf' | 'video' | 'other',
      sourceType,
      url,
      accessLevel: (values.accessLevel as 'public' | 'registered' | 'premium') ?? 'registered',
      status: (values.status as 'draft' | 'published') ?? 'draft',
    }

    createMaterial(unitId, input, mode === 'file' ? file ?? undefined : undefined)
      .then(() => {
        setCreateState({ values: {}, file: null, fileError: '' })
        setFileEpoch((epoch) => epoch + 1)
        setActionSuccess(`Material "${title}" created.`)
        reload()
      })
      .catch((reason: unknown) => setCreateError(getAdminErrorMessage(reason)))
      .finally(() => setCreateBusy(false))
  }

  function handleTogglePublish(material: AdminLearningMaterial): Promise<void> {
    setActionError('')
    setActionSuccess('')
    return updateMaterial(material.id, { status: material.status === 'published' ? 'draft' : 'published' })
      .then(() => {
        setActionSuccess(`"${material.title}" ${material.status === 'published' ? 'unpublished' : 'published'}.`)
        reload()
      })
      .catch((reason: unknown) => {
        setActionError(getAdminErrorMessage(reason))
      })
  }

  function handleReorder(material: AdminLearningMaterial, direction: 'up' | 'down'): Promise<void> {
    if (!unitId) return Promise.resolve()
    setActionError('')
    return reorderItem('learning_materials', material.id, unitId, direction)
      .then(() => reload())
      .catch((reason: unknown) => {
        setActionError(getAdminErrorMessage(reason))
      })
  }

  function handleDelete(material: AdminLearningMaterial): Promise<void> {
    setActionError('')
    setActionSuccess('')
    return deleteMaterial(material.id)
      .then(() => {
        setActionSuccess(`"${material.title}" deleted (stored file removed when possible).`)
        reload()
      })
      .catch((reason: unknown) => {
        setActionError(getAdminErrorMessage(reason))
      })
  }

  return (
    <AdminShell>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">Learning materials</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Add YouTube/external links or upload protected PDF/video files to this unit. Uploaded files live in a private
            Storage bucket; students receive short-lived signed URLs according to the access level.
          </p>
        </div>
        {!open && (
          <button type="button" onClick={() => setOpen(true)} className={buttonVariants({})}>
            <UploadCloud className="size-4" aria-hidden="true" />
            Add material
          </button>
        )}
      </div>

      {actionSuccess && (
        <p role="status" className="mt-4 rounded-lg border border-primary/40 bg-primary/10 px-3 py-2 text-sm text-foreground">
          {actionSuccess}
        </p>
      )}
      {actionError && (
        <p role="alert" className="mt-4 rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive-foreground">
          {actionError}
        </p>
      )}

      {open && (
        <Card className="mt-6 border-border/80 bg-card/80 p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Material source type">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'link'}
              onClick={() => setMode('link')}
              className={buttonVariants({ variant: mode === 'link' ? 'default' : 'outline', size: 'sm' })}
            >
              <Link2 className="size-4" aria-hidden="true" />
              External link
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'file'}
              onClick={() => setMode('file')}
              className={buttonVariants({ variant: mode === 'file' ? 'default' : 'outline', size: 'sm' })}
            >
              <UploadCloud className="size-4" aria-hidden="true" />
              Protected upload
            </button>
          </div>

          {mode === 'link' ? (
            <AdminEntityForm
              idPrefix="create-material-link"
              fields={FIELDS_LINK}
              values={createState.values}
              onChange={updateCreateValues}
              onSubmit={submitCreate}
              onCancel={() => {
                setOpen(false)
                setCreateState({ values: {}, file: null, fileError: '' })
                setCreateError('')
              }}
              busy={createBusy}
              submitLabel="Create link material"
              error={createError}
            />
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault()
                submitCreate()
              }}
              className="grid gap-4 sm:grid-cols-2"
              noValidate
            >
              <div>
                <label htmlFor="cm-title" className="mb-1.5 block text-sm font-medium text-foreground">
                  Title<span aria-hidden="true" className="ml-1 text-primary">*</span>
                </label>
                <Input
                  id="cm-title"
                  value={createState.values.title ?? ''}
                  onChange={(event) => updateCreateValues({ title: event.target.value })}
                  placeholder="Unit 1 notes"
                />
              </div>
              <div>
                <label htmlFor="cm-slug" className="mb-1.5 block text-sm font-medium text-foreground">
                  Slug<span aria-hidden="true" className="ml-1 text-primary">*</span>
                </label>
                <Input
                  id="cm-slug"
                  value={createState.values.slug ?? ''}
                  onChange={(event) => updateCreateValues({ slug: event.target.value })}
                  placeholder="unit-1-notes"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="cm-file" className="mb-1.5 block text-sm font-medium text-foreground">
                  File<span aria-hidden="true" className="ml-1 text-primary">*</span>
                </label>
                <Input
                  id="cm-file"
                  key={`file-input-${fileEpoch}`}
                  type="file"
                  accept=".pdf,.mp4,.webm,audio/*,application/pdf,video/*"
                  onChange={handleFileChange}
                  className="pt-2"
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  PDF or MP4/WebM up to 50 MB. Larger single files need chunked uploads in a future release.
                </p>
                {createState.fileError && (
                  <p role="alert" className="mt-2 text-sm text-destructive-foreground">{createState.fileError}</p>
                )}
                {createState.file && (
                  <p className="mt-2 text-sm text-muted-foreground">Selected: {createState.file.name}</p>
                )}
              </div>
              <div>
                <label htmlFor="cm-kind" className="mb-1.5 block text-sm font-medium text-foreground">
                  Material kind<span aria-hidden="true" className="ml-1 text-primary">*</span>
                </label>
                <select
                  id="cm-kind"
                  value={createState.values.kind ?? 'pdf'}
                  onChange={(event) => updateCreateValues({ kind: event.target.value })}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  {KIND_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="bg-card text-foreground">
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cm-access" className="mb-1.5 block text-sm font-medium text-foreground">
                  Access level<span aria-hidden="true" className="ml-1 text-primary">*</span>
                </label>
                <select
                  id="cm-access"
                  value={createState.values.accessLevel ?? 'registered'}
                  onChange={(event) => updateCreateValues({ accessLevel: event.target.value })}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  {ACCESS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="bg-card text-foreground">
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="cm-status" className="mb-1.5 block text-sm font-medium text-foreground">
                  Publication status<span aria-hidden="true" className="ml-1 text-primary">*</span>
                </label>
                <select
                  id="cm-status"
                  value={createState.values.status ?? 'draft'}
                  onChange={(event) => updateCreateValues({ status: event.target.value })}
                  className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
                >
                  {MATERIAL_STATUS_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value} className="bg-card text-foreground">
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
              {createError && (
                <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive-foreground sm:col-span-2">
                  {createError}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
                <button type="submit" disabled={createBusy} aria-busy={createBusy} className={buttonVariants({})}>
                  {createBusy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <UploadCloud className="size-4" aria-hidden="true" />}
                  {createBusy ? 'Uploading…' : 'Upload & create material'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setCreateState({ values: {}, file: null, fileError: '' })
                    setCreateError('')
                  }}
                  disabled={createBusy}
                  className={buttonVariants({ variant: 'outline' })}
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </Card>
      )}

      {loading ? (
        <div className="mt-6 space-y-3" aria-hidden="true">
          {Array.from({ length: 4 }, (_, index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 max-w-2xl rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center" role="alert">
          <p className="text-sm leading-6 text-foreground">{getAdminErrorMessage(error) || extractErrorMessage(error)}</p>
          <button type="button" onClick={reload} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            Try again
          </button>
        </div>
      ) : !data || data.length === 0 ? (
        <div className="mt-6 rounded-xl border border-border/80 bg-card/70 p-8 text-center">
          <p className="text-base font-medium text-foreground">No materials in this unit yet</p>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Add a YouTube link or upload a protected PDF/video to get started.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {data.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              unitId={unitId}
              busyId={editBusyId}
              setBusyId={setEditBusyId}
              onError={setActionError}
              onSuccess={setActionSuccess}
              onReload={reload}
              onTogglePublish={handleTogglePublish}
              onReorder={handleReorder}
              onDeleteRequest={() => setConfirmTarget(material)}
            />
          ))}
        </div>
      )}

      {confirmTarget && (
        <div className="mt-4">
          <AdminConfirm
            title={`Delete "${confirmTarget.title}"?`}
            description="The material record and its stored file are removed. This action cannot be undone."
            onConfirm={() => {
              setDeleting(true)
              void handleDelete(confirmTarget).finally(() => {
                setDeleting(false)
                setConfirmTarget(null)
              })
            }}
            onCancel={() => setConfirmTarget(null)}
            busy={deleting}
          />
        </div>
      )}
    </AdminShell>
  )
}

interface MaterialCardProps {
  material: AdminLearningMaterial
  unitId: string | undefined
  busyId: string | null
  setBusyId: (value: string | null) => void
  onError: (message: string) => void
  onSuccess: (message: string) => void
  onReload: () => void
  onTogglePublish: (material: AdminLearningMaterial) => Promise<void>
  onReorder: (material: AdminLearningMaterial, direction: 'up' | 'down') => Promise<void>
  onDeleteRequest: () => void
}

function MaterialCard({
  material,
  unitId,
  busyId,
  setBusyId,
  onError,
  onSuccess,
  onReload,
  onTogglePublish,
  onReorder,
  onDeleteRequest,
}: MaterialCardProps) {
  const [editing, setEditing] = useState(false)
  const [replaceFile, setReplaceFile] = useState<File | null>(null)
  const [editValues, setEditValues] = useState<AdminFormValues>({
    title: material.title,
    slug: material.slug,
    label: material.label ?? '',
    url: material.url ?? '',
    accessLevel: material.accessLevel,
    status: material.status,
  })

  const busy = busyId === material.id
  const Icon = material.kind === 'pdf' ? FileText : material.kind === 'video' ? PlayCircle : Link2

  function saveEdit(): void {
    if (!unitId) return
    setBusyId(material.id)
    onError('')
    onSuccess('')
    updateMaterial(
      material.id,
      {
        title: (editValues.title ?? '').trim(),
        slug: (editValues.slug ?? '').trim(),
        label: editValues.label ? editValues.label.trim() || null : null,
        sourceType: material.sourceType,
        url: material.sourceType === 'link' ? (editValues.url ?? '').trim() || null : null,
        accessLevel: editValues.accessLevel as 'public' | 'registered' | 'premium',
        status: editValues.status as 'draft' | 'published',
      },
      {
        existingStoragePath: material.storagePath,
        replaceWithFile: replaceFile ?? undefined,
        unitId,
        slug: (editValues.slug ?? '').trim() || material.slug,
      },
    )
      .then(() => {
        onSuccess(`"${editValues.title}" updated.`)
        setEditing(false)
        setReplaceFile(null)
        onReload()
      })
      .catch((reason: unknown) => onError(getAdminErrorMessage(reason)))
      .finally(() => setBusyId(null))
  }

  return (
    <Card className="border-border/80 bg-card/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-5" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-semibold text-foreground">{material.title}</h2>
              <Badge variant="secondary" className="text-muted-foreground">{material.kind}</Badge>
              <Badge variant="outline">{material.accessLevel}</Badge>
              <Badge variant={material.status === 'published' ? 'default' : 'outline'} className={material.status === 'published' ? 'border-primary/40 bg-primary/15 text-primary' : 'text-muted-foreground'}>
                {material.status}
              </Badge>
            </div>
            <p className="mt-1 break-all text-sm text-muted-foreground">
              {material.sourceType === 'file' ? `file: ${material.storagePath ?? ''}` : material.url}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={busy} onClick={() => setEditing((value) => !value)} aria-expanded={editing} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
            {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : 'Edit'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onTogglePublish(material)}
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
          >
            {material.status === 'published' ? 'Unpublish' : 'Publish'}
          </button>
          <button
            type="button"
            disabled={busy}
            aria-label={`Move ${material.title} up`}
            onClick={() => void onReorder(material, 'up')}
            className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8' })}
          >
            ↑
          </button>
          <button
            type="button"
            disabled={busy}
            aria-label={`Move ${material.title} down`}
            onClick={() => void onReorder(material, 'down')}
            className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8' })}
          >
            ↓
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onDeleteRequest}
            aria-label={`Delete ${material.title}`}
            className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8 text-destructive-foreground/80 hover:text-destructive-foreground' })}
          >
            ✕
          </button>
        </div>
      </div>

      {editing && (
        <div className="mt-4 border-t border-border/60 pt-4">
          <AdminEntityForm
            idPrefix={`edit-material-${material.id}`}
            fields={material.sourceType === 'link' ? [FIELDS_LINK[0], FIELDS_LINK[1], FIELDS_LINK[2], FIELDS_LINK[3], FIELDS_LINK[5], CONTENT_STATUS_FIELD] : [FIELDS_LINK[0], FIELDS_LINK[1], FIELDS_LINK[3], FIELDS_LINK[5], CONTENT_STATUS_FIELD]}
            values={editValues}
            onChange={setEditValues}
            onSubmit={saveEdit}
            onCancel={() => {
              setEditing(false)
              setReplaceFile(null)
            }}
            busy={busy}
            submitLabel="Save changes"
            error={undefined}
          />
          {material.sourceType === 'file' && (
            <div className="mt-4">
              <label htmlFor={`replace-${material.id}`} className="mb-1.5 block text-sm font-medium text-foreground">
                Replace stored file
              </label>
              <Input
                id={`replace-${material.id}`}
                type="file"
                accept=".pdf,.mp4,.webm,audio/*,application/pdf,video/*"
                onChange={(event) => setReplaceFile(event.target.files?.[0] ?? null)}
              />
              {replaceFile && <p className="mt-2 text-sm text-muted-foreground">Will be replaced with: {replaceFile.name}</p>}
            </div>
          )}
        </div>
      )}
    </Card>
  )
}
