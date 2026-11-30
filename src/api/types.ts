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

export function isAdminRole(role: string | undefined | null): boolean {
  return (role || "").toUpperCase() === "ADMIN"
}
