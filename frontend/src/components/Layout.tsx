import { useEffect, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'

import { ApiError, UNREACHABLE_STATUS, getStatus } from '../api'
import type { Status } from '../api'
import { useSession } from '../session'

/** How often the header re-checks that the service is still answering. */
const STATUS_INTERVAL_MS = 15_000

export default function Layout() {
  const { session, signOut } = useSession()
  const navigate = useNavigate()
  const [status, setStatus] = useState<Status | null>(null)
  const [unreachable, setUnreachable] = useState(false)

  useEffect(() => {
    let cancelled = false

    // Polled rather than fetched once, so the header still notices a service
    // that stops answering part way through a session.
    function check() {
      getStatus().then(
        (next) => {
          if (cancelled) return
          setStatus(next)
          setUnreachable(false)
        },
        (error: unknown) => {
          if (cancelled) return
          setStatus(null)
          setUnreachable(error instanceof ApiError && error.status === UNREACHABLE_STATUS)
        },
      )
    }

    check()
    const timer = setInterval(check, STATUS_INTERVAL_MS)

    return () => {
      cancelled = true
      clearInterval(timer)
    }
  }, [])

  function handleSignOut() {
    signOut()
    navigate('/login', { replace: true })
  }

  return (
    <div className="shell">
      <header className="shell__header">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">Account Console</span>
        </div>

        <nav className="nav">
          <NavLink to="/accounts" className="nav__link">
            Accounts
          </NavLink>
          <NavLink to="/admin" className="nav__link">
            Admin
          </NavLink>
        </nav>

        <div className="shell__account">
          <span className={status === null ? 'pill pill--down' : 'pill pill--up'}>
            {status === null ? 'API offline' : `API ${status.status}`}
          </span>
          <span className="shell__user">
            {session?.username}
            <span className="shell__role">{session?.role}</span>
          </span>
          <button type="button" className="button button--ghost" onClick={handleSignOut}>
            Sign out
          </button>
        </div>
      </header>

      {unreachable && (
        <p className="banner" role="status">
          The account service is not responding on <code>localhost:8080</code>. Start it with{' '}
          <code>mvn spring-boot:run</code> — this banner clears on its own once it answers.
        </p>
      )}

      <main className="shell__main">
        <Outlet />
      </main>

      <footer className="shell__footer">
        {status === null
          ? 'account-service — status unknown'
          : `${status.application} ${status.version}`}
      </footer>
    </div>
  )
}
