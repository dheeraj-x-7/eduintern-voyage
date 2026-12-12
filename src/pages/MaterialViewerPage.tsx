import { AlertCircle, ArrowLeft, Download, ExternalLink, FileText, LoaderCircle, Lock, PlayCircle, RefreshCw } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { AcademicBreadcrumbs } from '@/components/academic/AcademicBreadcrumbs'
import { PageLoader } from '@/components/common/page-loader'
import { MaterialStage } from '@/components/material/MaterialStage'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/useAuth'
import { useMaterialLinkUrl } from '@/features/materials/useMaterialLinkUrl'
import { useSignedFileUrl } from '@/features/materials/useSignedFileUrl'
import { parseYouTubeUrl, youTubeWatchUrl } from '@/features/materials/youtube'
import { useAsyncData } from '@/hooks/useAsyncData'
import { getCatalogErrorMessage, getUnitWithMaterials } from '@/services/catalogService'
import { programPath, semesterPath, subjectPath, unitPath, universityPath } from '@/routes/academicPaths'

const DOWNLOAD_MESSAGE = 'Download feature will be available in the next version.'

function ViewerMessage({
  icon,
  title,
  children,
  backTo,
  backLabel,
  action,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
  backTo: string
  backLabel: string
  action?: ReactNode
}) {
  return (
    <section className="page-glow flex flex-1 items-center justify-center px-4 py-16">
      <Card className="max-w-xl border-border/80 bg-card/80 p-8 text-center" role="alert">
        <div className="mx-auto flex size-12 items-center justify-center rounded-lg bg-secondary text-muted-foreground">
          {icon}
        </div>
        <h1 className="mt-5 text-xl font-semibold text-foreground">{title}</h1>
        <div className="mt-3 text-sm leading-6 text-muted-foreground">{children}</div>
        {action}
        <Link
          to={backTo}
          className="mt-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>
      </Card>
    </section>
  )
}

