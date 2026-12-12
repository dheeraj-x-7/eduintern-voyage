import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { cn } from '@/lib/utils'

export interface BreadcrumbItem {
  label: string
  /** Omit on the current page; the last item is always rendered as current. */
  to?: string
}

interface AcademicBreadcrumbsProps {
  items: BreadcrumbItem[]
  className?: string
}

/** Shared breadcrumb trail for the academic hierarchy pages and the viewer. */
export function AcademicBreadcrumbs({ items, className }: AcademicBreadcrumbsProps) {
  return (
    <nav aria-label="Breadcrumb" className={cn('text-sm text-muted-foreground', className)}>
      <ol className="flex flex-wrap items-center gap-1">
        {items.map((item, index) => {
          const isCurrent = index === items.length - 1

          return (
            <li key={`${index}-${item.label}`} className="flex items-center gap-1">
              {index > 0 && <ChevronRight className="size-4 shrink-0" aria-hidden="true" />}
              {item.to && !isCurrent ? (
                <Link
                  to={item.to}
                  className="rounded transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                >
                  {item.label}
                </Link>
              ) : (
                <span
                  aria-current={isCurrent ? 'page' : undefined}
                  className={cn('min-w-0 truncate', isCurrent && 'font-medium text-foreground')}
                  title={item.label}
                >
                  {item.label}
                </span>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
