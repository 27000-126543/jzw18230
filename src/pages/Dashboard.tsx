import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FileText,
  Loader,
  CheckCircle2,
  Plus,
  Bell,
  RefreshCw,
  CreditCard,
  AlertTriangle,
} from 'lucide-react'
import { useInsuranceStore } from '@/store'
import type { ClaimStatusType, NotificationType } from '@/types'
import { formatDate, formatCurrency } from '@/utils/helpers'
import StatusBadge from '@/components/StatusBadge'

const PENDING_STATUSES: ClaimStatusType[] = ['SUBMITTED']
const PROCESSING_STATUSES: ClaimStatusType[] = [
  'INVESTIGATING',
  'ACCEPTED',
  'SURVEYING',
  'APPROVING',
]
const CLOSED_STATUSES: ClaimStatusType[] = ['PAID', 'CLOSED', 'REJECTED']

const NOTIFICATION_ICONS: Record<NotificationType, typeof Bell> = {
  STATUS_CHANGE: RefreshCw,
  SUPPLEMENT_REQUEST: AlertTriangle,
  PAYMENT_NOTICE: CreditCard,
  DECISION_NOTICE: CheckCircle2,
}

export default function Dashboard() {
  const navigate = useNavigate()
  const {
    currentUser,
    getUserClaims,
    notifications,
    insuranceTypes,
    markNotificationRead,
  } = useInsuranceStore()

  const userClaims = useMemo(
    () => getUserClaims(currentUser?.id ?? ''),
    [getUserClaims, currentUser?.id]
  )

  const unreadNotifications = useMemo(
    () =>
      notifications
        .filter((n) => n.userId === currentUser?.id && !n.isRead)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [notifications, currentUser?.id]
  )

  const recentClaims = useMemo(
    () =>
      [...userClaims]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        )
        .slice(0, 5),
    [userClaims]
  )

  const stats = useMemo(() => {
    const pending = userClaims.filter((c) =>
      PENDING_STATUSES.includes(c.currentStatus)
    ).length
    const processing = userClaims.filter((c) =>
      PROCESSING_STATUSES.includes(c.currentStatus)
    ).length
    const closed = userClaims.filter((c) =>
      CLOSED_STATUSES.includes(c.currentStatus)
    ).length
    return { pending, processing, closed }
  }, [userClaims])

  const getInsuranceTypeName = (id: string) =>
    insuranceTypes.find((t) => t.id === id)?.name ?? ''

  const today = new Date()
  const dateStr = today.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })

  const statCards = [
    {
      label: '待提交',
      count: stats.pending,
      icon: FileText,
      iconBg: 'bg-navy-100',
      iconColor: 'text-navy-600',
    },
    {
      label: '处理中',
      count: stats.processing,
      icon: Loader,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-500',
    },
    {
      label: '已结案',
      count: stats.closed,
      icon: CheckCircle2,
      iconBg: 'bg-jade-100',
      iconColor: 'text-jade-500',
    },
  ]

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8 animate-fadeIn">
          <div>
            <h1 className="text-2xl font-serif font-semibold text-navy-600">
              您好，{currentUser?.name}
            </h1>
            <p className="text-sm text-navy-300 mt-1">{dateStr}</p>
          </div>
          <button
            onClick={() => navigate('/claim/new')}
            className="btn-amber flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            新建理赔申请
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {statCards.map((card, i) => (
            <div
              key={card.label}
              className="card-hover animate-fadeIn"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full ${card.iconBg} flex items-center justify-center`}
                >
                  <card.icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
                <div>
                  <div className="text-3xl font-bold text-navy-600">
                    {card.count}
                  </div>
                  <div className="text-sm text-navy-300">{card.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <div className="card">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-serif font-semibold text-navy-600">
                  近期理赔
                </h2>
                <span className="text-sm text-navy-300">
                  共 {userClaims.length} 件
                </span>
              </div>
              {recentClaims.length === 0 ? (
                <div className="text-center py-10 text-navy-300">
                  暂无理赔记录
                </div>
              ) : (
                <div className="space-y-3">
                  {recentClaims.map((claim, i) => (
                    <div
                      key={claim.id}
                      onClick={() => navigate(`/claim/${claim.id}`)}
                      className="flex items-center justify-between p-4 rounded-lg border border-surface-100 hover:bg-surface-50 hover:border-navy-200 transition-all cursor-pointer animate-fadeIn"
                      style={{ animationDelay: `${i * 60}ms` }}
                    >
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="badge bg-navy-50 text-navy-500 shrink-0">
                          {getInsuranceTypeName(claim.insuranceTypeId)}
                        </span>
                        <StatusBadge status={claim.currentStatus} />
                        <span className="text-sm text-navy-600 truncate">
                          {claim.accidentDescription.slice(0, 20)}...
                        </span>
                      </div>
                      <div className="flex items-center gap-4 shrink-0 ml-4">
                        <span className="text-sm font-medium text-navy-600">
                          {formatCurrency(claim.claimAmount)}
                        </span>
                        <span className="text-xs text-navy-300">
                          {formatDate(claim.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="card">
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-serif font-semibold text-navy-600">
                  消息通知
                </h2>
                {unreadNotifications.length > 0 && (
                  <span className="badge bg-coral-50 text-coral-500">
                    {unreadNotifications.length} 条未读
                  </span>
                )}
              </div>
              {unreadNotifications.length === 0 ? (
                <div className="text-center py-10 text-navy-300">
                  暂无未读消息
                </div>
              ) : (
                <div className="space-y-3">
                  {unreadNotifications.map((notification, i) => {
                    const IconComp =
                      NOTIFICATION_ICONS[notification.type] ?? Bell
                    return (
                      <div
                        key={notification.id}
                        onClick={() =>
                          markNotificationRead(notification.id)
                        }
                        className="flex gap-3 p-3 rounded-lg hover:bg-surface-50 cursor-pointer transition-all animate-fadeIn"
                        style={{ animationDelay: `${i * 60}ms` }}
                      >
                        <div className="w-8 h-8 rounded-full bg-navy-50 flex items-center justify-center shrink-0 mt-0.5">
                          <IconComp className="w-4 h-4 text-navy-400" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-medium text-navy-600 truncate">
                            {notification.title}
                          </p>
                          <p className="text-xs text-navy-300 mt-0.5 line-clamp-2">
                            {notification.content}
                          </p>
                          <p className="text-xs text-navy-200 mt-1">
                            {formatDate(notification.createdAt)}
                          </p>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
