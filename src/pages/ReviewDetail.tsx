import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  FileCheck,
  FileX2,
  MapPin,
  Calendar,
  User,
  DollarSign,
  Shield,
  Search,
  CheckCircle2,
  Clock,
  Image,
  FileText,
  File,
  AlertTriangle,
} from 'lucide-react'
import { useInsuranceStore } from '@/store'
import type { ClaimStatusType } from '@/types'
import { CLAIM_STATUS_LABELS } from '@/types'
import { formatDate, formatCurrency, getDocumentCategoryLabel } from '@/utils/helpers'
import StatusBadge from '@/components/StatusBadge'

export default function ReviewDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    getClaimById,
    users,
    insuranceTypes,
    updateClaimStatus,
    markDocumentMissing,
    markDocumentReceived,
    assignSpecialist,
  } = useInsuranceStore()

  const [missingDocId, setMissingDocId] = useState<string | null>(null)
  const [missingNote, setMissingNote] = useState('')
  const [selectedSpecialist, setSelectedSpecialist] = useState('')

  const claim = id ? getClaimById(id) : undefined

  const missingCount = useMemo(
    () => claim?.documents.filter((d) => d.isMissing).length ?? 0,
    [claim]
  )
  const totalDocCount = claim?.documents.length ?? 0
  const allDocsComplete = missingCount === 0 && totalDocCount > 0

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return Image
    if (type.includes('pdf')) return FileText
    return File
  }

  const applicant = useMemo(
    () => (claim ? users.find((u) => u.id === claim.userId) : undefined),
    [claim, users]
  )

  const insuranceName = useMemo(
    () => (claim ? insuranceTypes.find((t) => t.id === claim.insuranceTypeId)?.name ?? '' : ''),
    [claim, insuranceTypes]
  )

  const matchingSpecialists = useMemo(
    () =>
      claim
        ? users.filter(
            (u) => u.role === 'specialist' && u.insuranceTypeId === claim.insuranceTypeId
          )
        : [],
    [users, claim]
  )

  if (!claim) {
    return (
      <div className="min-h-screen bg-surface-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-navy-300 text-lg">未找到该理赔案件</p>
          <button onClick={() => navigate('/specialist')} className="btn-primary mt-4">
            返回工作台
          </button>
        </div>
      </div>
    )
  }

  const handleMarkMissing = (docId: string) => {
    if (!missingNote.trim()) return
    markDocumentMissing(claim.id, docId, missingNote.trim())
    setMissingDocId(null)
    setMissingNote('')
  }

  const handleStatusTransition = (newStatus: ClaimStatusType, remark: string) => {
    updateClaimStatus(claim.id, newStatus, remark)
  }

  const handleAssignSpecialist = () => {
    if (!selectedSpecialist) return
    assignSpecialist(claim.id, selectedSpecialist)
    setSelectedSpecialist('')
  }

  const renderStatusActions = () => {
    switch (claim.currentStatus) {
      case 'SUBMITTED':
        return (
          <button
            onClick={() => handleStatusTransition('ACCEPTED', '案件已受理')}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            受理
          </button>
        )
      case 'ACCEPTED':
        return (
          <button
            onClick={() => handleStatusTransition('INVESTIGATING', '开始调查')}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <Search className="w-4 h-4" />
            开始调查
          </button>
        )
      case 'INVESTIGATING':
        return (
          <div className="space-y-3">
            <button
              onClick={() => handleStatusTransition('APPROVING', '提交审批')}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              提交审批
            </button>
            <button
              onClick={() => navigate(`/specialist/survey?claimId=${claim.id}`)}
              className="btn-secondary w-full flex items-center justify-center gap-2"
            >
              <MapPin className="w-4 h-4" />
              安排查勘
            </button>
          </div>
        )
      case 'SURVEYING':
        return (
          <button
            onClick={() => handleStatusTransition('APPROVING', '提交审批')}
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" />
            提交审批
          </button>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate('/specialist')}
          className="flex items-center gap-1.5 text-sm text-navy-300 hover:text-navy-600 mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          返回工作台
        </button>

        <div className="card mb-6 animate-fadeIn">
          <div className="flex items-center gap-3 mb-3">
            <h2 className="text-lg font-serif font-semibold text-navy-600">
              理赔案件 {claim.id}
            </h2>
            <StatusBadge status={claim.currentStatus} />
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="flex items-center gap-1.5 text-navy-400">
              <Shield className="w-4 h-4" />
              <span>{insuranceName}</span>
            </div>
            <div className="flex items-center gap-1.5 text-navy-400">
              <User className="w-4 h-4" />
              <span>{applicant?.name ?? '-'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-navy-400">
              <DollarSign className="w-4 h-4" />
              <span>{formatCurrency(claim.claimAmount)}</span>
            </div>
            <div className="flex items-center gap-1.5 text-navy-400">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(claim.createdAt)}</span>
            </div>
          </div>
          <div className="mt-3 text-sm text-navy-400 line-clamp-2">
            {claim.accidentDescription}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-xs text-navy-300">
            <MapPin className="w-3.5 h-3.5" />
            <span>{claim.accidentLocation}</span>
            <span className="mx-2">·</span>
            <Calendar className="w-3.5 h-3.5" />
            <span>{formatDate(claim.accidentTime)}</span>
          </div>
        </div>

        {allDocsComplete && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-jade-400 bg-jade-50 px-4 py-3 text-jade-700 animate-pulse-soft">
            <FileCheck className="h-5 w-5 flex-shrink-0" />
            <span className="font-medium">材料已齐全，可进行下一步操作</span>
          </div>
        )}

        {missingCount > 0 && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-amber-400 bg-amber-50 px-4 py-3 text-amber-700">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <span className="font-medium">有 {missingCount} 项材料缺失，待申请人补充</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3">
            <div className="card">
              <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                材料审核
              </h3>
              {claim.documents.length === 0 ? (
                <div className="text-center py-10 text-navy-300 text-sm">
                  暂无上传材料
                </div>
              ) : (
                <div className="space-y-3">
                  {claim.documents.map((doc) => {
                    const FileIcon = getFileIcon(doc.fileType)
                    return (
                      <div
                        key={doc.id}
                        className="flex items-start justify-between p-4 rounded-lg border border-surface-100 hover:border-navy-200 transition-all"
                      >
                        <div className="flex items-start gap-3 flex-1 min-w-0">
                          {doc.fileType.startsWith('image/') && doc.fileUrl ? (
                            <img
                              src={doc.fileUrl}
                              alt={doc.fileName}
                              className="h-14 w-14 rounded-md object-cover shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => window.open(doc.fileUrl, '_blank')}
                            />
                          ) : (
                            <div className="h-14 w-14 rounded-md bg-navy-50 flex items-center justify-center shrink-0 cursor-pointer hover:bg-navy-100 transition-colors"
                                 onClick={doc.fileUrl ? () => window.open(doc.fileUrl, '_blank') : undefined}>
                              <FileIcon className="h-7 w-7 text-navy-400" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="badge bg-navy-50 text-navy-500">
                                {getDocumentCategoryLabel(doc.category)}
                              </span>
                              {doc.isMissing && (
                                <span className="badge bg-amber-50 text-amber-600">
                                  待补件
                                </span>
                              )}
                              {!doc.isMissing && (
                                <span className="badge bg-jade-50 text-jade-600">
                                  已通过
                                </span>
                              )}
                            </div>
                            <p className="text-sm font-medium text-navy-600 truncate">{doc.fileName}</p>
                            <p className="text-xs text-navy-300 mt-0.5">{formatDate(doc.uploadedAt)}</p>
                            {doc.isMissing && doc.missingNote && (
                              <p className="text-xs text-amber-500 mt-1">
                                缺失原因：{doc.missingNote}
                              </p>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-3 shrink-0">
                          {missingDocId === doc.id ? (
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={missingNote}
                                onChange={(e) => setMissingNote(e.target.value)}
                                placeholder="输入缺失说明"
                                className="input-field text-xs py-1.5 px-2 w-36"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') handleMarkMissing(doc.id)
                                  if (e.key === 'Escape') {
                                    setMissingDocId(null)
                                    setMissingNote('')
                                  }
                                }}
                              />
                              <button
                                onClick={() => handleMarkMissing(doc.id)}
                                className="text-xs px-2 py-1.5 bg-amber-500 text-white rounded hover:bg-amber-400 transition-colors"
                              >
                                确认
                              </button>
                              <button
                                onClick={() => {
                                  setMissingDocId(null)
                                  setMissingNote('')
                                }}
                                className="text-xs px-2 py-1.5 text-navy-300 hover:text-navy-600 transition-colors"
                              >
                                取消
                              </button>
                            </div>
                          ) : (
                            <>
                              <button
                                onClick={() => markDocumentReceived(claim.id, doc.id)}
                                className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-jade-50 text-jade-600 rounded hover:bg-jade-100 transition-colors"
                              >
                                <FileCheck className="w-3.5 h-3.5" />
                                通过
                              </button>
                              <button
                                onClick={() => setMissingDocId(doc.id)}
                                className="flex items-center gap-1 text-xs px-2.5 py-1.5 bg-amber-50 text-amber-600 rounded hover:bg-amber-100 transition-colors"
                              >
                                <FileX2 className="w-3.5 h-3.5" />
                                标注缺失
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-2 space-y-4">
            <div className="card">
              <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                操作面板
              </h3>
              <div className="flex items-center gap-2 mb-6">
                <span className="text-sm text-navy-400">当前状态</span>
                <span className="text-lg">
                  <StatusBadge status={claim.currentStatus} />
                </span>
              </div>
              {renderStatusActions()}
            </div>

            {!claim.specialistId && (
              <div className="card">
                <h3 className="text-base font-serif font-semibold text-navy-600 mb-3">
                  分配专员
                </h3>
                <select
                  value={selectedSpecialist}
                  onChange={(e) => setSelectedSpecialist(e.target.value)}
                  className="select-field mb-3"
                >
                  <option value="">选择专员</option>
                  {matchingSpecialists.map((s) => (
                    <option key={s.id} value={s.id}>{s.name}</option>
                  ))}
                </select>
                <button
                  onClick={handleAssignSpecialist}
                  disabled={!selectedSpecialist}
                  className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  分配
                </button>
              </div>
            )}

            <div className="card">
              <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                状态历史
              </h3>
              <div className="relative">
                <div className="absolute left-3.5 top-0 bottom-0 w-px bg-surface-200" />
                <div className="space-y-4">
                  {claim.statusHistory.map((record, i) => (
                    <div key={record.id} className="flex items-start gap-3 relative">
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                          i === claim.statusHistory.length - 1
                            ? 'bg-navy-600 text-white'
                            : 'bg-surface-100 text-navy-400'
                        }`}
                      >
                        {i === claim.statusHistory.length - 1 ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 pt-0.5">
                        <span className="text-sm font-medium text-navy-600">
                          {CLAIM_STATUS_LABELS[record.status]}
                        </span>
                        <p className="text-xs text-navy-300 mt-0.5">{record.remark}</p>
                        <p className="text-xs text-navy-200 mt-0.5">
                          {record.operator} · {formatDate(record.createdAt)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
