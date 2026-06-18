import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ClipboardCheck,
  Search,
  AlertCircle,
  MapPin,
  Calendar,
  User,
  FileText,
  ChevronRight,
} from 'lucide-react'
import { useInsuranceStore } from '@/store'
import { formatDate, formatCurrency } from '@/utils/helpers'
import StatusBadge from '@/components/StatusBadge'

const INSURANCE_TAG_COLORS: Record<string, string> = {
  it1: 'bg-blue-50 text-blue-600',
  it2: 'bg-green-50 text-green-600',
  it3: 'bg-amber-50 text-amber-600',
}

type TabKey = 'all' | 'it1' | 'it2' | 'it3'

const TABS: { key: TabKey; label: string }[] = [
  { key: 'all', label: '全部' },
  { key: 'it1', label: '车险' },
  { key: 'it2', label: '健康险' },
  { key: 'it3', label: '财产险' },
]

export default function SpecialistWorkbench() {
  const navigate = useNavigate()
  const { currentUser, getSpecialistClaims, insuranceTypes, users } = useInsuranceStore()
  const [activeTab, setActiveTab] = useState<TabKey>('all')

  const specialistClaims = useMemo(
    () => getSpecialistClaims(currentUser?.id ?? ''),
    [getSpecialistClaims, currentUser?.id]
  )

  const filteredClaims = useMemo(
    () =>
      activeTab === 'all'
        ? specialistClaims
        : specialistClaims.filter((c) => c.insuranceTypeId === activeTab),
    [specialistClaims, activeTab]
  )

  const stats = useMemo(() => {
    const pending = specialistClaims.filter((c) =>
      ['SUBMITTED', 'ACCEPTED'].includes(c.currentStatus)
    ).length
    const investigating = specialistClaims.filter((c) =>
      ['INVESTIGATING', 'SURVEYING'].includes(c.currentStatus)
    ).length
    const approving = specialistClaims.filter((c) =>
      c.currentStatus === 'APPROVING'
    ).length
    return { pending, investigating, approving }
  }, [specialistClaims])

  const getInsuranceName = (id: string) =>
    insuranceTypes.find((t) => t.id === id)?.name ?? ''

  const getUserName = (userId: string) =>
    users.find((u) => u.id === userId)?.name ?? ''

  const getActionButton = (claim: (typeof specialistClaims)[number]) => {
    if (['SUBMITTED', 'ACCEPTED'].includes(claim.currentStatus)) {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/specialist/review/${claim.id}`)
          }}
          className="btn-primary text-sm px-3 py-1.5"
        >
          审核
        </button>
      )
    }
    if (claim.currentStatus === 'APPROVING') {
      return (
        <button
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/specialist/approval/${claim.id}`)
          }}
          className="btn-amber text-sm px-3 py-1.5"
        >
          审批
        </button>
      )
    }
    return null
  }

  const statItems = [
    { label: '待审核', count: stats.pending, icon: ClipboardCheck, bg: 'bg-navy-100', color: 'text-navy-600' },
    { label: '调查中', count: stats.investigating, icon: Search, bg: 'bg-amber-50', color: 'text-amber-600' },
    { label: '待审批', count: stats.approving, icon: AlertCircle, bg: 'bg-orange-50', color: 'text-orange-600' },
  ]

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-serif font-semibold text-navy-600 mb-6 animate-fadeIn">
          专员工作台
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
          {statItems.map((item, i) => (
            <div
              key={item.label}
              className="card animate-fadeIn"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-full ${item.bg} flex items-center justify-center`}>
                  <item.icon className={`w-5 h-5 ${item.color}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-navy-600">{item.count}</div>
                  <div className="text-sm text-navy-300">{item.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-6">
          <div className="w-48 shrink-0">
            <div className="card p-2 space-y-1 sticky top-8">
              {TABS.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`w-full text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.key
                      ? 'bg-navy-600 text-white shadow-card'
                      : 'text-navy-400 hover:bg-surface-50 hover:text-navy-600'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-1 min-w-0">
            {filteredClaims.length === 0 ? (
              <div className="card flex flex-col items-center justify-center py-20">
                <FileText className="w-12 h-12 text-navy-200 mb-3" />
                <p className="text-sm text-navy-300">该分类下暂无理赔案件</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredClaims.map((claim, i) => (
                  <div
                    key={claim.id}
                    onClick={() => navigate(`/specialist/review/${claim.id}`)}
                    className="card-hover animate-fadeIn"
                    style={{ animationDelay: `${i * 60}ms` }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <span className={`badge ${INSURANCE_TAG_COLORS[claim.insuranceTypeId] ?? 'bg-gray-50 text-gray-600'}`}>
                          {getInsuranceName(claim.insuranceTypeId)}
                        </span>
                        <StatusBadge status={claim.currentStatus} />
                      </div>
                      <span className="text-sm font-semibold text-navy-600">
                        {formatCurrency(claim.claimAmount)}
                      </span>
                    </div>

                    <p className="text-sm text-navy-400 line-clamp-2 mb-3">
                      {claim.accidentDescription}
                    </p>

                    <div className="space-y-1.5 mb-4">
                      <div className="flex items-center gap-1.5 text-xs text-navy-300">
                        <User className="w-3.5 h-3.5" />
                        <span>{getUserName(claim.userId)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-navy-300">
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="truncate">{claim.accidentLocation}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-navy-300">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{formatDate(claim.accidentTime)}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-surface-100 pt-3">
                      {getActionButton(claim) ?? <span className="text-xs text-navy-200">无可用操作</span>}
                      <ChevronRight className="w-4 h-4 text-navy-200" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
