import { useCallback, useEffect, useState } from 'react'

import { ApiError, changeRole, listUsers } from '../api'
import type { User } from '../api'

const ROLES = ['USER', 'ADMIN']

export default function AdminPage() {
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [savingUser, setSavingUser] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      setUsers(await listUsers())
      setError(null)
    } catch (caught) {
      setUsers([])
      setError(caught instanceof ApiError ? caught.message : 'Could not load users.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Fetching the user list is exactly what this screen is for, and every
    // state update inside load() happens after the request resolves.
    // oxlint-disable-next-line react/set-state-in-effect
    void load()
  }, [load])

  async function handleRoleChange(username: string, role: string) {
    setSavingUser(username)
    try {
      await changeRole(username, role)
      await load()
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Could not update the role.')
    } finally {
      setSavingUser(null)
    }
  }

  return (
    <section className="page">
      <header className="page__header">
        <h1 className="page__title">Users</h1>
        <p className="page__subtitle">
          Every user record the service holds. Roles can be changed from here, and the endpoint
          accepts the change from any caller.
        </p>
      </header>

      {error !== null && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Id</th>
              <th scope="col">Username</th>
              <th scope="col">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.username}>
                <td className="table__id">{user.id}</td>
                <td>{user.username}</td>
                <td>
                  <select
                    className="field__input field__input--select"
                    value={user.role}
                    disabled={savingUser !== null}
                    onChange={(event) => void handleRoleChange(user.username, event.target.value)}
                    aria-label={`Role for ${user.username}`}
                  >
                    {ROLES.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {!loading && users.length === 0 && error === null && (
          <p className="table__empty">No users returned.</p>
        )}
        {loading && <p className="table__empty">Loading users…</p>}
      </div>
    </section>
  )
}
