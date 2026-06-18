import { useState, useMemo } from 'react'
import { FileText, Clock, XCircle, DollarSign } from 'lucide-react'
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts'
import { differenceInDays, format, subDays, parseISO, isAfter } from 'date-fns'
import { useInsuranceStore } from '@/store'
import type { ClaimStatusType } from '@/types'
import { formatCurrency } from '@/utils/helpers'

type TimeRange = '7d' | '30d' | '90d' | 'all'

const TIME_RANGE_OPTIONS: { key: TimeRange; label: string }[] = [
  { key: '7d', label: '近7天' },
  { key: '30d', label: '近30天' },
  { key: '90d', label: '近90天' },
  { key: 'all', label: '全部' },
]

const APPROVED_STATUSES: ClaimStatusType[] = ['APPROVED', 'PAID', 'CLOSED']
const REJECTED_STATUSES: ClaimStatusType[] = ['REJECTED']
const PROCESSING_STATUSES: ClaimStatusType[] = [
  'SUBMITTED',
  'ACCEPTED',
  'INVESTIGATING',
  'SURVEYING',
  'APPROVING',
  'PAYING',
]

const INSURANCE_TYPE_COLORS: Record<string, string> = {
  it1: '#4367AF',
  it2: '#2D9B83',
  it3: '#C8956C',
}

const REASON_KEYWORDS: { label: string; keywords: string[] }[] = [
  { label: '追尾碰撞', keywords: ['追尾'] },
  { label: '医疗住院', keywords: ['住院', '手术', '骨折'] },
  { label: '财产损失', keywords: ['漏水', '水管', '受损'] },
  { label: '刮蹭事故', keywords: ['刮蹭', '划痕'] },
  { label: '暴雨灾害', keywords: ['暴雨', '进水', '被淹'] },
  { label: '火灾损失', keywords: ['火灾', '烧毁', '起火'] },
  { label: '侧翻事故', keywords: ['侧翻', '打滑'] },
  { label: '酒驾事故', keywords: ['酒驾', '酒精'] },
]

