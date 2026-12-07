# account-console

A small React frontend for the [`account-service`](../suncorp-devin-repo-3) REST
API — sign in, look up an account, and administer user roles.

## Requirements

- Node 20+
- The `account-service` backend running on <http://localhost:8080>

## Run

Start the backend first, from the service repo:

```bash
mvn spring-boot:run
```

Then start the frontend:

```bash
npm install
npm run dev
```

The console is served on <http://localhost:5173>.

If the backend is not running, signing in reports "Cannot reach the account
service on localhost:8080" rather than a raw gateway error. If it stops
answering part way through a session, the header flips to "API offline" and a
banner appears within fifteen seconds; both clear by themselves once the
service is back, without a reload or a new sign-in.

## Scripts

| Script | Purpose |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Typecheck (`tsc -b`) and production build |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with oxlint |

## How it talks to the API

`vite.config.ts` proxies `/api` to `localhost:8080`, so the browser only ever
makes same-origin requests and no CORS preflight is involved. All calls go
through [`src/api.ts`](src/api.ts), which is the only file that knows the
service's wire format.

| Screen | Endpoints |
|---|---|
| Sign in | `POST /api/login` |
| Accounts | `GET /api/accounts/{id}` |
| Users | `GET /api/admin/users`, `POST /api/users/{username}/role` |
| Header status | `GET /api/status` |

## Notes on the service's behaviour

The API shapes a few things unusually, and the client absorbs that rather than
spreading it through the UI:

- **Column names arrive in upper case.** The service returns raw JDBC row maps
  and H2 reports unquoted columns as `ID`, `TAX_ID`, `PASSWORD_HASH`. `api.ts`
  reads rows case-insensitively and maps them onto typed objects.
- **Failed logins return HTTP 200.** `/api/login` reports failure in the body
  as `{"authenticated": false, "error": "..."}`, so the client branches on the
  body, not the status code.
- **An unknown account id returns HTTP 500, not 404.** `queryForMap` throws
  when no row matches. `getAccount` translates that one case into a readable
  "no account found" message.
- **A stopped backend arrives as HTTP 502, not a failed request.** The dev
  server proxies `/api`, so when nothing is listening on :8080 the browser gets
  a gateway error from the proxy rather than a network failure. `api.ts` treats
  502/503/504 as "service unreachable".
- **There is no authorization.** The service permits all requests and performs
  no ownership check, so any signed-in user can read any account id and see
  every user record. The console reflects that rather than hiding it behind a
  UI-only gate: the Admin screen is available to every signed-in user.
- **The login token is not a credential.** `/api/login` returns a token, but no
  endpoint accepts or verifies one. It is held in session state for reference
  and is never sent back.

Two things the API returns are deliberately not rendered: `password_hash` from
`/api/admin/users` is dropped in the client, and `tax_id` is masked to its last
four characters. Neither is needed to drive the screens.

## Sessions

The signed-in user is held in React state only ([`src/session.ts`](src/session.ts)).
Reloading the page signs you out; nothing is written to `localStorage` or
`sessionStorage`.

## Layout

```
src/
  api.ts                      API client, types, row mapping
  session.ts                  Session context and useSession hook
  App.tsx                     Routes and the signed-in guard
  app.css                     Single stylesheet
  components/
    SessionProvider.tsx       Holds the session in state
    Layout.tsx                Header, nav, API status, sign out
  pages/
    Login.tsx                 POST /api/login
    Accounts.tsx              Account lookup by id
    Admin.tsx                 User list and role changes
```
