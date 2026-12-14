import { useEffect, useState } from "react"
import { fetchMe, logout } from "./api/admin"
import { getAccessToken } from "./api/client"
import { isAdminRole } from "./api/types"
import type { AdminPage } from "./components/AdminShell"
import { DashboardPage } from "./pages/DashboardPage"
import { LoginPage } from "./pages/LoginPage"
import { SalesPage } from "./pages/SalesPage"
import { SubscribersPage } from "./pages/SubscribersPage"
import "./App.css"

type Session = { name: string; email: string } | null

type Route = { page: AdminPage; userId: number | null }

function readRestoredPath(): string {
  const saved = sessionStorage.getItem("relay-admin-path")
  if (!saved) return window.location.pathname
  sessionStorage.removeItem("relay-admin-path")
  window.history.replaceState({}, "", saved)
  return saved
}

export function parseAdminPath(pathname: string): Route {
  const path = pathname.replace(/\/+$/, "") || "/"
  const detail = path.match(/^\/subscribers\/(\d+)$/)
  if (detail) return { page: "subscribers", userId: Number(detail[1]) }
  if (path === "/subscribers") return { page: "subscribers", userId: null }
  if (path === "/sales") return { page: "sales", userId: null }
  return { page: "metrics", userId: null }
}

function pathFor(route: Route): string {
  if (route.page === "subscribers" && route.userId != null) return `/subscribers/${route.userId}`
  if (route.page === "subscribers") return "/subscribers"
  if (route.page === "sales") return "/sales"
  return "/"
}

export default function App() {
  const [session, setSession] = useState<Session>(null)
  const [booting, setBooting] = useState(true)
  const [route, setRoute] = useState<Route>(() => parseAdminPath(readRestoredPath()))

  useEffect(() => {
    const onPop = () => setRoute(parseAdminPath(window.location.pathname))
    window.addEventListener("popstate", onPop)
    return () => window.removeEventListener("popstate", onPop)
  }, [])

  function go(next: Route) {
    const path = pathFor(next)
    if (window.location.pathname !== path) {
      window.history.pushState({}, "", path)
    }
    setRoute(next)
  }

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
          go({ page: "metrics", userId: null })
          setSession({ name, email })
        }}
      />
    )
  }

  if (route.page === "subscribers") {
    return (
      <SubscribersPage
        name={session.name}
        email={session.email}
        userId={route.userId}
        onLogout={() => setSession(null)}
        onNavigate={(page) => go({ page, userId: null })}
        onOpenUser={(userId) => go({ page: "subscribers", userId })}
      />
    )
  }

  if (route.page === "sales") {
    return (
      <SalesPage
        name={session.name}
        email={session.email}
        onLogout={() => setSession(null)}
        onNavigate={(page) => go({ page, userId: null })}
      />
    )
  }

  return (
    <DashboardPage
      name={session.name}
      email={session.email}
      onLogout={() => setSession(null)}
      onNavigate={(page) => go({ page, userId: null })}
    />
  )
}
