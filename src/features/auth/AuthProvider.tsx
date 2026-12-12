import type { Session, User } from '@supabase/supabase-js'
import { useEffect, useState, type ReactNode } from 'react'
import { PageLoader } from '@/components/common/page-loader'
import { supabase } from '@/lib/supabase'
import * as authService from '@/services/authService'
import { AuthContext } from '@/features/auth/AuthContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [session, setSession] = useState<Session | null>(null)
  const [loading, setLoading] = useState(Boolean(supabase))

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

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isMounted) {
        setSession(nextSession)
        setUser(nextSession?.user ?? null)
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
        signUp: authService.signUp,
        signIn: authService.signIn,
        signOut: authService.signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
