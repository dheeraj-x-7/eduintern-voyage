import type { Session, User } from '@supabase/supabase-js'
import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { PageLoader } from '@/components/common/page-loader'
import { initialAuthCallback, supabase } from '@/lib/supabase'
import * as authService from '@/services/authService'
import { AuthContext } from '@/features/auth/AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))
  // A recovery link is detected from the URL captured at startup, so a normal
  // signed-in session can never be used as proof of a password reset.
  const [passwordRecovery, setPasswordRecovery] = useState(
    initialAuthCallback.type === 'recovery',
  )
  const clearPasswordRecovery = useCallback(() => setPasswordRecovery(false), [])

  useEffect(() => {
    if (!supabase) {
      return
    }

    let isMounted = true

    void authService.getCurrentSession()
      .then((currentSession) => {
        if (isMounted) {
          setSession(currentSession)
          setUser(currentSession?.user ?? null)
        }
      })
      .catch(() => {
        if (isMounted) {
          setSession(null)
          setUser(null)
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    const { data: listener } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!isMounted) return

      setSession(nextSession)
      setUser(nextSession?.user ?? null)

      if (event === 'PASSWORD_RECOVERY') {
        setPasswordRecovery(true)
      } else if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') {
        // A normal sign-in or sign-out ends any recovery flow this tab held.
        setPasswordRecovery(false)
      }
    })

    return () => {
      isMounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (loading) {
    return <PageLoader label="Checking your session" />
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        passwordRecovery,
        clearPasswordRecovery,
        signUp: authService.signUp,
        signIn: authService.signIn,
        signOut: authService.signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
