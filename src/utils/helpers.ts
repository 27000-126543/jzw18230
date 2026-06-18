import { format } from 'date-fns'
import type { ClaimStatusType, DocumentCategory } from '@/types'
import { CLAIM_STATUS_LABELS, DOCUMENT_CATEGORY_LABELS } from '@/types'

export function getStatusColor(status: ClaimStatusType): string {
  const map: Record<ClaimStatusType, string> = {
    SUBMITTED: 'bg-blue-100 text-blue-800',
    ACCEPTED: 'bg-cyan-100 text-cyan-800',
    INVESTIGATING: 'bg-amber-100 text-amber-800',
    SURVEYING: 'bg-orange-100 text-orange-800',
    APPROVING: 'bg-purple-100 text-purple-800',
    APPROVED: 'bg-green-100 text-green-800',
    REJECTED: 'bg-red-100 text-red-800',
    PAYING: 'bg-teal-100 text-teal-800',
    PAID: 'bg-emerald-100 text-emerald-800',
    CLOSED: 'bg-gray-100 text-gray-800',
  }
  return map[status]
}

export function getStatusIcon(status: ClaimStatusType): string {
  const map: Record<ClaimStatusType, string> = {
    SUBMITTED: 'Send',
    ACCEPTED: 'CheckCircle',
    INVESTIGATING: 'Search',
    SURVEYING: 'MapPin',
    APPROVING: 'ClipboardCheck',
    APPROVED: 'CircleCheck',
    REJECTED: 'XCircle',
    PAYING: 'Banknote',
    PAID: 'Wallet',
    CLOSED: 'Archive',
  }
  return map[status]
}

export function formatDate(dateStr: string): string {
  return format(new Date(dateStr), 'yyyy-MM-dd HH:mm')
}

export function formatCurrency(amount: number): string {
  return `¥${amount.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
}

export function getClaimStatusLabel(status: ClaimStatusType): string {
  return CLAIM_STATUS_LABELS[status]
}

export function getDocumentCategoryLabel(category: DocumentCategory): string {
  return DOCUMENT_CATEGORY_LABELS[category]
}

const VALID_TRANSITIONS: Record<ClaimStatusType, ClaimStatusType[]> = {
  SUBMITTED: ['ACCEPTED'],
  ACCEPTED: ['INVESTIGATING', 'SURVEYING'],
  INVESTIGATING: ['SURVEYING', 'APPROVING'],
  SURVEYING: ['INVESTIGATING', 'APPROVING'],
  APPROVING: ['APPROVED', 'REJECTED'],
  APPROVED: ['PAYING'],
  REJECTED: [],
  PAYING: ['PAID'],
  PAID: ['CLOSED'],
  CLOSED: [],
}

export function canTransitionTo(currentStatus: ClaimStatusType, nextStatus: ClaimStatusType): boolean {
  return VALID_TRANSITIONS[currentStatus].includes(nextStatus)
}
