import { useEffect, useState } from "react"
import { fetchMe, logout } from "./api/admin"
import { getAccessToken } from "./api/client"
import { isAdminRole } from "./api/types"
import type { AdminPage } from "./components/AdminShell"
import { DashboardPage } from "./pages/DashboardPage"
import { LoginPage } from "./pages/LoginPage"
import { SubscribersPage } from "./pages/SubscribersPage"
import "./App.css"

type Session = { name: string; email: string } | null

export default function App() {
  const [session, setSession] = useState<Session>(null)
  const [booting, setBooting] = useState(true)
  const [page, setPage] = useState<AdminPage>("metrics")

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      setBooting(false)
      return
    }
    void fetchMe()
      .then((me) => {
        if (!isAdminRole(me.role)) {
          logout()
          setSession(null)
          return
        }
        setSession({ name: me.name || me.email, email: me.email })
      })
      .catch(() => {
        logout()
        setSession(null)
      })
      .finally(() => setBooting(false))
  }, [])

  if (booting) {
    return (
      <div className="boot">
        <div className="boot-mark">R</div>
        <p className="muted">Loading RelayGuy Admin…</p>
      </div>
    )
  }

  if (!session) {
    return (
      <LoginPage
        onSuccess={(name, email) => {
          setPage("metrics")
          setSession({ name, email })
        }}
      />
    )
  }

  if (page === "subscribers") {
    return (
      <SubscribersPage
        name={session.name}
        email={session.email}
        onLogout={() => setSession(null)}
        onNavigate={setPage}
      />
    )
  }

  return (
    <DashboardPage
      name={session.name}
      email={session.email}
      onLogout={() => setSession(null)}
      onNavigate={setPage}
    />
  )
}
