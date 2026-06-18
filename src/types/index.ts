export type UserRole = 'insured' | 'specialist' | 'admin'

export type ClaimStatusType =
  | 'SUBMITTED'
  | 'ACCEPTED'
  | 'INVESTIGATING'
  | 'SURVEYING'
  | 'APPROVING'
  | 'APPROVED'
  | 'REJECTED'
  | 'PAYING'
  | 'PAID'
  | 'CLOSED'

export type DocumentCategory =
  | 'ACCIDENT_PHOTO'
  | 'MEDICAL_RECORD'
  | 'POLICE_REPORT'
  | 'RECEIPT'
  | 'ID_CARD'
  | 'OTHER'

export type NotificationType =
  | 'STATUS_CHANGE'
  | 'SUPPLEMENT_REQUEST'
  | 'PAYMENT_NOTICE'
  | 'DECISION_NOTICE'

export interface User {
  id: string
  name: string
  phone: string
  role: UserRole
  bankAccount?: string
  avatar?: string
  insuranceTypeId?: string
}

export interface InsuranceType {
  id: string
  name: string
  code: string
}

export interface Document {
  id: string
  claimId: string
  fileName: string
  fileUrl: string
  fileType: string
  category: DocumentCategory
  isMissing: boolean
  missingNote?: string
  uploadedAt: string
}

export interface ClaimStatusRecord {
  id: string
  claimId: string
  status: ClaimStatusType
  operator: string
  remark: string
  createdAt: string
}

export interface Survey {
  id: string
  claimId: string
  surveyTime: string
  surveyLocation: string
  surveyor: string
  result: string
  photos: string[]
  createdAt: string
}

export interface Notification {
  id: string
  claimId: string
  userId: string
  type: NotificationType
  title: string
  content: string
  isRead: boolean
  createdAt: string
}

export interface Claim {
  id: string
  userId: string
  specialistId?: string
  insuranceTypeId: string
  currentStatus: ClaimStatusType
  accidentDescription: string
  accidentTime: string
  accidentLocation: string
  createdAt: string
  updatedAt: string
  claimAmount: number
  approvedAmount?: number
  rejectReason?: string
  bankAccount?: string
  decisionDocUrl?: string
  documents: Document[]
  statusHistory: ClaimStatusRecord[]
  surveys: Survey[]
}

export const CLAIM_STATUS_LABELS: Record<ClaimStatusType, string> = {
  SUBMITTED: '已提交',
  ACCEPTED: '已受理',
  INVESTIGATING: '调查中',
  SURVEYING: '查勘中',
  APPROVING: '审批中',
  APPROVED: '已通过',
  REJECTED: '已拒赔',
  PAYING: '赔付中',
  PAID: '已赔付',
  CLOSED: '已结案',
}

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  ACCIDENT_PHOTO: '事故照片',
  MEDICAL_RECORD: '医疗记录',
  POLICE_REPORT: '交警报告',
  RECEIPT: '收据发票',
  ID_CARD: '身份证件',
  OTHER: '其他',
}

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, string> = {
  STATUS_CHANGE: '状态变更',
  SUPPLEMENT_REQUEST: '补充材料',
  PAYMENT_NOTICE: '赔付通知',
  DECISION_NOTICE: '决定通知',
}

export type { ClaimStatusRecord as ClaimStatus }
