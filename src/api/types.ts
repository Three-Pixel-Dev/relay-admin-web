export type AdminRole = "user" | "admin" | "USER" | "ADMIN"

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  userId: number
  email: string
  name: string
  role: AdminRole
}

export interface MeResponse {
  userId: number
  email: string
  name: string
  role: AdminRole
}

export interface DigestRow {
  id: number
  weekKey: string
  status: string
  featureCount: number
  sentAt: string | null
}

export interface YoutubeContext {
  note: string
  youtubeSources: number
  productsWithYoutubeSources: number
  latestDigestId: number | null
  latestDigestWeekKey: string | null
  latestDigestStatus: string | null
  latestDigestFeatureCount: number | null
  recentDigests: DigestRow[]
}

export interface AdminMetrics {
  subscribers: number
  productsBuilt: number
  fromSourcesRate: string
  listedRate: string
  firstSaleRate: string
  outreachSent: number
  replyRate: string
  partnerLive: number
  youtube: YoutubeContext
}

/** Unique subscriber user + latest subscription snapshot. */
export interface AdminSubscriberRow {
  userId: number
  name: string
  email: string
  googleLinked: boolean
  joinedAt: string | null
  subscriptionCount: number
  latestSubscriptionId: number | null
  plan: string
  status: string
  cancelAtPeriodEnd: boolean
  currentPeriodEnd: string | null
  canceledAt: string | null
}

export interface AdminSubscriptionHistoryItem {
  subscriptionId: number
  plan: string
  status: string
  cancelAtPeriodEnd: boolean
  currentPeriodStart: string | null
  currentPeriodEnd: string | null
  canceledAt: string | null
  createdAt: string | null
}

export interface AdminSubscriberDetail {
  userId: number
  name: string
  email: string
  googleLinked: boolean
  joinedAt: string | null
  current: AdminSubscriberRow
  history: AdminSubscriptionHistoryItem[]
}

export interface AdminSubscribersResponse {
  items: AdminSubscriberRow[]
  total: number
  page: number
  size: number
  totalPages: number
  summary: {
    total: number
    active: number
    trialing: number
    pastDue: number
    canceled: number
    expired: number
  }
}

export function isAdminRole(role: string | undefined | null): boolean {
  return (role || "").toUpperCase() === "ADMIN"
}
