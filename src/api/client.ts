const TOKEN_KEY = "relay-admin-access-token"
const REFRESH_KEY = "relay-admin-refresh-token"

export function getApiBase(): string {
  const raw = import.meta.env.VITE_API_BASE_URL as string | undefined
  if (raw && raw.trim()) return raw.replace(/\/$/, "")
  return "/api"
}

export function getAccessToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setTokens(access: string, refresh?: string) {
  localStorage.setItem(TOKEN_KEY, access)
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh)
}

export function clearTokens() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

type Envelope<T> = {
  success: boolean
  message?: string
  code?: number
  data?: T
}

export class ApiError extends Error {
  code?: number
  constructor(message: string, code?: number) {
    super(message)
    this.code = code
  }
}

export async function apiFetch<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers)
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json")
  }
  const token = getAccessToken()
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const res = await fetch(`${getApiBase()}${path}`, { ...init, headers })
  const json = (await res.json().catch(() => null)) as Envelope<T> | null

  if (!json || typeof json !== "object") {
    throw new ApiError(res.ok ? "Empty response" : `HTTP ${res.status}`, res.status)
  }
  if (!json.success) {
    throw new ApiError(json.message || "Request failed", Number(json.code) || res.status)
  }
  return json.data as T
}

export async function apiFetchMessage<T>(
  path: string,
  init: RequestInit = {},
): Promise<{ data: T; message: string }> {
  const headers = new Headers(init.headers)
  if (!headers.has("Content-Type") && init.body) {
    headers.set("Content-Type", "application/json")
  }
  const token = getAccessToken()
  if (token) headers.set("Authorization", `Bearer ${token}`)

  const res = await fetch(`${getApiBase()}${path}`, { ...init, headers })
  const json = (await res.json().catch(() => null)) as Envelope<T> | null
  if (!json || typeof json !== "object") {
    throw new ApiError(res.ok ? "Empty response" : `HTTP ${res.status}`, res.status)
  }
  if (!json.success) {
    throw new ApiError(json.message || "Request failed", Number(json.code) || res.status)
  }
  return { data: json.data as T, message: json.message || "Saved" }
}
