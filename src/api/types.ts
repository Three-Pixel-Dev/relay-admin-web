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
  /** Paid Paddle and Stripe total that was actually charged, refunds excluded. */
  subscriptionRevenue: string
  whopSales: number
  /** Gross customer payments. */
  whopRevenue: string
  /** Creator payout after Whop fees. Null until every sale has a recorded payout. */
  whopNetRevenue?: string | null
  youtube: YoutubeContext
}

/** Unique subscriber user + latest subscription snapshot. */
export interface AdminSubscriberRow {
  userId: number
  name: string
  email: string
  googleLinked: boolean
  joinedAt: string | null
  blocked: boolean
  subscriptionCount: number
  latestSubscriptionId: number | null
  plan: string
  status: string
  cancelAtPeriodEnd: boolean
  currentPeriodEnd: string | null
  canceledAt: string | null
  amountUsd: string | null
  /** paid, free, or none */
  amountKind: string | null
  paymentProvider: string | null
  paymentReference: string | null
  refundedAt: string | null
  /** Set while Paddle has not approved the refund yet. */
  refundRequestedAt?: string | null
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
  amountUsd: string | null
  amountKind: string | null
  paymentProvider: string | null
  paymentReference: string | null
  refundedAt: string | null
  /** Set while Paddle has not approved the refund yet. */
  refundRequestedAt?: string | null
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
    none: number
  }
}

export type AdminSubscriberAction =
  | "cancel"
  | "cancel_at_period_end"
  | "cancel_now_refund"
  | "extend"
  | "refund"
  | "block"
  | "unblock"
  | "free_access"

export interface AdminSaleRow {
  orderId: number
  productId: number | null
  productName: string
  sellerEmail: string
  amountUsd: string
  netAmountUsd?: string | null
  source: string
  externalId: string
  orderedAt: string | null
}

export interface AdminSalesResponse {
  revenueUsd: string
  netRevenueUsd?: string | null
  count: number
  items: AdminSaleRow[]
}

export function isAdminRole(role: string | undefined | null): boolean {
  return (role || "").toUpperCase() === "ADMIN"
}
