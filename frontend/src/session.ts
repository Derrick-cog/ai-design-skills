import { createContext, useContext } from 'react'

/**
 * The signed-in user, held in memory only — a page reload signs you out.
 *
 * `token` is whatever /api/login handed back. No endpoint accepts or verifies
 * a token, so it is kept for reference only and never sent anywhere.
 */
export type Session = {
  username: string
  role: string
  token: string
}

export type SessionValue = {
  session: Session | null
  signIn: (session: Session) => void
  signOut: () => void
}

export const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const value = useContext(SessionContext)
  if (value === null) {
    throw new Error('useSession must be called inside a SessionProvider')
  }
  return value
}
