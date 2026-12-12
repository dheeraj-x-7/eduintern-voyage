import type { ReactNode } from 'react'
import { ArrowLeft, LayoutDashboard, Landmark, GraduationCap, CalendarDays, BookOpen, Layers, FileStack, ShieldCheck } from 'lucide-react'
import { Link, NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'

function ChildLink({ to, icon: Icon, label }: { to: string; icon: typeof LayoutDashboard; label: string }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        cn(
          'rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
          isActive && 'bg-secondary text-foreground',
        )
      }
    >
      <span className="flex items-center gap-2">
        <Icon className="size-4" aria-hidden="true" />
        {label}
      </span>
    </NavLink>
  )
}

interface AdminShellProps {
  children: ReactNode
}

export function AdminShell({ children }: AdminShellProps) {
  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] flex-col bg-background">
      <div className="border-b border-border/80 bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to site
          </Link>
          <p className="inline-flex items-center gap-2 text-sm font-medium text-primary">
            <ShieldCheck className="size-4" aria-hidden="true" />
            Admin console
          </p>
        </div>
        <nav aria-label="Admin sections" className="mx-auto w-full max-w-7xl px-4 pb-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-1">
            <ChildLink to="/admin" icon={LayoutDashboard} label="Overview" />
            <ChildLink to="/admin/universities" icon={Landmark} label="Universities" />
            <ChildLink to="/admin/programs" icon={GraduationCap} label="Programs" />
            <ChildLink to="/admin/semesters" icon={CalendarDays} label="Semesters" />
            <ChildLink to="/admin/subjects" icon={BookOpen} label="Subjects" />
            <ChildLink to="/admin/units" icon={Layers} label="Units" />
            <ChildLink to="/admin/materials" icon={FileStack} label="Materials" />
          </div>
        </nav>
      </div>

      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">{children}</div>
    </div>
  )
}
