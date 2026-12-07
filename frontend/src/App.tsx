import type { ReactElement } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'

import Layout from './components/Layout'
import SessionProvider from './components/SessionProvider'
import AccountsPage from './pages/Accounts'
import AdminPage from './pages/Admin'
import LoginPage from './pages/Login'
import { useSession } from './session'

/** Sends anyone without a session back to the sign-in screen. */
function RequireSession({ children }: { children: ReactElement }) {
  const { session } = useSession()
  return session === null ? <Navigate to="/login" replace /> : children
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route
            element={
              <RequireSession>
                <Layout />
              </RequireSession>
            }
          >
            <Route path="/accounts" element={<AccountsPage />} />
            <Route path="/admin" element={<AdminPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/accounts" replace />} />
        </Routes>
      </BrowserRouter>
    </SessionProvider>
  )
}
