/**
 * Client for the account-service REST API.
 *
 * The service returns untyped JDBC row maps, and H2 reports unquoted column
 * names in upper case (ID, TAX_ID, PASSWORD_HASH). Rows are therefore read
 * case-insensitively and mapped onto the types below, so the rest of the app
 * never deals with database column names.
 *
 * A row is also merged over a per-type defaults map first, which keeps the
 * fallback for an absent column in one place instead of at every read.
 */

import { defaultsDeep } from 'lodash'

export type Status = {
  application: string
  version: string
  status: string
}

export type LoginResponse =
  | { authenticated: true; username: string; role: string; token: string }
  | { authenticated: false; error: string }

export type Account = {
  id: number
  owner: string
  email: string
  balance: number
  taxId: string
}

export type User = {
  id: number
  username: string
  role: string
}

export class ApiError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** Message and status used whenever the service cannot be reached at all. */
const UNREACHABLE = 'Cannot reach the account service on localhost:8080.'
export const UNREACHABLE_STATUS = 0

type Row = Record<string, unknown>

function isRecord(value: unknown): value is Row {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Reads a column from a JDBC row map regardless of its casing. */
function column(row: Row, name: string): unknown {
  const key = Object.keys(row).find((candidate) => candidate.toLowerCase() === name.toLowerCase())
  return key === undefined ? undefined : row[key]
}

function text(row: Row, name: string): string {
  const value = column(row, name)
  return value === undefined || value === null ? '' : String(value)
}

function number(row: Row, name: string): number {
  const value = Number(column(row, name))
  return Number.isFinite(value) ? value : 0
}

/** Columns the service leaves out of an incomplete row, keyed as H2 names them. */
const ACCOUNT_DEFAULTS: Row = { id: 0, owner: '', email: '', balance: 0, tax_id: '' }
const USER_DEFAULTS: Row = { id: 0, username: '', role: '' }

/**
 * Returns the row with any missing column filled in from `defaults`. Values the
 * service did send are left as they are, so this only ever adds keys.
 */
function withDefaults(row: Row, defaults: Row): Row {
  return defaultsDeep({}, row, defaults) as Row
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api${path}`, init)
  } catch {
    // fetch only rejects when the dev server itself is unreachable.
    throw new ApiError(UNREACHABLE, UNREACHABLE_STATUS)
  }

  // A stopped backend shows up as a gateway error from the dev-server proxy,
  // not as a failed fetch, so it has to be recognised here.
  if (response.status === 502 || response.status === 503 || response.status === 504) {
    throw new ApiError(UNREACHABLE, UNREACHABLE_STATUS)
  }

  const body: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    // Spring is configured with include-message=always, so the error body
    // carries a usable message for most failures.
    const message =
      isRecord(body) && typeof body.message === 'string' && body.message.length > 0
        ? body.message
        : `${response.status} ${response.statusText}`
    throw new ApiError(message, response.status)
  }

  return body as T
}

function post<T>(path: string, body: unknown): Promise<T> {
  return request<T>(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
}

export function getStatus(): Promise<Status> {
  return request<Status>('/status')
}

/**
 * The service answers 200 for both outcomes and reports failure in the body,
 * so callers must branch on `authenticated` rather than on the HTTP status.
 */
export function login(username: string, password: string): Promise<LoginResponse> {
  return post<LoginResponse>('/login', { username, password })
}

export async function getAccount(id: string): Promise<Account> {
  let row: Row
  try {
    row = await request<Row>(`/accounts/${encodeURIComponent(id)}`)
  } catch (error) {
    // An unknown id reaches queryForMap with no rows, which surfaces as a 500
    // rather than a 404. Translate it so the UI can show something sensible.
    if (error instanceof ApiError && /Incorrect result size/i.test(error.message)) {
      throw new ApiError(`No account found with id ${id}.`, 404)
    }
    throw error
  }

  const account = withDefaults(row, ACCOUNT_DEFAULTS)

  return {
    id: number(account, 'id'),
    owner: text(account, 'owner'),
    email: text(account, 'email'),
    balance: number(account, 'balance'),
    taxId: text(account, 'tax_id'),
  }
}

export async function listUsers(): Promise<User[]> {
  const rows = await request<Row[]>('/admin/users')
  return rows
    .map((row) => withDefaults(row, USER_DEFAULTS))
    .map((user) => ({
      id: number(user, 'id'),
      username: text(user, 'username'),
      role: text(user, 'role'),
    }))
}

export async function changeRole(username: string, role: string): Promise<void> {
  await post<unknown>(`/users/${encodeURIComponent(username)}/role`, { role })
}
