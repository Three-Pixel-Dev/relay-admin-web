import { useCallback, useEffect, useState } from "react"
import { fetchAdminSubscriberDetail, logout } from "../api/admin"
import { ApiError } from "../api/client"
import type { AdminSubscriberDetail } from "../api/types"
import { AdminShell, type AdminPage } from "../components/AdminShell"

type Props = {
  userId: number
  name: string
  email: string
  onLogout: () => void
  onNavigate: (page: AdminPage) => void
  onBack: () => void
}

function fmtDate(value?: string | null): string {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function planLabel(plan: string): string {
  if (plan === "YEARLY") return "Yearly"
  if (plan === "SIX_MONTHS") return "6 months"
  return plan || "—"
}

function statusChipClass(status: string): string {
  switch (status) {
    case "ACTIVE":
      return "chip mint"
    case "TRIALING":
      return "chip sky"
    case "PAST_DUE":
      return "chip coral"
    default:
      return "chip"
  }
}

function statusLabel(status: string): string {
  switch (status) {
    case "ACTIVE":
      return "Active"
    case "TRIALING":
      return "Trialing"
    case "PAST_DUE":
      return "Past due"
    case "CANCELED":
      return "Canceled"
    case "EXPIRED":
      return "Expired"
    default:
      return status || "—"
  }
}

function displayName(detail: AdminSubscriberDetail): string {
  return detail.name?.trim() || detail.email || `User #${detail.userId}`
}

function initials(detail: AdminSubscriberDetail): string {
  const base = displayName(detail)
  const parts = base.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return base.slice(0, 2).toUpperCase()
}

export function SubscriberDetailPage({
  userId,
  name,
  email,
  onLogout,
  onNavigate,
  onBack,
}: Props) {
  const [data, setData] = useState<AdminSubscriberDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await fetchAdminSubscriberDetail(userId))
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.code === 403
            ? "Admin access required."
            : err.message
          : err instanceof Error
            ? err.message
            : "Could not load subscriber"
      setError(msg)
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [userId])

  useEffect(() => {
    void load()
  }, [load])

  function handleLogout() {
    logout()
    onLogout()
  }

  return (
    <AdminShell
      page="subscribers"
      onNavigate={(p) => {
        if (p === "subscribers") onBack()
        else onNavigate(p)
      }}
      name={name}
      email={email}
      onLogout={handleLogout}
      onRefresh={() => void load()}
      refreshing={loading}
      crumbs="Subscriber"
    >
      <button type="button" className="back-link" onClick={onBack}>
        ← Back to subscribers
      </button>

      {error ? (
        <div className="note warn" style={{ marginBottom: 18 }}>
          {error}
        </div>
      ) : null}

      {loading && !data ? (
        <p className="muted">Loading subscriber…</p>
      ) : null}

      {data ? (
        <>
          <section className="card stack-gap detail-hero">
            <div className="person person-lg">
              <span className="avatar avatar-lg" aria-hidden>
                {initials(data)}
              </span>
              <div className="person-text">
                <h1 className="page-title" style={{ marginBottom: 4 }}>
                  {displayName(data)}
                </h1>
                <p className="muted">
                  {data.email}
                  {data.googleLinked ? " · Google" : ""}
                </p>
              </div>
            </div>

            <div className="detail-meta">
              <div>
                <span className="muted small">Joined</span>
                <b>{fmtDate(data.joinedAt)}</b>
              </div>
              <div>
                <span className="muted small">Current plan</span>
                <b>{planLabel(data.current.plan)}</b>
              </div>
              <div>
                <span className="muted small">Status</span>
                <span className={statusChipClass(data.current.status)}>
                  {statusLabel(data.current.status)}
                </span>
              </div>
              <div>
                <span className="muted small">Period ends</span>
                <b>{fmtDate(data.current.currentPeriodEnd)}</b>
              </div>
              <div>
                <span className="muted small">Subscriptions</span>
                <b>{data.history.length}</b>
              </div>
            </div>
          </section>

          <section className="card stack-gap" style={{ marginTop: 16 }}>
            <div className="between">
              <div>
                <h3>Subscription history</h3>
                <p className="muted small" style={{ marginTop: 6 }}>
                  Newest first. Every plan change and cancel shows here.
                </p>
              </div>
            </div>

            <div className="table-wrap">
              <table className="tbl subscribers-tbl">
                <thead>
                  <tr>
                    <th>Started</th>
                    <th>Plan</th>
                    <th>Status</th>
                    <th>Period</th>
                    <th>Canceled</th>
                  </tr>
                </thead>
                <tbody>
                  {data.history.map((item) => (
                    <tr key={item.subscriptionId}>
                      <td>{fmtDate(item.createdAt)}</td>
                      <td>{planLabel(item.plan)}</td>
                      <td>
                        <span className={statusChipClass(item.status)}>
                          {statusLabel(item.status)}
                        </span>
                        {item.cancelAtPeriodEnd ? (
                          <span className="chip coral tiny">Ends period</span>
                        ) : null}
                      </td>
                      <td>
                        <div className="stack-tiny">
                          <span>
                            {fmtDate(item.currentPeriodStart)} → {fmtDate(item.currentPeriodEnd)}
                          </span>
                        </div>
                      </td>
                      <td>{fmtDate(item.canceledAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      ) : null}
    </AdminShell>
  )
}
