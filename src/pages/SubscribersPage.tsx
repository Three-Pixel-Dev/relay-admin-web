import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react"
import { fetchAdminSubscribers, logout } from "../api/admin"
import { ApiError } from "../api/client"
import type { AdminSubscriberRow, AdminSubscribersResponse } from "../api/types"
import { AdminShell, type AdminPage } from "../components/AdminShell"
import { SubscriberDetailPage } from "./SubscriberDetailPage"

type Props = {
  name: string
  email: string
  userId: number | null
  onLogout: () => void
  onNavigate: (page: AdminPage) => void
  onOpenUser: (userId: number) => void
}

type StatusFilter = "all" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "EXPIRED" | "NONE"
type PlanFilter = "all" | "SIX_MONTHS" | "YEARLY"

const STATUS_FILTERS: {
  id: StatusFilter
  label: string
  summaryKey?: keyof AdminSubscribersResponse["summary"]
}[] = [
  { id: "all", label: "All", summaryKey: "total" },
  { id: "ACTIVE", label: "Active", summaryKey: "active" },
  { id: "PAST_DUE", label: "Past due", summaryKey: "pastDue" },
  { id: "CANCELED", label: "Canceled", summaryKey: "canceled" },
  { id: "EXPIRED", label: "Expired", summaryKey: "expired" },
  { id: "NONE" as StatusFilter, label: "No plan", summaryKey: "none" },
]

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
    case "NONE":
      return "No plan"
    default:
      return status || "No plan"
  }
}

function displayName(row: AdminSubscriberRow): string {
  return row.name?.trim() || row.email || `User #${row.userId}`
}

function initials(row: AdminSubscriberRow): string {
  const base = displayName(row)
  const parts = base.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return base.slice(0, 2).toUpperCase()
}

