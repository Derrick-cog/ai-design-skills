import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'

import { ApiError, login } from '../api'
import { useSession } from '../session'

export default function LoginPage() {
  const { signIn } = useSession()
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    try {
      const result = await login(username, password)

      if (!result.authenticated) {
        setError(result.error)
        return
      }

      signIn({ username: result.username, role: result.role, token: result.token })
      navigate('/accounts', { replace: true })
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Sign-in failed.')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="login">
      <form className="card login__card" onSubmit={handleSubmit}>
        <div className="brand brand--stacked">
          <span className="brand__mark" aria-hidden="true" />
          <span className="brand__name">Account Console</span>
        </div>

        <label className="field">
          <span className="field__label">Username</span>
          <input
            className="field__input"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Password</span>
          <input
            className="field__input"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        {error !== null && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="button button--primary" disabled={pending}>
          {pending ? 'Signing in…' : 'Sign in'}
        </button>

        <p className="login__hint">
          Local development instance. Seeded accounts are listed in the service&rsquo;s{' '}
          <code>data.sql</code>.
        </p>
      </form>
    </div>
  )
}
