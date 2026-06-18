import type { ClaimStatusType } from '@/types'
import { CLAIM_STATUS_LABELS } from '@/types'

const STATUS_CLASS_MAP: Record<ClaimStatusType, string> = {
  SUBMITTED: 'status-submitted',
  ACCEPTED: 'status-accepted',
  INVESTIGATING: 'status-investigating',
  SURVEYING: 'status-surveying',
  APPROVING: 'status-approving',
  APPROVED: 'status-approved',
  REJECTED: 'status-rejected',
  PAYING: 'status-paying',
  PAID: 'status-paid',
  CLOSED: 'status-closed',
}

interface StatusBadgeProps {
  status: ClaimStatusType
}

export default function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span className={STATUS_CLASS_MAP[status]}>
      {CLAIM_STATUS_LABELS[status]}
    </span>
  )
}
