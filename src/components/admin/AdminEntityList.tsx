import {
  ChevronDown,
  ChevronRight,
  LoaderCircle,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Skeleton } from '@/components/common/skeleton'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { buttonVariants } from '@/components/ui/button-variants'
import { type AdminFieldDef, type AdminFormValues } from '@/components/admin/adminFormFields'
import { cn } from '@/lib/utils'

// ---------------------------------------------------------------------------
// Field definitions driving the shared form
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Form
// ---------------------------------------------------------------------------
export interface AdminEntityFormProps {
  fields: AdminFieldDef[]
  values: AdminFormValues
  onChange: (values: AdminFormValues) => void
  onSubmit: () => void
  onCancel?: () => void
  busy: boolean
  submitLabel: string
  error?: string
  idPrefix: string
}

export function AdminEntityForm({
  fields,
  values,
  onChange,
  onSubmit,
  onCancel,
  busy,
  submitLabel,
  error,
  idPrefix,
}: AdminEntityFormProps) {
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit()
      }}
      className="grid gap-4 sm:grid-cols-2"
      noValidate
    >
      {fields.map((field) => {
        const fieldId = `${idPrefix}-${field.name}`
        const value = values[field.name] ?? ''

        return (
          <div key={field.name} className={field.type === 'textarea' ? 'sm:col-span-2' : undefined}>
            <label htmlFor={fieldId} className="mb-1.5 flex items-center justify-between text-sm font-medium text-foreground">
              <span>
                {field.label}
                {field.required && <span aria-hidden="true" className="ml-1 text-primary">*</span>}
              </span>
              {!field.required && <span className="text-xs font-normal text-muted-foreground">Optional</span>}
            </label>
            {field.type === 'textarea' ? (
              <textarea
                id={fieldId}
                rows={3}
                value={value}
                onChange={(event) => onChange({ ...values, [field.name]: event.target.value })}
                placeholder={field.placeholder}
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-sm text-foreground shadow-sm placeholder:text-muted-foreground focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30 disabled:opacity-50"
              />
            ) : field.type === 'select' ? (
              <select
                id={fieldId}
                value={value}
                onChange={(event) => onChange({ ...values, [field.name]: event.target.value })}
                className="flex h-10 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground shadow-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
              >
                {(field.options ?? []).map((option) => (
                  <option key={option.value} value={option.value} className="bg-card text-foreground">
                    {option.label}
                  </option>
                ))}
              </select>
            ) : field.type === 'number' ? (
              <Input
                id={fieldId}
                type="number"
                min={0}
                value={value}
                onChange={(event) => onChange({ ...values, [field.name]: event.target.value })}
                className="mt-0"
              />
            ) : (
              <Input
                id={fieldId}
                type="text"
                value={value}
                onChange={(event) => onChange({ ...values, [field.name]: event.target.value })}
                placeholder={field.placeholder}
              />
            )}
            {field.helper && <p className="mt-1.5 text-xs text-muted-foreground">{field.helper}</p>}
          </div>
        )
      })}

      {error && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm leading-6 text-destructive-foreground sm:col-span-2">
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 sm:col-span-2">
        <button type="submit" disabled={busy} aria-busy={busy} className={buttonVariants({})}>
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
          {busy ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={busy}
            className={buttonVariants({ variant: 'outline' })}
          >
            <X className="size-4" aria-hidden="true" />
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}

// ---------------------------------------------------------------------------
// Inline confirm for destructive actions
// ---------------------------------------------------------------------------
export interface AdminConfirmProps {
  title: string
  description: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
  busy: boolean
}

export function AdminConfirm({ title, description, confirmLabel = 'Delete', onConfirm, onCancel, busy }: AdminConfirmProps) {
  return (
    <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-4" role="alertdialog" aria-label={title}>
      <p className="text-sm font-semibold text-foreground">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={onConfirm}
          disabled={busy}
          aria-busy={busy}
          className={buttonVariants({ variant: 'destructive', size: 'sm' })}
        >
          {busy ? <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> : <Trash2 className="size-4" aria-hidden="true" />}
          {busy ? 'Deleting...' : confirmLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={busy}
          className={buttonVariants({ variant: 'outline', size: 'sm' })}
        >
          Keep it
        </button>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------------------
// List card + page assembly
// ---------------------------------------------------------------------------
export interface AdminEntityRow<T> {
  item: T
  title: string
  meta?: string
  status?: 'draft' | 'published'
  linkTo?: string
  linkLabel?: string
}

export interface AdminEntityListProps<T extends { id: string }> {
  heading: string
  description?: string
  parentBreadcrumbs?: { label: string; to: string }[]
  rows: AdminEntityRow<T>[] | null
  loading: boolean
  listError?: string
  actionError?: string
  actionSuccess?: string
  onReload: () => void
  onToggleStatus?: (row: AdminEntityRow<T>) => Promise<void>
  onDelete: (row: AdminEntityRow<T>) => Promise<void>
  onReorder?: (row: AdminEntityRow<T>, direction: 'up' | 'down') => Promise<void>
  createButtonLabel: string
  createForm?: ReactNode
  renderEditForm?: (row: AdminEntityRow<T>, close: () => void) => ReactNode
  emptyState: ReactNode
  skeletonRows?: number
}

function StatusBadge({ status }: { status: 'draft' | 'published' | undefined }) {
  if (!status) return null
  if (status === 'published') {
    return <Badge variant="default" className="border-primary/40 bg-primary/15 text-primary">Published</Badge>
  }
  return <Badge variant="secondary" className="text-muted-foreground">Draft</Badge>
}

export function AdminEntityList<T extends { id: string }>({
  heading,
  description,
  parentBreadcrumbs,
  rows,
  loading,
  listError,
  actionError,
  actionSuccess,
  onReload,
  onToggleStatus,
  onDelete,
  onReorder,
  createButtonLabel,
  createForm,
  renderEditForm,
  emptyState,
  skeletonRows = 4,
}: AdminEntityListProps<T>) {
  const [creating, setCreating] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [confirmTarget, setConfirmTarget] = useState<AdminEntityRow<T> | null>(null)
  const confirmBusy = pendingAction === 'confirm'

  return (
    <div>
      {parentBreadcrumbs && parentBreadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground">
            {parentBreadcrumbs.map((crumb, index) => (
              <li key={crumb.to} className="flex items-center gap-1">
                <Link
                  to={crumb.to}
                  className="rounded transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {crumb.label}
                </Link>
                <ChevronRight className="size-3.5 last:hidden" aria-hidden="true" />
                {index === parentBreadcrumbs.length - 1 && (
                  <span className="sr-only">{heading}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">{heading}</h1>
          {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">{description}</p>}
        </div>
        {createForm && !creating && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className={buttonVariants({})}
          >
            <Plus className="size-4" aria-hidden="true" />
            {createButtonLabel}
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

      {creating && createForm && (
        <Card className="mt-6 border-border/80 bg-card/80 p-5 sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-foreground">{createButtonLabel}</h2>
          {createForm}
        </Card>
      )}

      {listError ? (
        <div className="mt-8 max-w-2xl rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-center" role="alert">
          <p className="text-sm leading-6 text-foreground">{listError}</p>
          <button
            type="button"
            onClick={onReload}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'mt-4')}
          >
            Try again
          </button>
        </div>
      ) : loading ? (
        <div className="mt-6 space-y-3" aria-hidden="true">
          {Array.from({ length: skeletonRows }, (_, index) => (
            <Skeleton key={index} className="h-20 w-full" />
          ))}
        </div>
      ) : !rows || rows.length === 0 ? (
        emptyState
      ) : (
        <div className="mt-6 space-y-3">
          {rows.map((row) => {
            const busyThis = pendingAction === row.item.id

            return (
              <Card key={row.item.id} className="border-border/80 bg-card/80 p-4 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-foreground">{row.title}</h2>
                      <StatusBadge status={row.status} />
                    </div>
                    {row.meta && <p className="mt-1 text-sm text-muted-foreground">{row.meta}</p>}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {row.linkTo && (
                      <Link
                        to={row.linkTo}
                        className={buttonVariants({ variant: 'secondary', size: 'sm' })}
                      >
                        {row.linkLabel ?? 'Manage'}
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </Link>
                    )}
                    {renderEditForm && (
                      <button
                        type="button"
                        disabled={busyThis}
                        aria-expanded={editingId === row.item.id}
                        onClick={() => setEditingId((current) => (current === row.item.id ? null : row.item.id))}
                        className={buttonVariants({ variant: 'outline', size: 'sm' })}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </button>
                    )}
                    {onToggleStatus && (
                      <button
                        type="button"
                        disabled={busyThis}
                        onClick={() => {
                          setPendingAction(row.item.id)
                          void onToggleStatus(row).finally(() => setPendingAction(null))
                        }}
                        className={buttonVariants({ variant: 'outline', size: 'sm' })}
                      >
                        {busyThis && <LoaderCircle className="size-3.5 animate-spin" aria-hidden="true" />}
                        {row.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                    )}
                    {onReorder && (
                      <div className="flex gap-1" role="group" aria-label={`Reorder ${row.title}`}>
                        <button
                          type="button"
                          disabled={busyThis}
                          aria-label={`Move ${row.title} up`}
                          onClick={() => {
                            setPendingAction(row.item.id)
                            void onReorder(row, 'up').finally(() => setPendingAction(null))
                          }}
                          className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8' })}
                        >
                          <ChevronDown className="size-4 rotate-180" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          disabled={busyThis}
                          aria-label={`Move ${row.title} down`}
                          onClick={() => {
                            setPendingAction(row.item.id)
                            void onReorder(row, 'down').finally(() => setPendingAction(null))
                          }}
                          className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8' })}
                        >
                          <ChevronDown className="size-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                    <button
                      type="button"
                      onClick={() => setConfirmTarget(row)}
                      disabled={busyThis}
                      aria-label={`Delete ${row.title}`}
                      className={buttonVariants({ variant: 'ghost', size: 'icon', className: 'size-8 text-destructive-foreground/80 hover:text-destructive-foreground' })}
                    >
                      <Trash2 className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {editingId === row.item.id && renderEditForm && (
                  <div className="mt-4 border-t border-border/60 pt-4">
                    {renderEditForm(row, () => setEditingId(null))}
                  </div>
                )}

                {confirmTarget?.item.id === row.item.id && (
                  <div className="mt-4">
                    <AdminConfirm
                      title={`Delete "${row.title}"?`}
                      description="This removes the item and everything nested inside it. This action cannot be undone."
                      onConfirm={() => {
                        setPendingAction('confirm')
                        void onDelete(row).finally(() => {
                          setPendingAction(null)
                          setConfirmTarget(null)
                        })
                      }}
                      onCancel={() => setConfirmTarget(null)}
                      busy={confirmBusy}
                    />
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}


