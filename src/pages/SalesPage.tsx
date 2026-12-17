import { useCallback, useEffect, useState } from "react"
import { fetchAdminSales, logout } from "../api/admin"
import { ApiError } from "../api/client"
import type { AdminSalesResponse } from "../api/types"
import { AdminShell, type AdminPage } from "../components/AdminShell"

type Props = {
  name: string
  email: string
  onLogout: () => void
  onNavigate: (page: AdminPage) => void
}

function fmtDate(value?: string | null): string {
  if (!value) return "—"
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return "—"
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  })
}

export function SalesPage({ name, email, onLogout, onNavigate }: Props) {
  const [data, setData] = useState<AdminSalesResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setData(await fetchAdminSales())
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.code === 403
            ? "Admin access required."
            : err.message
          : err instanceof Error
            ? err.message
            : "Could not load Whop sales"
      setError(msg)
      setData(null)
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

  return (
    <AdminShell
      page="sales"
      onNavigate={onNavigate}
      name={name}
      email={email}
      onLogout={handleLogout}
      onRefresh={() => void load()}
      refreshing={loading}
      crumbs="Whop sales"
    >
      <div className="between page-head">
        <div>
          <h1 className="page-title">Whop sales</h1>
          <p className="muted page-lead">
            Product payments Whop sent to RelayGuy.{" "}
            {data
              ? `Gross ${data.revenueUsd} · Net ${data.netRevenueUsd ?? "—"} across ${data.count.toLocaleString()} sales.`
              : ""}
          </p>
        </div>
      </div>

      {error ? (
        <div className="note warn" style={{ marginBottom: 18 }}>
          {error}
        </div>
      ) : null}

      <section className="card">
        <div className="table-wrap">
          <table className="tbl">
            <thead>
              <tr>
                <th>When</th>
                <th>Product</th>
                <th>Seller</th>
                <th>Gross</th>
                <th>Net</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {loading && !data ? (
                <tr>
                  <td colSpan={6} className="muted">
                    Loading sales…
                  </td>
                </tr>
              ) : null}
              {!loading && data && data.items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="empty-cell">
                    <b>No Whop sales yet</b>
                    <span className="muted small">
                      A sale shows up here after Whop sends the payment webhook.
                    </span>
                  </td>
                </tr>
              ) : null}
              {data?.items.map((row) => (
                <tr key={row.orderId}>
                  <td>{fmtDate(row.orderedAt)}</td>
                  <td>
                    <b>{row.productName}</b>
                    {row.externalId ? (
                      <span className="muted small" style={{ display: "block" }}>
                        {row.externalId}
                      </span>
                    ) : null}
                  </td>
                  <td>{row.sellerEmail || "—"}</td>
                  <td>${row.amountUsd}</td>
                  <td>{row.netAmountUsd ? `$${row.netAmountUsd}` : "—"}</td>
                  <td>{row.source || "Whop"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </AdminShell>
  )
}
