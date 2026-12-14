import type { ReactNode } from "react"

export type AdminPage = "metrics" | "subscribers" | "sales"

type Props = {
  page: AdminPage
  onNavigate: (page: AdminPage) => void
  name: string
  email: string
  onLogout: () => void
  onRefresh?: () => void
  refreshing?: boolean
  crumbs: string
  children: ReactNode
}

export function AdminShell({
  page,
  onNavigate,
  name,
  email,
  onLogout,
  onRefresh,
  refreshing,
  crumbs,
  children,
}: Props) {
  return (
    <div className="shell">
      <aside className="rail">
        <div className="logo">
          <img
            className="logo-mark"
            src="/brand/relayguy-avatar-circle-1024.png"
            alt=""
            width={30}
            height={30}
            draggable={false}
          />
          <span>RelayGuy</span>
        </div>
        <nav className="nav">
          <button
            type="button"
            className={page === "metrics" ? "on" : undefined}
            onClick={() => onNavigate("metrics")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19V5M10 19V9M16 19v-6M22 19V7" />
            </svg>
            Metrics
          </button>
          <button
            type="button"
            className={page === "subscribers" ? "on" : undefined}
            onClick={() => onNavigate("subscribers")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
            Subscribers
          </button>
          <button
            type="button"
            className={page === "sales" ? "on" : undefined}
            onClick={() => onNavigate("sales")}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
            Whop sales
          </button>
        </nav>
        <div className="rail-foot">
          <b>Admin</b>
          Platform KPIs and subscriber billing.
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="crumbs">
            RelayGuy / <b>{crumbs}</b>
          </div>
          <div className="top-right">
            {onRefresh ? (
              <button
                type="button"
                className="btn ghost"
                onClick={onRefresh}
                disabled={refreshing}
              >
                Refresh
              </button>
            ) : null}
            <div className="plan-pill" title={email}>
              <i />
              {name || email}
            </div>
            <button type="button" className="btn soft" onClick={onLogout}>
              Sign out
            </button>
          </div>
        </header>
        <div className="content">{children}</div>
      </div>
    </div>
  )
}