export function MaterialViewerPage() {
  const {
    universitySlug,
    programSlug,
    semesterSlug,
    subjectSlug,
    unitSlug,
    materialSlug,
  } = useParams<{
    universitySlug: string
    programSlug: string
    semesterSlug: string
    subjectSlug: string
    unitSlug: string
    materialSlug: string
  }>()
  const { user } = useAuth()
  const location = useLocation()

  const unitHref =
    universitySlug && programSlug && semesterSlug && subjectSlug && unitSlug
      ? unitPath(universitySlug, programSlug, semesterSlug, subjectSlug, unitSlug)
      : '/academics'

  const { data, loading, error, reload } = useAsyncData(
    () =>
      universitySlug && programSlug && semesterSlug && subjectSlug && unitSlug
        ? getUnitWithMaterials(universitySlug, programSlug, semesterSlug, subjectSlug, unitSlug)
        : Promise.resolve(null),
    [universitySlug, programSlug, semesterSlug, subjectSlug, unitSlug],
  )

  // Only trust data that belongs to this exact route, so a slow new unit cannot
  // show another university's material under this URL.
  const unitData =
    data &&
    data.university.slug === universitySlug &&
    data.program.slug === programSlug &&
    data.semester.slug === semesterSlug &&
    data.subject.slug === subjectSlug &&
    data.unit.slug === unitSlug
      ? data
      : null

  const material = unitData?.learningMaterials.find((item) => item.slug === materialSlug) ?? null
  const isPremium = material?.accessLevel === 'premium'
  const requiresSignIn = material?.accessLevel === 'registered' && !user
  const resolvesFile = material?.sourceType === 'file' && !isPremium && !requiresSignIn

  // Uploaded files are resolved through an access-checked database function;
  // the signed link lives only in memory.
  const file = useSignedFileUrl(resolvesFile ? material.id : null)

  // External destinations are never part of the catalogue response: the
  // resolver applies the same access rules as the table policies.
  const resolvesLink = Boolean(material) && material?.sourceType === 'link' && !isPremium && !requiresSignIn
  const link = useMaterialLinkUrl(resolvesLink && material ? material : null)
  const [downloadNotice, setDownloadNotice] = useState('')

  const externalHref = link.url ?? undefined
  const youTubeResource =
    material && material.sourceType === 'link' && material.kind === 'video' && externalHref
      ? parseYouTubeUrl(externalHref)
      : null

  useEffect(() => {
    document.title = material ? `${material.title} | EduIntern Voyage` : 'Learning Material | EduIntern Voyage'
  }, [material])

  if (loading) {
    return <PageLoader label="Loading material" />
  }

  if (error || !unitData) {
    return (
      <ViewerMessage
        icon={<AlertCircle className="size-5" aria-hidden="true" />}
        title="Material unavailable"
        backTo={unitHref}
        backLabel="Back to the unit"
        action={
          <button
            type="button"
            onClick={reload}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
        }
      >
        {getCatalogErrorMessage(error)}
      </ViewerMessage>
    )
  }

  if (!material) {
    return (
      <ViewerMessage
        icon={<FileText className="size-5" aria-hidden="true" />}
        title="Material not found"
        backTo={unitHref}
        backLabel="Back to the unit"
      >
        This learning material is no longer listed for the unit — it may have been unpublished or removed.
      </ViewerMessage>
    )
  }

  if (isPremium) {
    return (
      <ViewerMessage
        icon={<Lock className="size-5" aria-hidden="true" />}
        title="Planned for a future version"
        backTo={unitHref}
        backLabel="Back to the unit"
      >
        Premium learning materials are not part of EduIntern Voyage yet. This resource will unlock when the
        feature is released.
      </ViewerMessage>
    )
  }

  if (requiresSignIn) {
    // Send the visitor to sign in, then bring them straight back here.
    return <Navigate to="/login" state={{ from: { pathname: location.pathname } }} replace />
  }

  const MaterialIcon = material.kind === 'pdf' ? FileText : PlayCircle

  if (material.sourceType === 'link' && !link.loading && !link.error && !externalHref) {
    return (
      <ViewerMessage
        icon={<Lock className="size-5" aria-hidden="true" />}
        title="Material unavailable"
        backTo={unitHref}
        backLabel="Back to the unit"
      >
        This material is not available to your account. It may have been unpublished, or it may require a different
        access level.
      </ViewerMessage>
    )
  }

  if (material.sourceType === 'link' && link.error) {
    return (
      <ViewerMessage
        icon={<AlertCircle className="size-5" aria-hidden="true" />}
        title="Material unavailable"
        backTo={unitHref}
        backLabel="Back to the unit"
        action={
          <button
            type="button"
            onClick={link.reload}
            className="mt-6 inline-flex items-center gap-2 rounded-lg border border-input px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
        }
      >
        {getCatalogErrorMessage(link.error)}
      </ViewerMessage>
    )
  }

  const viewerMaterial = { ...material, url: externalHref }

  return (
    <section className="page-glow flex flex-1 flex-col px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <div className="mx-auto w-full max-w-5xl">
        <AcademicBreadcrumbs
          className="mb-6"
          items={[
            { label: 'Academic Learning', to: '/academics' },
            {
              label: unitData.university.name,
              to: universityPath(unitData.university.slug),
            },
            {
              label: unitData.program.name,
              to: programPath(unitData.university.slug, unitData.program.slug),
            },
            {
              label: unitData.semester.title,
              to: semesterPath(unitData.university.slug, unitData.program.slug, unitData.semester.slug),
            },
            {
              label: unitData.subject.title,
              to: subjectPath(
                unitData.university.slug,
                unitData.program.slug,
                unitData.semester.slug,
                unitData.subject.slug,
              ),
            },
            { label: unitData.unit.title, to: unitHref },
            { label: material.title },
          ]}
        />

        <Link
          to={unitHref}
          className="inline-flex items-center gap-2 rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to {unitData.unit.title}
        </Link>

        <header className="mt-5 flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-4">
            <div
              aria-hidden="true"
              className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"
            >
              <MaterialIcon className="size-5" />
            </div>
            <div className="min-w-0">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
                {material.title}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                {unitData.subject.title} · {unitData.unit.title}
                {material.label ? <> · {material.label}</> : null}
              </p>
              {material.description && (
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">{material.description}</p>
              )}
            </div>
          </div>

          {youTubeResource ? (
            <a
              href={youTubeWatchUrl(youTubeResource)}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-input px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Open on YouTube
            </a>
          ) : externalHref ? (
            <a
              href={externalHref}
              target="_blank"
              rel="noreferrer noopener"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-input px-3 py-2 text-xs font-medium text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <ExternalLink className="size-3.5" aria-hidden="true" />
              Open source
            </a>
          ) : null}
        </header>

        <div className="mt-6">
          <Card className="overflow-hidden border-border/80 bg-card/80 p-0 shadow-md">
            {material.sourceType === 'link' && link.loading ? (
              <div className="flex min-h-56 flex-col items-center justify-center gap-3 p-8">
                <LoaderCircle className="size-6 animate-spin text-primary" aria-hidden="true" />
                <p className="text-sm text-muted-foreground" role="status">Checking access to this material…</p>
              </div>
            ) : (
              <MaterialStage material={viewerMaterial} file={file} />
            )}
          </Card>
        </div>

        <div className="mx-auto mt-6 max-w-3xl rounded-xl border border-border/80 bg-card/60 p-4 text-center">
          {material.kind === 'pdf' && (
            <>
              <button
                type="button"
                onClick={() => setDownloadNotice(DOWNLOAD_MESSAGE)}
                className="inline-flex items-center gap-2 rounded-lg text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <Download className="size-4" aria-hidden="true" />
                Download
              </button>
              {downloadNotice && (
                <p role="status" className="mt-2 text-sm text-primary">
                  {downloadNotice}
                </p>
              )}
            </>
          )}
          <p className="mt-3 text-xs leading-5 text-muted-foreground">
            This interface is view-only. As with any in-browser viewer, the browser itself can always save what
            it displays — this is a product choice, not technical protection.
          </p>
        </div>
      </div>
    </section>
  )
}
