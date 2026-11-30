import { useState, type FormEvent } from "react"
import { login } from "../api/admin"
import { ApiError } from "../api/client"
import { isAdminRole } from "../api/types"

type Props = {
  onSuccess: (name: string, email: string) => void
}

export function LoginPage({ onSuccess }: Props) {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      const data = await login(email.trim(), password)
      if (!isAdminRole(data.role)) {
        setError("This account is not an admin.")
        return
      }
      onSuccess(data.name || data.email, data.email)
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Sign-in failed"
      setError(msg)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="login-shell">
      <div className="login-card">
        <div className="login-brand">
          <img
            className="logo-mark"
            src="/brand/relayguy-avatar-circle-1024.png"
            alt=""
            width={40}
            height={40}
            draggable={false}
          />
          <div>
            <b className="wordmark">RelayGuy</b>
            <span className="login-sub">Admin</span>
          </div>
        </div>
        <h1>Sign in</h1>
        <p className="muted">Admin metrics for what gets built, listed, and sold.</p>
        <form className="login-form" onSubmit={onSubmit}>
          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
            />
          </label>
          {error ? <div className="note warn">{error}</div> : null}
          <button type="submit" className="btn sun full" disabled={busy}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
        </form>
      </div>
    </div>
  )
}
