import { apiFetch, setTokens, clearTokens } from "./client"
import type { AdminMetrics, LoginResponse, MeResponse } from "./types"

export async function login(email: string, password: string): Promise<LoginResponse> {
  const data = await apiFetch<LoginResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  })
  setTokens(data.accessToken, data.refreshToken)
  return data
}

export async function fetchMe(): Promise<MeResponse> {
  return apiFetch<MeResponse>("/auth/me")
}

export async function fetchAdminMetrics(): Promise<AdminMetrics> {
  return apiFetch<AdminMetrics>("/admin/metrics")
}

export function logout() {
  clearTokens()
}