export function SubscribersPage({ name, email, userId, onLogout, onNavigate, onOpenUser }: Props) {
  const [q, setQ] = useState("")
  const [draftQ, setDraftQ] = useState("")
  const [status, setStatus] = useState<StatusFilter>("all")
  const [plan, setPlan] = useState<PlanFilter>("all")
  const [page, setPage] = useState(0)
  const [data, setData] = useState<AdminSubscribersResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const next = await fetchAdminSubscribers({
        q: q || undefined,
        status: status === "all" ? undefined : status,
        plan: plan === "all" ? undefined : plan,
        page,
        size: 25,
      })
      setData(next)
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.code === 403
            ? "Admin access required."
            : err.message
          : err instanceof Error
            ? err.message
            : "Could not load subscribers"
      setError(msg)
      setData(null)
    } finally {
      setLoading(false)
    }
  }, [q, status, plan, page])

  useEffect(() => {
    void load()
  }, [load])

  const rangeLabel = useMemo(() => {
    if (!data || data.total === 0) return "0 subscribers"
    const from = data.page * data.size + 1
    const to = Math.min(data.total, (data.page + 1) * data.size)
    return `${from}–${to} of ${data.total.toLocaleString()}`
  }, [data])

  if (userId != null) {
    return (
      <SubscriberDetailPage
        userId={userId}
        name={name}
        email={email}
        onLogout={onLogout}
        onNavigate={onNavigate}
        onBack={() => onNavigate("subscribers")}
      />
    )
  }

  function handleLogout() {
    logout()
    onLogout()
  }

  function applySearch(e: FormEvent) {
    e.preventDefault()
    setPage(0)
    setQ(draftQ.trim())
  }

  function setStatusFilter(next: StatusFilter) {
    setPage(0)
    setStatus(next)
  }

  function setPlanFilter(next: PlanFilter) {
    setPage(0)
    setPlan(next)
  }

  return (
    <AdminShell
      page="subscribers"
      onNavigate={onNavigate}
      name={name}
      email={email}
      onLogout={handleLogout}
      onRefresh={() => void load()}
      refreshing={loading}
      crumbs="Subscribers"
    >
      <div className="between page-head">
        <div>
          <h1 className="page-title">Subscribers</h1>
          <p className="muted page-lead">
            Every account. People who have not bought a plan show as No plan.
          </p>
        </div>
      </div>

      {error ? (
        <div className="note warn" style={{ marginBottom: 18 }}>
          {error}
        </div>
      ) : null}

      <div className="summary-row">
        {STATUS_FILTERS.map((f) => {
          const count =
            data?.summary && f.summaryKey != null ? data.summary[f.summaryKey] : undefined
          return (
            <button
              key={f.id}
              type="button"
              className={`summary-chip ${status === f.id ? "on" : ""}`}
              onClick={() => setStatusFilter(f.id)}
            >
              <span>{f.label}</span>
              <b>{count == null ? "—" : count.toLocaleString()}</b>
            </button>
          )
        })}
      </div>

      <section className="card stack-gap">
        <div className="toolbar">
          <form className="search-form" onSubmit={applySearch}>
            <input
              type="search"
              placeholder="Search name or email…"
              value={draftQ}
              onChange={(e) => setDraftQ(e.target.value)}
              aria-label="Search subscribers"
            />
            <button type="submit" className="btn soft">
              Search
            </button>
          </form>
          <div className="toolbar-right">
            <label className="inline-filter">
              Plan
              <select
                value={plan}
                onChange={(e) => setPlanFilter(e.target.value as PlanFilter)}
              >
                <option value="all">All plans</option>
                <option value="SIX_MONTHS">6 months</option>
                <option value="YEARLY">Yearly</option>
              </select>
            </label>
            <span className="muted small">{rangeLabel}</span>
          </div>
        </div>

        <div className="table-wrap">
          <table className="tbl subscribers-tbl">
            <thead>
              <tr>
                <th>Subscriber</th>
                <th>Current plan</th>
                <th>Status</th>
                <th>Period ends</th>
                <th>Joined</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading && !data ? (
                <tr>
                  <td colSpan={6} className="muted">
                    Loading subscribers…
                  </td>
                </tr>
              ) : null}
              {!loading && data && data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    <b>No subscribers match</b>
                    <span className="muted small">Try another search or clear filters.</span>
                  </td>
                </tr>
              ) : null}
              {data?.items.map((row) => (
                <tr
                  key={row.userId}
                  className="row-click"
                  onClick={() => onOpenUser(row.userId)}
                >
                  <td>
                    <div className="person">
                      <span className="avatar" aria-hidden>
                        {initials(row)}
                      </span>
                      <div className="person-text">
                        <b>{displayName(row)}</b>
                        <span className="muted small">
                          {row.email}
                          {row.googleLinked ? " · Google" : ""}
                          {row.blocked ? " · Blocked" : ""}
                          {row.subscriptionCount > 1
                            ? ` · ${row.subscriptionCount} subscriptions`
                            : ""}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>{planLabel(row.plan)}</td>
                  <td>
                    <span className={statusChipClass(row.status)}>
                      {statusLabel(row.status)}
                    </span>
                    {row.cancelAtPeriodEnd ? (
                      <span className="chip coral tiny">Ends period</span>
                    ) : null}
                    {row.refundedAt ? (
                      <span className="chip tiny">Refunded</span>
                    ) : row.refundRequestedAt ? (
                      <span className="chip coral tiny">Refund requested</span>
                    ) : null}
                  </td>
                  <td>
                    <div className="stack-tiny">
                      <span>{fmtDate(row.currentPeriodEnd)}</span>
                      {row.canceledAt ? (
                        <span className="muted small">Canceled {fmtDate(row.canceledAt)}</span>
                      ) : null}
                    </div>
                  </td>
                  <td>{fmtDate(row.joinedAt)}</td>
                  <td className="row-action">View</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="pager">
          <button
            type="button"
            className="btn ghost"
            disabled={loading || page <= 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Previous
          </button>
          <span className="muted small">
            Page {data ? data.page + 1 : page + 1}
            {data ? ` of ${Math.max(1, data.totalPages)}` : ""}
          </span>
          <button
            type="button"
            className="btn ghost"
            disabled={loading || !data || page + 1 >= data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </AdminShell>
  )
}
