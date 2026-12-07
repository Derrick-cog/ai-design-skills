import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'

import { SessionContext } from '../session'
import type { Session, SessionValue } from '../session'

export default function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)

  const value = useMemo<SessionValue>(
    () => ({
      session,
      signIn: (next: Session) => setSession(next),
      signOut: () => setSession(null),
    }),
    [session],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}
