import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useInsuranceStore } from '@/store'
import type { DocumentCategory } from '@/types'
import { CLAIM_STATUS_LABELS, DOCUMENT_CATEGORY_LABELS } from '@/types'
import { formatDate, formatCurrency, getDocumentCategoryLabel } from '@/utils/helpers'
import StatusBadge from '@/components/StatusBadge'
import { cn } from '@/lib/utils'
import {
  ArrowLeft,
  MapPin,
  Calendar,
  FileText,
  Upload,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  CheckCircle2,
  Camera,
} from 'lucide-react'

const STATUS_ORDER: string[] = [
  'SUBMITTED',
  'ACCEPTED',
  'INVESTIGATING',
  'SURVEYING',
  'APPROVING',
  'APPROVED',
  'REJECTED',
  'PAYING',
  'PAID',
  'CLOSED',
]

export default function ClaimDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    getClaimById,
    insuranceTypes,
    addDocument,
    markDocumentReceived,
    confirmBankAccount,
  } = useInsuranceStore()

  const claim = id ? getClaimById(id) : undefined

  const [bankInput, setBankInput] = useState('')
  const [bankConfirmed, setBankConfirmed] = useState(false)
  const [supplementDocId, setSupplementDocId] = useState<string | null>(null)
  const [supplementCategory, setSupplementCategory] = useState<DocumentCategory>('OTHER')
  const [supplementFileName, setSupplementFileName] = useState('')
  const [expandedSurveys, setExpandedSurveys] = useState<Set<string>>(new Set())
  const [decisionExpanded, setDecisionExpanded] = useState(false)

  const missingCount = useMemo(
    () => claim?.documents.filter((d) => d.isMissing).length ?? 0,
    [claim]
  )

  const getInsuranceName = (insTypeId: string) =>
    insuranceTypes.find((it) => it.id === insTypeId)?.name ?? '-'

  const toggleSurvey = (surveyId: string) => {
    setExpandedSurveys((prev) => {
      const next = new Set(prev)
      if (next.has(surveyId)) next.delete(surveyId)
      else next.add(surveyId)
      return next
    })
  }

  const handleSupplementSubmit = () => {
    if (!id || !supplementDocId || !supplementFileName.trim()) return
    addDocument(id, {
      claimId: id,
      fileName: supplementFileName.trim(),
      fileUrl: `/uploads/${id}/supplement_${Date.now()}`,
      fileType: 'application/pdf',
      category: supplementCategory,
      isMissing: false,
    })
    markDocumentReceived(id, supplementDocId)
    setSupplementDocId(null)
    setSupplementFileName('')
    setSupplementCategory('OTHER')
  }

  const handleConfirmBank = () => {
    if (!id || !bankInput.trim()) return
    confirmBankAccount(id, bankInput.trim())
    setBankConfirmed(true)
  }

  if (!claim) {
    return (
      <div className="mx-auto max-w-6xl p-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-1.5 text-sm text-gray-500 hover:text-amber-600"
        >
          <ArrowLeft className="h-4 w-4" />
          返回
        </button>
        <div className="flex flex-col items-center justify-center py-20">
          <FileText className="mb-3 h-12 w-12 text-gray-300" />
          <p className="text-sm text-gray-400">未找到该理赔案件</p>
        </div>
      </div>
    )
  }

  const currentIndex = STATUS_ORDER.indexOf(claim.currentStatus)

  return (
    <div className="mx-auto max-w-6xl p-6 animate-fadeIn">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-1.5 text-sm text-gray-500 hover:text-amber-600 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        返回
      </button>

      <div className="mb-4 flex items-center gap-4">
        <h1 className="text-2xl font-bold text-gray-900">理赔 {claim.id}</h1>
        <span className="text-lg">
          <StatusBadge status={claim.currentStatus} />
        </span>
      </div>

      {claim.currentStatus === 'APPROVED' && (
        <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-amber-800">
          <AlertTriangle className="h-5 w-5 flex-shrink-0" />
          <span className="font-medium">理赔已通过，请确认银行账号</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5 lg:gap-8">
        <div className="lg:col-span-3 space-y-6">
          <div className="card">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">案件信息</h2>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">险种</span>
                <span className="text-sm font-medium text-gray-900">{getInsuranceName(claim.insuranceTypeId)}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">事故描述</span>
                <span className="text-sm text-gray-700">{claim.accidentDescription}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">事故时间</span>
                <span className="flex items-center gap-1 text-sm text-gray-700">
                  <Calendar className="h-3.5 w-3.5 text-gray-400" />
                  {formatDate(claim.accidentTime)}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">事故地点</span>
                <span className="flex items-center gap-1 text-sm text-gray-700">
                  <MapPin className="h-3.5 w-3.5 text-gray-400" />
                  {claim.accidentLocation}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="w-20 flex-shrink-0 text-sm text-gray-500">理赔金额</span>
                <span className="text-sm font-semibold text-amber-600">{formatCurrency(claim.claimAmount)}</span>
              </div>
              {claim.approvedAmount != null && (
                <div className="flex items-center gap-3">
                  <span className="w-20 flex-shrink-0 text-sm text-gray-500">核定金额</span>
                  <span className="text-sm font-semibold text-green-600">{formatCurrency(claim.approvedAmount)}</span>
                </div>
              )}
              {claim.rejectReason && (
                <div className="flex items-start gap-3">
                  <span className="w-20 flex-shrink-0 text-sm text-gray-500">拒赔原因</span>
                  <span className="text-sm text-red-600">{claim.rejectReason}</span>
                </div>
              )}
            </div>
          </div>

          <div className="card">
            <h2 className="mb-4 text-lg font-semibold text-gray-900">状态历程</h2>
            <div className="relative ml-2">
              {claim.statusHistory.map((record, i) => {
                const recordIndex = STATUS_ORDER.indexOf(record.status)
                const isCurrent = record.status === claim.currentStatus
                const isPast = recordIndex < currentIndex
                const isFuture = recordIndex > currentIndex

                return (
                  <div
                    key={record.id}
                    className="relative pb-6 last:pb-0"
                    style={{
                      animation: 'fadeSlideUp 0.4s ease-out both',
                      animationDelay: `${i * 100}ms`,
                    }}
                  >
                    {i < claim.statusHistory.length - 1 && (
                      <div
                        className="absolute left-[7px] top-5 w-0.5 bg-gray-200"
                        style={{ height: 'calc(100% - 20px)' }}
                      />
                    )}
                    <div className="flex items-start gap-4">
                      <div
                        className={cn(
                          'relative z-10 mt-1 h-4 w-4 flex-shrink-0 rounded-full border-2',
                          isCurrent && 'border-amber-500 bg-amber-500',
                          isPast && 'border-gray-400 bg-white',
                          isFuture && 'border-gray-300 bg-gray-100'
                        )}
                      >
                        {isCurrent && (
                          <span className="absolute inset-0 animate-ping rounded-full bg-amber-400 opacity-50" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={cn(
                              'text-sm font-medium',
                              isCurrent && 'text-amber-600',
                              isPast && 'text-gray-700',
                              isFuture && 'text-gray-400'
                            )}
                          >
                            {CLAIM_STATUS_LABELS[record.status as keyof typeof CLAIM_STATUS_LABELS] ?? record.status}
                          </span>
                        </div>
                        <div className="mt-0.5 flex items-center gap-3 text-xs text-gray-400">
                          <span>{formatDate(record.createdAt)}</span>
                          <span>{record.operator}</span>
                        </div>
                        {record.remark && (
                          <p className="mt-1 text-xs text-gray-500">{record.remark}</p>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          <div className="card">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">材料文件</h2>
              <span className="text-xs text-gray-400">
                共 {claim.documents.length} 份
                {missingCount > 0 && (
                  <span className="ml-1 text-red-500">· {missingCount} 项缺失</span>
                )}
              </span>
            </div>

            <div className="space-y-2">
              {claim.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="rounded-lg border border-gray-100 bg-gray-50 p-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center rounded bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-600">
                      {getDocumentCategoryLabel(doc.category)}
                    </span>
                    {doc.isMissing && (
                      <span className="inline-flex items-center rounded bg-red-50 px-1.5 py-0.5 text-xs font-medium text-red-600">
                        缺失
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 text-sm text-gray-700">{doc.fileName}</p>
                  <p className="mt-0.5 text-xs text-gray-400">{formatDate(doc.uploadedAt)}</p>
                  {doc.isMissing && doc.missingNote && (
                    <p className="mt-1 text-xs text-red-500">{doc.missingNote}</p>
                  )}
                  {doc.isMissing && (
                    supplementDocId === doc.id ? (
                      <div className="mt-3 space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3">
                        <select
                          value={supplementCategory}
                          onChange={(e) => setSupplementCategory(e.target.value as DocumentCategory)}
                          className="select-field text-sm"
                        >
                          {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={supplementFileName}
                          onChange={(e) => setSupplementFileName(e.target.value)}
                          placeholder="输入文件名"
                          className="input-field text-sm"
                        />
                        <div className="flex gap-2">
                          <button
                            onClick={handleSupplementSubmit}
                            disabled={!supplementFileName.trim()}
                            className="btn-amber px-3 py-1.5 text-xs disabled:opacity-50"
                          >
                            提交
                          </button>
                          <button
                            onClick={() => {
                              setSupplementDocId(null)
                              setSupplementFileName('')
                              setSupplementCategory('OTHER')
                            }}
                            className="px-3 py-1.5 text-xs text-gray-500 hover:text-gray-700"
                          >
                            取消
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setSupplementDocId(doc.id)}
                        className="mt-2 flex items-center gap-1 text-xs font-medium text-amber-600 hover:text-amber-700"
                      >
                        <Upload className="h-3 w-3" />
                        补充上传
                      </button>
                    )
                  )}
                </div>
              ))}
            </div>
          </div>

          {claim.surveys.length > 0 && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900">查勘记录</h2>
              <div className="space-y-3">
                {claim.surveys.map((survey) => {
                  const isExpanded = expandedSurveys.has(survey.id)
                  return (
                    <div key={survey.id} className="rounded-lg border border-gray-100 bg-gray-50">
                      <button
                        onClick={() => toggleSurvey(survey.id)}
                        className="flex w-full items-center justify-between p-3 text-left"
                      >
                        <div>
                          <p className="text-sm font-medium text-gray-700">
                            {formatDate(survey.surveyTime)}
                          </p>
                          <p className="mt-0.5 text-xs text-gray-400">{survey.surveyLocation}</p>
                        </div>
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        )}
                      </button>
                      {isExpanded && (
                        <div className="border-t border-gray-100 px-3 pb-3 pt-2">
                          <div className="space-y-1.5 text-sm">
                            <div className="flex gap-2">
                              <span className="text-gray-500">查勘员:</span>
                              <span className="text-gray-700">{survey.surveyor}</span>
                            </div>
                            <div className="flex gap-2">
                              <span className="text-gray-500">查勘结果:</span>
                              <span className="text-gray-700">{survey.result}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-gray-500">现场照片:</span>
                              <span className="flex items-center gap-1 text-gray-700">
                                <Camera className="h-3.5 w-3.5" />
                                {survey.photos.length} 张
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {claim.currentStatus === 'APPROVED' && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900">银行账号确认</h2>
              {bankConfirmed || claim.bankAccount ? (
                <div className="flex items-center gap-2 rounded-lg bg-green-50 p-3 text-green-700">
                  <CheckCircle2 className="h-5 w-5 flex-shrink-0" />
                  <span className="text-sm font-medium">银行账号已确认，付款流程已启动</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600">请确认您的银行账号以触发付款流程</p>
                  <input
                    type="text"
                    value={bankInput}
                    onChange={(e) => setBankInput(e.target.value)}
                    placeholder="请输入银行账号"
                    className="input-field"
                  />
                  <button
                    onClick={handleConfirmBank}
                    disabled={!bankInput.trim()}
                    className="btn-amber w-full disabled:opacity-50"
                  >
                    确认账号
                  </button>
                </div>
              )}
            </div>
          )}

          {claim.decisionDocUrl && (
            <div className="card">
              <h2 className="mb-3 text-lg font-semibold text-gray-900">理赔决定书</h2>
              <div className="flex items-center gap-3">
                <FileText className="h-8 w-8 text-amber-500" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-700">理赔决定书</p>
                  <p className="text-xs text-gray-400">{claim.id}_decision.pdf</p>
                </div>
                <button
                  onClick={() => setDecisionExpanded(!decisionExpanded)}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  查看决定书
                </button>
              </div>
              {decisionExpanded && (
                <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                  <p>理赔决定书编号: DEC-{claim.id}</p>
                  <p className="mt-1">
                    案件 {claim.id} 已于 {formatDate(claim.updatedAt)} 作出理赔决定。
                    {claim.currentStatus === 'REJECTED'
                      ? '该理赔申请已被拒赔。'
                      : `核定金额: ${formatCurrency(claim.approvedAmount ?? 0)}`}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