export default function Statistics() {
  const [timeRange, setTimeRange] = useState<TimeRange>('30d')
  const { claims, insuranceTypes } = useInsuranceStore()

  const filteredClaims = useMemo(() => {
    if (timeRange === 'all') return claims
    const days = timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90
    const cutoff = subDays(new Date(), days)
    return claims.filter((c) => isAfter(parseISO(c.createdAt), cutoff))
  }, [claims, timeRange])

  const getInsuranceTypeName = (id: string) =>
    insuranceTypes.find((t) => t.id === id)?.name ?? '未知'

  const totalClaims = filteredClaims.length

  const avgProcessingDays = useMemo(() => {
    const resolved = filteredClaims.filter((c) =>
      [...APPROVED_STATUSES, ...REJECTED_STATUSES].includes(c.currentStatus)
    )
    if (resolved.length === 0) return 0
    const total = resolved.reduce((sum, c) => {
      return sum + differenceInDays(parseISO(c.updatedAt), parseISO(c.createdAt))
    }, 0)
    return Math.round((total / resolved.length) * 10) / 10
  }, [filteredClaims])

  const rejectionRate = useMemo(() => {
    if (totalClaims === 0) return 0
    const rejected = filteredClaims.filter((c) =>
      REJECTED_STATUSES.includes(c.currentStatus)
    ).length
    return Math.round((rejected / totalClaims) * 1000) / 10
  }, [filteredClaims, totalClaims])

  const totalApprovedAmount = useMemo(() => {
    return filteredClaims.reduce((sum, c) => {
      return sum + (c.approvedAmount ?? 0)
    }, 0)
  }, [filteredClaims])

  const trendData = useMemo(() => {
    const monthMap = new Map<string, { month: string; [key: string]: string | number }>()
    const types = insuranceTypes.map((t) => t.id)

    filteredClaims.forEach((c) => {
      const month = format(parseISO(c.createdAt), 'yyyy-MM')
      if (!monthMap.has(month)) {
        const entry: { month: string; [key: string]: string | number } = { month }
        types.forEach((t) => (entry[t] = 0))
        monthMap.set(month, entry)
      }
      const entry = monthMap.get(month)!
      entry[c.insuranceTypeId] = ((entry[c.insuranceTypeId] as number) ?? 0) + 1
    })

    return Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => {
        const result: Record<string, string | number> = {
          month: v.month.substring(5),
        }
        types.forEach((t) => {
          result[t] = v[t] ?? 0
        })
        return result
      })
  }, [filteredClaims, insuranceTypes])

  const pieData = useMemo(() => {
    const approved = filteredClaims.filter((c) =>
      APPROVED_STATUSES.includes(c.currentStatus)
    ).length
    const rejected = filteredClaims.filter((c) =>
      REJECTED_STATUSES.includes(c.currentStatus)
    ).length
    const processing = filteredClaims.filter((c) =>
      PROCESSING_STATUSES.includes(c.currentStatus)
    ).length
    return [
      { name: '已通过', value: approved, color: '#2D9B83' },
      { name: '已拒赔', value: rejected, color: '#E05252' },
      { name: '处理中', value: processing, color: '#A1B3D7' },
    ].filter((d) => d.value > 0)
  }, [filteredClaims])

  const barData = useMemo(() => {
    return insuranceTypes.map((t) => {
      const typeClaims = filteredClaims.filter(
        (c) =>
          c.insuranceTypeId === t.id &&
          [...APPROVED_STATUSES, ...REJECTED_STATUSES].includes(c.currentStatus)
      )
      const avg =
        typeClaims.length === 0
          ? 0
          : typeClaims.reduce((sum, c) => {
              return (
                sum +
                differenceInDays(parseISO(c.updatedAt), parseISO(c.createdAt))
              )
            }, 0) / typeClaims.length
      return {
        name: t.name,
        days: Math.round(avg * 10) / 10,
        fill: INSURANCE_TYPE_COLORS[t.id],
      }
    })
  }, [filteredClaims, insuranceTypes])

  const topReasons = useMemo(() => {
    const counts = REASON_KEYWORDS.map((r) => {
      const count = filteredClaims.filter((c) =>
        r.keywords.some((kw) => c.accidentDescription.includes(kw))
      ).length
      return { name: r.label, count }
    })
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)

    const maxCount = counts.length > 0 ? counts[0].count : 1
    return counts.map((r) => ({
      ...r,
      percent: Math.round((r.count / maxCount) * 100),
    }))
  }, [filteredClaims])

  const statCards = [
    {
      label: '总案件量',
      value: totalClaims,
      icon: FileText,
      iconBg: 'bg-navy-100',
      iconColor: 'text-navy-600',
    },
    {
      label: '平均处理周期',
      value: `${avgProcessingDays} 天`,
      icon: Clock,
      iconBg: 'bg-amber-100',
      iconColor: 'text-amber-600',
    },
    {
      label: '拒赔率',
      value: `${rejectionRate}%`,
      icon: XCircle,
      iconBg: 'bg-coral-50',
      iconColor: 'text-coral-500',
    },
    {
      label: '理赔总额',
      value: formatCurrency(totalApprovedAmount),
      icon: DollarSign,
      iconBg: 'bg-jade-50',
      iconColor: 'text-jade-500',
    },
  ]

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-7xl mx-auto px-4 py-8 animate-fadeIn">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-serif font-semibold text-navy-600">
            统计分析
          </h1>
          <div className="flex rounded-lg border border-surface-200 overflow-hidden">
            {TIME_RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                onClick={() => setTimeRange(opt.key)}
                className={`px-4 py-2 text-sm font-medium transition-colors ${
                  timeRange === opt.key
                    ? 'bg-navy-600 text-white'
                    : 'bg-white text-navy-400 hover:bg-navy-50'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          {statCards.map((card, i) => (
            <div
              key={card.label}
              className="card animate-fadeIn"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full ${card.iconBg} flex items-center justify-center`}
                >
                  <card.icon className={`w-6 h-6 ${card.iconColor}`} />
                </div>
                <div>
                  <div className="text-2xl font-bold text-navy-600">
                    {card.value}
                  </div>
                  <div className="text-sm text-navy-300">{card.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h2 className="text-lg font-serif font-semibold text-navy-600 mb-4">
              案件量趋势
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" />
                <XAxis
                  dataKey="month"
                  tick={{ fill: '#728DC3', fontSize: 12 }}
                />
                <YAxis tick={{ fill: '#728DC3', fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #DDE1E8',
                    boxShadow: '0 2px 8px rgba(27,42,74,0.06)',
                  }}
                />
                <Legend />
                {insuranceTypes.map((t) => (
                  <Line
                    key={t.id}
                    type="monotone"
                    dataKey={t.id}
                    name={t.name}
                    stroke={INSURANCE_TYPE_COLORS[t.id]}
                    strokeWidth={2}
                    dot={{ r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="text-lg font-serif font-semibold text-navy-600 mb-4">
              拒赔率分析
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={4}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #DDE1E8',
                    boxShadow: '0 2px 8px rgba(27,42,74,0.06)',
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="text-lg font-serif font-semibold text-navy-600 mb-4">
              各险种处理周期
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F4" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#728DC3', fontSize: 12 }}
                />
                <YAxis
                  tick={{ fill: '#728DC3', fontSize: 12 }}
                  unit="天"
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '8px',
                    border: '1px solid #DDE1E8',
                    boxShadow: '0 2px 8px rgba(27,42,74,0.06)',
                  }}
                  formatter={(value: number) => [`${value} 天`, '平均周期']}
                />
                <Bar dataKey="days" name="平均周期" radius={[6, 6, 0, 0]}>
                  {barData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h2 className="text-lg font-serif font-semibold text-navy-600 mb-4">
              高频理赔原因
            </h2>
            <div className="space-y-4">
              {topReasons.map((reason) => (
                <div key={reason.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-sm font-medium text-navy-600">
                      {reason.name}
                    </span>
                    <span className="text-sm font-semibold text-navy-400">
                      {reason.count} 件
                    </span>
                  </div>
                  <div className="w-full bg-surface-100 rounded-full h-2.5">
                    <div
                      className="h-2.5 rounded-full bg-navy-500 transition-all duration-500"
                      style={{ width: `${reason.percent}%` }}
                    />
                  </div>
                </div>
              ))}
              {topReasons.length === 0 && (
                <div className="text-center py-10 text-navy-300">
                  暂无数据
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
