import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInsuranceStore } from '@/store'
import { DOCUMENT_CATEGORY_LABELS } from '@/types'
import type { DocumentCategory } from '@/types'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DocItem {
  id: string
  category: DocumentCategory
  fileName: string
}

const STEPS = ['事故信息', '证明材料', '确认提交']

export default function NewClaim() {
  const navigate = useNavigate()
  const { insuranceTypes, currentUser, createClaim } = useInsuranceStore()

  const [step, setStep] = useState(0)
  const [insuranceTypeId, setInsuranceTypeId] = useState('')
  const [accidentDescription, setAccidentDescription] = useState('')
  const [accidentTime, setAccidentTime] = useState('')
  const [accidentLocation, setAccidentLocation] = useState('')
  const [claimAmount, setClaimAmount] = useState('')
  const [documents, setDocuments] = useState<DocItem[]>([])
  const [docCategory, setDocCategory] = useState<DocumentCategory>('ACCIDENT_PHOTO')
  const [docFileName, setDocFileName] = useState('')

  const canNext = () => {
    if (step === 0) {
      return insuranceTypeId && accidentDescription && accidentTime && accidentLocation && claimAmount
    }
    return true
  }

  const addDocument = () => {
    if (!docFileName.trim()) return
    setDocuments(prev => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, category: docCategory, fileName: docFileName.trim() },
    ])
    setDocFileName('')
  }

  const removeDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id))
  }

  const handleSubmit = () => {
    if (!currentUser) return
    createClaim({
      userId: currentUser.id,
      insuranceTypeId,
      accidentDescription,
      accidentTime,
      accidentLocation,
      claimAmount: Number(claimAmount),
    })
    navigate('/claims')
  }

  const selectedInsurance = insuranceTypes.find(it => it.id === insuranceTypeId)

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="mb-8 text-2xl font-bold text-gray-900">新建理赔申请</h1>

      <div className="flex gap-8">
        <div className="flex flex-col items-center py-4">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors',
                  i < step && 'bg-amber-500 text-white',
                  i === step && 'bg-amber-500 text-white ring-4 ring-amber-100',
                  i > step && 'bg-gray-200 text-gray-500'
                )}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  'mt-1.5 text-xs font-medium whitespace-nowrap',
                  i <= step ? 'text-amber-600' : 'text-gray-400'
                )}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    'my-1.5 h-12 w-0.5',
                    i < step ? 'bg-amber-500' : 'bg-gray-200'
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex-1">
          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">险种类型</label>
                  <select
                    value={insuranceTypeId}
                    onChange={e => setInsuranceTypeId(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="">请选择险种</option>
                    {insuranceTypes.map(it => (
                      <option key={it.id} value={it.id}>{it.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">事故描述</label>
                  <textarea
                    value={accidentDescription}
                    onChange={e => setAccidentDescription(e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    placeholder="请详细描述事故经过..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">事故时间</label>
                    <input
                      type="datetime-local"
                      value={accidentTime}
                      onChange={e => setAccidentTime(e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-gray-700">理赔金额 (元)</label>
                    <input
                      type="number"
                      value={claimAmount}
                      onChange={e => setClaimAmount(e.target.value)}
                      min="0"
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-gray-700">事故地点</label>
                  <input
                    type="text"
                    value={accidentLocation}
                    onChange={e => setAccidentLocation(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    placeholder="请输入事故发生地点"
                  />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div className="rounded-lg border-2 border-dashed border-gray-300 p-6">
                  <div className="flex items-end gap-3">
                    <div className="flex-1">
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">材料类别</label>
                      <select
                        value={docCategory}
                        onChange={e => setDocCategory(e.target.value as DocumentCategory)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                      >
                        {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([key, label]) => (
                          <option key={key} value={key}>{label}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex-1">
                      <label className="mb-1.5 block text-sm font-medium text-gray-700">文件名称</label>
                      <input
                        type="text"
                        value={docFileName}
                        onChange={e => setDocFileName(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                        placeholder="输入文件名称"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={addDocument}
                      disabled={!docFileName.trim()}
                      className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      添加
                    </button>
                  </div>
                </div>

                {documents.length > 0 && (
                  <div className="space-y-2">
                    {documents.map((doc, i) => (
                      <div
                        key={doc.id}
                        className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 px-4 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-100 text-xs font-medium text-amber-700">
                            {i + 1}
                          </span>
                          <span className="text-sm text-gray-600">{DOCUMENT_CATEGORY_LABELS[doc.category]}</span>
                          <span className="text-sm font-medium text-gray-800">{doc.fileName}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeDocument(doc.id)}
                          className="text-sm text-red-500 hover:text-red-700"
                        >
                          移除
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {documents.length === 0 && (
                  <p className="text-center text-sm text-gray-400">暂未添加证明材料</p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wide">事故信息</h3>
                  <div className="space-y-3 rounded-lg bg-gray-50 p-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">险种类型</span>
                      <span className="text-sm font-medium text-gray-800">{selectedInsurance?.name ?? '-'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">事故时间</span>
                      <span className="text-sm font-medium text-gray-800">{accidentTime.replace('T', ' ')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">事故地点</span>
                      <span className="text-sm font-medium text-gray-800">{accidentLocation}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-500">理赔金额</span>
                      <span className="text-sm font-semibold text-amber-600">¥{Number(claimAmount).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                    </div>
                    <div>
                      <span className="text-sm text-gray-500">事故描述</span>
                      <p className="mt-1 text-sm text-gray-800">{accidentDescription}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-gray-500 uppercase tracking-wide">证明材料</h3>
                  <div className="rounded-lg bg-gray-50 p-4">
                    {documents.length > 0 ? (
                      <div className="space-y-2">
                        {documents.map((doc, i) => (
                          <div key={doc.id} className="flex items-center gap-2 text-sm">
                            <span className="text-gray-400">{i + 1}.</span>
                            <span className="text-gray-600">{DOCUMENT_CATEGORY_LABELS[doc.category]}</span>
                            <span className="font-medium text-gray-800">{doc.fileName}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-400">未添加证明材料</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-gray-100 pt-4">
              <button
                type="button"
                onClick={() => setStep(s => s - 1)}
                className={cn(
                  'rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50',
                  step === 0 && 'invisible'
                )}
              >
                上一步
              </button>
              {step < 2 ? (
                <button
                  type="button"
                  onClick={() => setStep(s => s + 1)}
                  disabled={!canNext()}
                  className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一步
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="rounded-lg bg-amber-500 px-5 py-2 text-sm font-medium text-white hover:bg-amber-600"
                >
                  提交申请
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
