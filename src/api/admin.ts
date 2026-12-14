import { apiFetch, apiFetchMessage, setTokens, clearTokens } from "./client"
import type {
  AdminMetrics,
  AdminSalesResponse,
  AdminSubscriberAction,
  AdminSubscriberDetail,
  AdminSubscribersResponse,
  LoginResponse,
  MeResponse,
} from "./types"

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

export async function fetchAdminSales(): Promise<AdminSalesResponse> {
  return apiFetch<AdminSalesResponse>("/admin/sales")
}

export async function fetchAdminSubscribers(params: {
  q?: string
  status?: string
  plan?: string
  page?: number
  size?: number
}): Promise<AdminSubscribersResponse> {
  const sp = new URLSearchParams()
  if (params.q) sp.set("q", params.q)
  if (params.status) sp.set("status", params.status)
  if (params.plan) sp.set("plan", params.plan)
  if (params.page != null) sp.set("page", String(params.page))
  if (params.size != null) sp.set("size", String(params.size))
  const qs = sp.toString()
  return apiFetch<AdminSubscribersResponse>(`/admin/subscribers${qs ? `?${qs}` : ""}`)
}

export async function fetchAdminSubscriberDetail(userId: number): Promise<AdminSubscriberDetail> {
  return apiFetch<AdminSubscriberDetail>(`/admin/subscribers/${userId}`)
}

export async function applyAdminSubscriberAction(
  userId: number,
  action: AdminSubscriberAction,
  extra?: { days?: number; plan?: string }
): Promise<{ detail: AdminSubscriberDetail; message: string }> {
  const result = await apiFetchMessage<AdminSubscriberDetail>(`/admin/subscribers/${userId}/actions`, {
    method: "POST",
    body: JSON.stringify({ action, days: extra?.days, plan: extra?.plan }),
  })
  return { detail: result.data, message: result.message }
}

export function logout() {
  clearTokens()
}
