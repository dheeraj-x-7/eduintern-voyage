import type { Session, User } from '@supabase/supabase-js'
import { createContext } from 'react'
import type * as authService from '@/services/authService'

export interface AuthContextValue {
  user: User | null
  session: Session | null
  loading: boolean
  /** True only when Supabase verified a password-recovery link in this tab. */
  passwordRecovery: boolean
  clearPasswordRecovery: () => void
  signUp: typeof authService.signUp
  signIn: typeof authService.signIn
  signOut: typeof authService.signOut
}

export const AuthContext = createContext<AuthContextValue | undefined>(undefined)
