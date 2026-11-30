import { useCallback, useEffect, useState } from "react"
import { fetchAdminMetrics, logout } from "../api/admin"
import { ApiError } from "../api/client"
import type { AdminMetrics } from "../api/types"
import { MetricTile } from "../components/MetricTile"

type Props = {
  name: string
  email: string
  onLogout: () => void
}

function fmtCount(n: number | undefined): string {
  if (n == null || Number.isNaN(n)) return "—"
  return n.toLocaleString()
}

export function DashboardPage({ name, email, onLogout }: Props) {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await fetchAdminMetrics()
      setMetrics(data)
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.code === 403
            ? "Admin access required."
            : err.message
          : err instanceof Error
            ? err.message
            : "Could not load metrics"
      setError(msg)
      setMetrics(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  function handleLogout() {
    logout()
    onLogout()
  }

  const yt = metrics?.youtube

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
          <a className="on" href="#metrics">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19V5M10 19V9M16 19v-6M22 19V7" />
            </svg>
            Metrics
          </a>
        </nav>
        <div className="rail-foot">
          <b>Admin</b>
          Platform KPIs only. No CRM, no extra modules.
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="crumbs">
            RelayGuy / <b>Admin</b>
          </div>
          <div className="top-right">
            <button type="button" className="btn ghost" onClick={() => void load()} disabled={loading}>
              Refresh
            </button>
            <div className="plan-pill" title={email}>
              <i />
              {name || email}
            </div>
            <button type="button" className="btn soft" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </header>

        <div className="content" id="metrics">
          <h1 className="page-title">Admin</h1>
          <p className="muted page-lead">What gets built, what gets listed, what sells.</p>

          {error ? (
            <div className="note warn" style={{ marginBottom: 22 }}>
              {error}
            </div>
          ) : null}

          <div className="tiles" style={{ marginBottom: 22 }}>
            <MetricTile label="Subscribers" value={fmtCount(metrics?.subscribers)} loading={loading} />
            <MetricTile
              label="Products built (30 d)"
              value={fmtCount(metrics?.productsBuilt)}
              loading={loading}
            />
            <MetricTile label="Listed rate" value={metrics?.listedRate ?? "—"} loading={loading} />
            <MetricTile
              label="First-sale-by-day-30 rate"
              value={metrics?.firstSaleRate ?? "—"}
              loading={loading}
            />
          </div>

          <div className="tiles" style={{ marginBottom: 22 }}>
            <MetricTile
              label="Share built from sources"
              value={metrics?.fromSourcesRate ?? "—"}
              loading={loading}
            />
            <MetricTile
              label="Outreach emails sent (30 d)"
              value={fmtCount(metrics?.outreachSent)}
              loading={loading}
            />
            <MetricTile label="Reply rate" value={metrics?.replyRate ?? "—"} loading={loading} />
            <MetricTile
              label="Partner products live"
              value={fmtCount(metrics?.partnerLive)}
              loading={loading}
              hint="Partner products with a live Whop checkout"
            />
          </div>

          <section className="card stack-gap">
            <div className="between">
              <div>
                <h3>YouTube · internal</h3>
                <p className="muted small" style={{ marginTop: 6 }}>
                  {yt?.note ||
                    "Internal tool scans public YouTube data to feed Trending ideas and pocket research. Not user-facing."}
                </p>
              </div>
              <span className="chip lilac">Admin only</span>
            </div>

            <div className="tiles tiles-2">
              <MetricTile
                label="YouTube sources ingested"
                value={fmtCount(yt?.youtubeSources)}
                loading={loading}
              />
              <MetricTile
                label="Products with YouTube sources"
                value={fmtCount(yt?.productsWithYoutubeSources)}
                loading={loading}
              />
            </div>

            <div className="hr" />

            <h3 style={{ fontSize: 15 }}>Discovery digests</h3>
            {!loading && (!yt?.recentDigests || yt.recentDigests.length === 0) ? (
              <p className="muted small">No discovery digests yet.</p>
            ) : (
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Week</th>
                    <th>Status</th>
                    <th>Features</th>
                    <th>Sent</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={4} className="muted">
                        Loading…
                      </td>
                    </tr>
                  ) : (
                    yt!.recentDigests.map((d) => (
                      <tr key={d.id}>
                        <td>{d.weekKey}</td>
                        <td>{d.status}</td>
                        <td>{d.featureCount}</td>
                        <td>{d.sentAt ? new Date(d.sentAt).toLocaleString() : "—"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
