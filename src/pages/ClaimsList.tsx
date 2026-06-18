import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInsuranceStore } from '@/store'
import { CLAIM_STATUS_LABELS } from '@/types'
import type { ClaimStatusType } from '@/types'
import { formatDate, formatCurrency } from '@/utils/helpers'
import StatusBadge from '@/components/StatusBadge'
import { MapPin, Calendar, ChevronRight, Search, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

const INSURANCE_TAG_COLORS: Record<string, string> = {
  it1: 'bg-blue-100 text-blue-700',
  it2: 'bg-green-100 text-green-700',
  it3: 'bg-amber-100 text-amber-700',
}

export default function ClaimsList() {
  const navigate = useNavigate()
  const { insuranceTypes, currentUser, getUserClaims } = useInsuranceStore()

  const [filterType, setFilterType] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [searchText, setSearchText] = useState('')

  const filtered = useMemo(() => {
    const claims = currentUser ? getUserClaims(currentUser.id) : []
    return claims.filter(claim => {
      if (filterType && claim.insuranceTypeId !== filterType) return false
      if (filterStatus && claim.currentStatus !== filterStatus) return false
      if (searchText) {
        const lower = searchText.toLowerCase()
        return (
          claim.accidentDescription.toLowerCase().includes(lower) ||
          claim.accidentLocation.toLowerCase().includes(lower) ||
          claim.id.toLowerCase().includes(lower)
        )
      }
      return true
    })
  }, [currentUser, getUserClaims, filterType, filterStatus, searchText])

  const getInsuranceName = (id: string) => insuranceTypes.find(it => it.id === id)?.name ?? '-'

  return (
    <div className="mx-auto max-w-5xl p-6">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">我的理赔</h1>
        <button
          onClick={() => navigate('/claim/new')}
          className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
        >
          新建理赔
        </button>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <select
          value={filterType}
          onChange={e => setFilterType(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        >
          <option value="">全部险种</option>
          {insuranceTypes.map(it => (
            <option key={it.id} value={it.id}>{it.name}</option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={e => setFilterStatus(e.target.value)}
          className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
        >
          <option value="">全部状态</option>
          {Object.entries(CLAIM_STATUS_LABELS).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchText}
            onChange={e => setSearchText(e.target.value)}
            placeholder="搜索事故描述、地点..."
            className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-20">
          <FileText className="mb-3 h-12 w-12 text-gray-300" />
          <p className="text-sm text-gray-400">暂无匹配的理赔记录</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((claim, i) => (
            <div
              key={claim.id}
              onClick={() => navigate(`/claim/${claim.id}`)}
              className="group cursor-pointer rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-all hover:border-amber-300 hover:shadow-md"
              style={{
                animation: 'fadeSlideUp 0.4s ease-out both',
                animationDelay: `${i * 60}ms`,
              }}
            >
              <div className="mb-3 flex items-center justify-between">
                <span
                  className={cn(
                    'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
                    INSURANCE_TAG_COLORS[claim.insuranceTypeId] ?? 'bg-gray-100 text-gray-600'
                  )}
                >
                  {getInsuranceName(claim.insuranceTypeId)}
                </span>
                <StatusBadge status={claim.currentStatus as ClaimStatusType} />
              </div>

              <p className="mb-3 line-clamp-2 text-sm text-gray-600">
                {claim.accidentDescription}
              </p>

              <div className="mb-3 space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <MapPin className="h-3.5 w-3.5" />
                  <span className="truncate">{claim.accidentLocation}</span>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-gray-400">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{formatDate(claim.accidentTime)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                <span className="text-sm font-semibold text-amber-600">
                  {formatCurrency(claim.claimAmount)}
                </span>
                <ChevronRight className="h-4 w-4 text-gray-300 transition-transform group-hover:translate-x-0.5 group-hover:text-amber-500" />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
