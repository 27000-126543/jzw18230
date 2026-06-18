import { useState, useMemo } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Shield,
  User,
  Calendar,
  MapPin,
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Banknote,
  CheckCheck,
  Printer,
  AlertCircle,
} from 'lucide-react'
import { useInsuranceStore } from '@/store'
import { formatDate, formatCurrency, getDocumentCategoryLabel } from '@/utils/helpers'
import StatusBadge from '@/components/StatusBadge'

export default function ApprovalPayment() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    getClaimById,
    users,
    insuranceTypes,
    approveClaim,
    rejectClaim,
    updateClaimStatus,
  } = useInsuranceStore()

  const claim = id ? getClaimById(id) : undefined

  const [actionMode, setActionMode] = useState<'approve' | 'reject' | null>(null)
  const [approvedAmount, setApprovedAmount] = useState('')
  const [rejectReason, setRejectReason] = useState('')

  const applicant = useMemo(
    () => (claim ? users.find((u) => u.id === claim.userId) : undefined),
    [claim, users]
  )

  const insuranceName = useMemo(
    () => (claim ? insuranceTypes.find((t) => t.id === claim.insuranceTypeId)?.name ?? '' : ''),
    [claim, insuranceTypes]
  )

  const docStats = useMemo(() => {
    if (!claim) return { total: 0, passed: 0, missing: 0 }
    const total = claim.documents.length
    const missing = claim.documents.filter((d) => d.isMissing).length
    return { total, passed: total - missing, missing }
  }, [claim])

  if (!claim) {
    return (
      <div className="min-h-screen bg-surface-50 flex items-center justify-center">
        <div className="text-center">
          <FileText className="mx-auto mb-3 h-12 w-12 text-navy-300" />
          <p className="text-navy-300 text-lg">未找到该理赔案件</p>
          <button onClick={() => navigate('/specialist')} className="btn-primary mt-4">
            返回工作台
          </button>
        </div>
      </div>
    )
  }

  const handleApprove = () => {
    if (!id) return
    const amount = approvedAmount ? Number(approvedAmount) : claim.claimAmount
    approveClaim(id, amount)
    setActionMode(null)
  }

  const handleReject = () => {
    if (!id || !rejectReason.trim()) return
    rejectClaim(id, rejectReason.trim())
    setActionMode(null)
  }

  const handleCompletePayment = () => {
    if (!id) return
    updateClaimStatus(id, 'PAID', '付款完成')
  }

  const showDecisionDoc = claim.currentStatus === 'APPROVED' ||
    claim.currentStatus === 'PAYING' ||
    claim.currentStatus === 'PAID'

  return (
    <div className="min-h-screen bg-surface-50">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="mb-4 flex items-center gap-1.5 text-sm text-navy-300 hover:text-navy-600 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          返回
        </button>

        <div className="mb-6 flex items-center gap-4 animate-fadeIn">
          <h1 className="text-2xl font-serif font-semibold text-navy-600">审批处理</h1>
          <span className="text-sm text-navy-300">案件 {claim.id}</span>
          <StatusBadge status={claim.currentStatus} />
        </div>

        <div className="flex gap-6">
          <div className="w-[55%] space-y-5">
            <div className="card animate-fadeIn">
              <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                案件摘要
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <Shield className="h-4 w-4 text-navy-400 shrink-0" />
                  <span className="text-navy-300">险种</span>
                  <span className="font-medium text-navy-600">{insuranceName}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <User className="h-4 w-4 text-navy-400 shrink-0" />
                  <span className="text-navy-300">申请人</span>
                  <span className="font-medium text-navy-600">{applicant?.name ?? '-'}</span>
                </div>
                <div className="flex items-start gap-2 text-sm">
                  <AlertCircle className="h-4 w-4 text-navy-400 shrink-0 mt-0.5" />
                  <span className="text-navy-300 shrink-0">事故描述</span>
                  <span className="text-navy-600">{claim.accidentDescription}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Calendar className="h-4 w-4 text-navy-400 shrink-0" />
                  <span className="text-navy-300">事故时间</span>
                  <span className="text-navy-600">{formatDate(claim.accidentTime)}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <MapPin className="h-4 w-4 text-navy-400 shrink-0" />
                  <span className="text-navy-300">事故地点</span>
                  <span className="text-navy-600">{claim.accidentLocation}</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Banknote className="h-4 w-4 text-navy-400 shrink-0" />
                  <span className="text-navy-300">索赔金额</span>
                  <span className="font-semibold text-amber-600">{formatCurrency(claim.claimAmount)}</span>
                </div>
              </div>
            </div>

            <div className="card animate-fadeIn">
              <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                证明材料
              </h3>
              <div className="mb-4 flex items-center gap-4 text-xs">
                <span className="badge bg-navy-50 text-navy-500">共 {docStats.total} 份</span>
                <span className="badge bg-jade-50 text-jade-600">已通过 {docStats.passed} 份</span>
                <span className="badge bg-coral-50 text-coral-500">缺失 {docStats.missing} 份</span>
              </div>
              {claim.documents.length === 0 ? (
                <div className="text-center py-8 text-navy-300 text-sm">暂无上传材料</div>
              ) : (
                <div className="space-y-2">
                  {claim.documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center gap-3 rounded-lg border border-surface-100 px-4 py-3"
                    >
                      <FileText className="h-4 w-4 text-navy-400 shrink-0" />
                      <span className="text-sm text-navy-600 flex-1 truncate">{doc.fileName}</span>
                      <span className="text-xs text-navy-300">{getDocumentCategoryLabel(doc.category)}</span>
                      {doc.isMissing ? (
                        <XCircle className="h-4 w-4 text-coral-500 shrink-0" />
                      ) : (
                        <CheckCircle2 className="h-4 w-4 text-jade-500 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {claim.surveys.length > 0 && (
              <div className="card animate-fadeIn">
                <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                  查勘结果
                </h3>
                <div className="space-y-4">
                  {claim.surveys.map((survey) => (
                    <div
                      key={survey.id}
                      className="rounded-lg border border-surface-100 p-4 space-y-2"
                    >
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-navy-400 shrink-0" />
                        <span className="text-navy-300">查勘时间</span>
                        <span className="text-navy-600">{formatDate(survey.surveyTime)}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-navy-400 shrink-0" />
                        <span className="text-navy-300">查勘地点</span>
                        <span className="text-navy-600">{survey.surveyLocation}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <User className="h-4 w-4 text-navy-400 shrink-0" />
                        <span className="text-navy-300">查勘员</span>
                        <span className="text-navy-600">{survey.surveyor}</span>
                      </div>
                      {survey.result && (
                        <div className="flex items-start gap-2 text-sm">
                          <FileText className="h-4 w-4 text-navy-400 shrink-0 mt-0.5" />
                          <span className="text-navy-300 shrink-0">查勘结果</span>
                          <span className="text-navy-600">{survey.result}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="w-[45%] space-y-5">
            <div className="card animate-fadeIn">
              <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                审批操作
              </h3>

              {claim.currentStatus === 'APPROVING' && !actionMode && (
                <div className="space-y-3">
                  <button
                    onClick={() => {
                      setActionMode('approve')
                      setApprovedAmount(String(claim.claimAmount))
                    }}
                    className="btn-success w-full py-3 text-base flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 className="h-5 w-5" />
                    审批通过
                  </button>
                  <button
                    onClick={() => {
                      setActionMode('reject')
                      setRejectReason('')
                    }}
                    className="btn-danger w-full py-3 text-base flex items-center justify-center gap-2"
                  >
                    <XCircle className="h-5 w-5" />
                    拒赔
                  </button>
                </div>
              )}

              {claim.currentStatus === 'APPROVING' && actionMode === 'approve' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-sm text-navy-300 mb-1.5">核定金额（元）</label>
                    <input
                      type="number"
                      value={approvedAmount}
                      onChange={(e) => setApprovedAmount(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleApprove} className="btn-success flex-1">
                      确认通过
                    </button>
                    <button
                      onClick={() => setActionMode(null)}
                      className="btn-secondary flex-1"
                    >
                      取消
                    </button>
                  </div>
                </div>
              )}

              {claim.currentStatus === 'APPROVING' && actionMode === 'reject' && (
                <div className="space-y-4 animate-fadeIn">
                  <div>
                    <label className="block text-sm text-navy-300 mb-1.5">拒赔原因</label>
                    <textarea
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                      rows={4}
                      className="input-field resize-none"
                      placeholder="请输入拒赔原因..."
                    />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={handleReject} className="btn-danger flex-1">
                      确认拒赔
                    </button>
                    <button
                      onClick={() => setActionMode(null)}
                      className="btn-secondary flex-1"
                    >
                      取消
                    </button>
                  </div>
                </div>
              )}

              {claim.currentStatus === 'APPROVED' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="rounded-lg bg-jade-50 p-4 text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-jade-500" />
                    <p className="text-lg font-bold text-jade-600">
                      {formatCurrency(claim.approvedAmount ?? 0)}
                    </p>
                    <p className="text-xs text-jade-500 mt-1">核定金额</p>
                  </div>
                  {claim.decisionDocUrl && (
                    <div className="flex items-center gap-2 text-sm">
                      <FileText className="h-4 w-4 text-navy-400" />
                      <a
                        href={claim.decisionDocUrl}
                        className="text-navy-500 hover:text-navy-700 underline"
                      >
                        查看决定书
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-700">
                    <Clock className="h-4 w-4 shrink-0" />
                    等待申请人确认银行账号
                  </div>
                </div>
              )}

              {claim.currentStatus === 'PAYING' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="rounded-lg bg-teal-50 p-4 text-center">
                    <Banknote className="mx-auto mb-2 h-8 w-8 text-teal-500" />
                    <p className="text-lg font-bold text-teal-600">
                      {formatCurrency(claim.approvedAmount ?? 0)}
                    </p>
                    <p className="text-xs text-teal-500 mt-1">赔付金额</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Banknote className="h-4 w-4 text-navy-400" />
                      <span className="text-navy-300">收款账号</span>
                      <span className="font-mono text-navy-600">{claim.bankAccount ?? '-'}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-700">
                    <div className="animate-pulse-soft">
                      <Clock className="h-4 w-4 shrink-0" />
                    </div>
                    付款处理中...
                  </div>
                  <button
                    onClick={handleCompletePayment}
                    className="btn-success w-full flex items-center justify-center gap-2"
                  >
                    <CheckCheck className="h-4 w-4" />
                    完成付款
                  </button>
                </div>
              )}

              {claim.currentStatus === 'PAID' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="rounded-lg bg-green-50 p-4 text-center">
                    <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-green-500" />
                    <p className="text-lg font-bold text-green-600">
                      {formatCurrency(claim.approvedAmount ?? 0)}
                    </p>
                    <p className="text-xs text-green-500 mt-1">已赔付金额</p>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <Banknote className="h-4 w-4 text-navy-400" />
                      <span className="text-navy-300">收款账号</span>
                      <span className="font-mono text-navy-600">{claim.bankAccount ?? '-'}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-navy-400" />
                      <span className="text-navy-300">完成时间</span>
                      <span className="text-navy-600">{formatDate(claim.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    <CheckCheck className="h-4 w-4 shrink-0" />
                    付款已完成
                  </div>
                </div>
              )}

              {claim.currentStatus === 'REJECTED' && (
                <div className="space-y-4 animate-fadeIn">
                  <div className="rounded-lg bg-coral-50 p-4 text-center">
                    <XCircle className="mx-auto mb-2 h-8 w-8 text-coral-500" />
                    <p className="text-sm font-semibold text-coral-600">已拒赔</p>
                  </div>
                  {claim.rejectReason && (
                    <div className="text-sm">
                      <span className="text-navy-300">拒赔原因：</span>
                      <span className="text-navy-600">{claim.rejectReason}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {showDecisionDoc && (
              <div className="card animate-fadeIn">
                <h3 className="text-base font-serif font-semibold text-navy-600 mb-4">
                  理赔决定书
                </h3>
                <div className="rounded-lg border-2 border-surface-200 bg-white p-8 relative">
                  <div className="text-center mb-6">
                    <h4 className="text-xl font-serif font-bold text-navy-600">
                      理赔决定书
                    </h4>
                    <div className="mt-2 h-0.5 w-24 mx-auto bg-navy-600" />
                  </div>
                  <div className="space-y-3 text-sm text-navy-600">
                    <div className="flex">
                      <span className="w-20 text-navy-300">案件编号</span>
                      <span className="font-mono">{claim.id}</span>
                    </div>
                    <div className="flex">
                      <span className="w-20 text-navy-300">申请人</span>
                      <span>{applicant?.name ?? '-'}</span>
                    </div>
                    <div className="flex">
                      <span className="w-20 text-navy-300">险种</span>
                      <span>{insuranceName}</span>
                    </div>
                    <div className="flex">
                      <span className="w-20 text-navy-300">核定金额</span>
                      <span className="font-semibold text-jade-600">
                        {formatCurrency(claim.approvedAmount ?? 0)}
                      </span>
                    </div>
                    <div className="flex">
                      <span className="w-20 text-navy-300">日期</span>
                      <span>{formatDate(claim.updatedAt)}</span>
                    </div>
                  </div>
                  <div className="mt-8 flex justify-end">
                    <div className="text-center">
                      <div className="w-20 h-20 rounded-full border-4 border-coral-300 text-coral-400 flex items-center justify-center text-xs font-bold leading-tight opacity-60">
                        理赔<br />专用章
                      </div>
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => window.print()}
                  className="btn-secondary w-full mt-4 flex items-center justify-center gap-2"
                >
                  <Printer className="h-4 w-4" />
                  打印决定书
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
