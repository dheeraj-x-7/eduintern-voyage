import { LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import logo from '@/assets/logo/eduintern-voyage.png'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { useAuth } from '@/features/auth/useAuth'

// `comingSoon` pages exist as placeholders, so the link says so before the click.
const navigationItems = [
  { label: 'Home', to: '/', comingSoon: false },
  { label: 'Academics', to: '/academics', comingSoon: false },
  { label: 'Courses', to: '/courses', comingSoon: true },
  { label: 'Internships', to: '/internships', comingSoon: true },
  { label: 'About', to: '/about', comingSoon: false },
  { label: 'Contact', to: '/contact', comingSoon: false },
]

function ComingSoonTag() {
  return (
    <span className="ml-1.5 rounded-full border border-border/80 bg-secondary/70 px-1.5 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
      Soon
    </span>
  )
}

export function Navbar() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSigningOut, setIsSigningOut] = useState(false)
  const [signOutError, setSignOutError] = useState('')
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  async function handleSignOut() {
    setSignOutError('')
    setIsSigningOut(true)

    try {
      await signOut()
      setIsMenuOpen(false)
      navigate('/')
    } catch {
      setSignOutError('We could not sign you out. Please try again.')
    } finally {
      setIsSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/90 backdrop-blur-md">
      <nav
        aria-label="Primary navigation"
        className="mx-auto flex min-h-18 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          aria-label="EduIntern Voyage home"
          className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <img
            src={logo}
            alt="EduIntern Voyage"
            className="size-14 object-contain"
          />
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {navigationItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                cn(
                  'rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  isActive && 'bg-secondary text-foreground',
                )
              }
            >
              {item.label}
              {item.comingSoon && <ComingSoonTag />}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={user ? '/dashboard' : '/login'}
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            {user ? 'Dashboard' : 'Sign in'}
          </Link>
          {user && (
            <button
              type="button"
              onClick={handleSignOut}
              disabled={isSigningOut}
              aria-busy={isSigningOut}
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50 md:inline-flex"
            >
              <LogOut className="size-4" aria-hidden="true" />
              {isSigningOut ? 'Signing out…' : 'Sign out'}
            </button>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-label={isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isMenuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            {isMenuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </Button>
        </div>
      </nav>

      {signOutError && (
        <p role="alert" className="mx-auto w-full max-w-7xl px-4 pb-3 text-sm text-destructive-foreground sm:px-6 lg:px-8">
          {signOutError}
        </p>
      )}

      {isMenuOpen && (
        <div id="mobile-navigation" className="border-t border-border/80 px-4 pb-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1 pt-3">
            {navigationItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                    isActive && 'bg-secondary text-foreground',
                  )
                }
              >
                {item.label}
                {item.comingSoon && <ComingSoonTag />}
              </NavLink>
            ))}
            {user && (
              <button
                type="button"
                onClick={handleSignOut}
                disabled={isSigningOut}
                aria-busy={isSigningOut}
                className="mt-2 inline-flex items-center gap-2 rounded-lg border border-border/80 px-3 py-3 text-left text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50"
              >
                <LogOut className="size-4" aria-hidden="true" />
                {isSigningOut ? 'Signing out…' : 'Sign out'}
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
