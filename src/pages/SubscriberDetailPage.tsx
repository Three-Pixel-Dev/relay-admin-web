import { useCallback, useEffect, useState } from "react"
import { applyAdminSubscriberAction, fetchAdminSubscriberDetail, logout } from "../api/admin"
import { ApiError } from "../api/client"
import type { AdminSubscriberAction, AdminSubscriberDetail } from "../api/types"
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
    case "NONE":
      return "No plan"
    default:
      return status || "No plan"
  }
}

function moneyLabel(amount?: string | null, kind?: string | null): string {
  if (!amount) return "—"
  const value = `$${amount}`
  if (kind === "list") return `${value} list price`
  if (kind === "free") return `${value} free`
  if (kind === "paid") return `${value} paid`
  return value
}

function refundLabel(refundedAt?: string | null, refundRequestedAt?: string | null): string {
  if (refundedAt) return `Refunded ${fmtDate(refundedAt)}`
  if (refundRequestedAt) return `Refund requested ${fmtDate(refundRequestedAt)}`
  return "—"
}

function providerLabel(provider?: string | null): string {
  if (provider === "PADDLE") return "Paddle"
  if (provider === "STRIPE") return "Stripe"
  if (provider === "FREE") return "Free access"
  return provider || "—"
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
  const [notice, setNotice] = useState<string | null>(null)
  const [acting, setActing] = useState(false)
  const [extendDays, setExtendDays] = useState(30)
  const [freePlan, setFreePlan] = useState("SIX_MONTHS")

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

  async function runAction(action: AdminSubscriberAction, confirmText: string) {
    if (!window.confirm(confirmText)) return
    setActing(true)
    setError(null)
    setNotice(null)
    try {
      const result = await applyAdminSubscriberAction(userId, action, {
        days: extendDays,
        plan: freePlan,
      })
      setData(result.detail)
      setNotice(result.message)
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Action failed"
      setError(msg)
    } finally {
      setActing(false)
    }
  }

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
      {notice ? (
        <div className="note" style={{ marginBottom: 18 }}>
          {notice}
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
                  {data.current.blocked ? " · Blocked" : ""}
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
                {data.current.cancelAtPeriodEnd ? (
                  <span className="chip coral tiny">Ends period</span>
                ) : null}
              </div>
              <div>
                <span className="muted small">Period ends</span>
                <b>{fmtDate(data.current.currentPeriodEnd)}</b>
              </div>
              <div>
                <span className="muted small">Subscriptions</span>
                <b>{data.history.length}</b>
              </div>
              <div>
                <span className="muted small">Amount</span>
                <b>{moneyLabel(data.current.amountUsd, data.current.amountKind)}</b>
              </div>
              <div>
                <span className="muted small">Payment provider</span>
                <b>{providerLabel(data.current.paymentProvider)}</b>
              </div>
              <div>
                <span className="muted small">Payment reference</span>
                <b className="ref">{data.current.paymentReference || "—"}</b>
              </div>
              <div>
                <span className="muted small">Refund</span>
                <b>{refundLabel(data.current.refundedAt, data.current.refundRequestedAt)}</b>
              </div>
            </div>

            <p className="muted small">
              Cancel at period end is the default. Access stays on until the period ends, and nothing is refunded.
              Cancel now ends access immediately and refunds the Paddle payment.
            </p>
            <div className="action-row">
              <button
                type="button"
                className="btn sun"
                disabled={acting || data.current.cancelAtPeriodEnd}
                onClick={() =>
                  void runAction(
                    "cancel",
                    "Cancel at period end? The subscription stays active until the current period ends. No refund. The user keeps the remaining paid days."
                  )
                }
              >
                Cancel at period end
              </button>
              <button
                type="button"
                className="btn danger"
                disabled={acting || Boolean(data.current.refundedAt || data.current.refundRequestedAt)}
                onClick={() =>
                  void runAction(
                    "cancel_now_refund",
                    "Cancel now and refund this payment on Paddle? Access ends immediately."
                  )
                }
              >
                Cancel now + refund
              </button>
              <label className="inline-filter">
                Days
                <input
                  type="number"
                  min={1}
                  max={3650}
                  value={extendDays}
                  onChange={(e) => setExtendDays(Number(e.target.value) || 30)}
                />
              </label>
              <button
                type="button"
                className="btn ghost"
                disabled={acting}
                onClick={() =>
                  void runAction(
                    "extend",
                    `Extend access by ${extendDays} days? A Paddle subscription's next bill moves with it.`
                  )
                }
              >
                Extend
              </button>
              {data.current.blocked ? (
                <button
                  type="button"
                  className="btn ghost"
                  disabled={acting}
                  onClick={() => void runAction("unblock", "Unblock this user?")}
                >
                  Unblock
                </button>
              ) : (
                <button
                  type="button"
                  className="btn danger"
                  disabled={acting}
                  onClick={() =>
                    void runAction(
                      "block",
                      "Block this user, sign them out, and cancel their Paddle subscription?"
                    )
                  }
                >
                  Block
                </button>
              )}
              <label className="inline-filter">
                Free plan
                <select value={freePlan} onChange={(e) => setFreePlan(e.target.value)}>
                  <option value="SIX_MONTHS">6 months</option>
                  <option value="YEARLY">Yearly</option>
                </select>
              </label>
              <button
                type="button"
                className="btn sun"
                disabled={acting}
                onClick={() =>
                  void runAction(
                    "free_access",
                    "Replace the current plan with free access?"
                  )
                }
              >
                Free access
              </button>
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
                    <th>Amount</th>
                    <th>Payment reference</th>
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
                      <td>{moneyLabel(item.amountUsd, item.amountKind)}</td>
                      <td>
                        <div className="stack-tiny">
                          <span>{providerLabel(item.paymentProvider)}</span>
                          <span className="muted small ref">{item.paymentReference || "—"}</span>
                          {item.refundedAt ? (
                            <span className="muted small">Refunded {fmtDate(item.refundedAt)}</span>
                          ) : item.refundRequestedAt ? (
                            <span className="muted small">
                              Refund requested {fmtDate(item.refundRequestedAt)}
                            </span>
                          ) : null}
                        </div>
                      </td>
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
