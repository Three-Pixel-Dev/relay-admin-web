import { useCallback, useEffect, useState } from "react"
import { fetchAdminMetrics, logout } from "../api/admin"
import { ApiError } from "../api/client"
import type { AdminMetrics } from "../api/types"
import { AdminShell, type AdminPage } from "../components/AdminShell"
import { MetricTile } from "../components/MetricTile"

type Props = {
  name: string
  email: string
  onLogout: () => void
  onNavigate: (page: AdminPage) => void
}

function fmtCount(n: number | undefined): string {
  if (n == null || Number.isNaN(n)) return "—"
  return n.toLocaleString()
}

export function DashboardPage({ name, email, onLogout, onNavigate }: Props) {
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
    <AdminShell
      page="metrics"
      onNavigate={onNavigate}
      name={name}
      email={email}
      onLogout={handleLogout}
      onRefresh={() => void load()}
      refreshing={loading}
      crumbs="Admin"
    >
      <h1 className="page-title">Admin</h1>
      <p className="muted page-lead">What gets built, what gets listed, what sells.</p>

      {error ? (
        <div className="note warn" style={{ marginBottom: 22 }}>
          {error}
        </div>
      ) : null}

      <div className="tiles" style={{ marginBottom: 22 }}>
        <button type="button" className="tile-btn" onClick={() => onNavigate("subscribers")}>
          <MetricTile
            label="Subscribers"
            value={fmtCount(metrics?.subscribers)}
            loading={loading}
            hint="Open subscriber list"
          />
        </button>
        <MetricTile
          label="Subscription revenue"
          value={metrics?.subscriptionRevenue ?? "—"}
          loading={loading}
          hint="Charged Paddle and Stripe totals. Catalog prices are not counted."
        />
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
        <button type="button" className="tile-btn" onClick={() => onNavigate("sales")}>
          <MetricTile
            label="Whop sales"
            value={
              metrics
                ? `Gross ${metrics.whopRevenue} · Net ${metrics.whopNetRevenue ?? "—"}`
                : "—"
            }
            loading={loading}
            hint={
              metrics ? `${fmtCount(metrics.whopSales)} product payments` : "Open Whop product sales"
            }
          />
        </button>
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
    </AdminShell>
  )
}
