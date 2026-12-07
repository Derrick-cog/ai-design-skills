import { useState } from 'react'
import type { FormEvent } from 'react'

import { ApiError, getAccount } from '../api'
import type { Account } from '../api'

const currency = new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD' })

/** Shows only the final group of a tax id — the UI never needs the whole value. */
function maskTaxId(taxId: string): string {
  if (taxId.length <= 4) return taxId
  return `${'•'.repeat(taxId.length - 4)}${taxId.slice(-4)}`
}

export default function AccountsPage() {
  const [accountId, setAccountId] = useState('1')
  const [account, setAccount] = useState<Account | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setPending(true)

    try {
      setAccount(await getAccount(accountId.trim()))
    } catch (caught) {
      setAccount(null)
      setError(caught instanceof ApiError ? caught.message : 'Lookup failed.')
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="page">
      <header className="page__header">
        <h1 className="page__title">Accounts</h1>
        <p className="page__subtitle">
          Look up any account by its id. The service applies no ownership check, so every signed-in
          user can read every account.
        </p>
      </header>

      <form className="card toolbar" onSubmit={handleSubmit}>
        <label className="field field--inline">
          <span className="field__label">Account id</span>
          <input
            className="field__input"
            name="accountId"
            inputMode="numeric"
            value={accountId}
            onChange={(event) => setAccountId(event.target.value)}
            required
          />
        </label>
        <button type="submit" className="button button--primary" disabled={pending}>
          {pending ? 'Looking up…' : 'Look up'}
        </button>
      </form>

      {error !== null && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}

      {account !== null && (
        <article className="card account">
          <header className="account__header">
            <h2 className="account__owner">{account.owner}</h2>
            <span className="account__id">Account #{account.id}</span>
          </header>

          <dl className="details">
            <div className="details__row">
              <dt>Balance</dt>
              <dd className="details__figure">{currency.format(account.balance)}</dd>
            </div>
            <div className="details__row">
              <dt>Email</dt>
              <dd>{account.email}</dd>
            </div>
            <div className="details__row">
              <dt>Tax id</dt>
              <dd>{maskTaxId(account.taxId)}</dd>
            </div>
          </dl>
        </article>
      )}
    </section>
  )
}
