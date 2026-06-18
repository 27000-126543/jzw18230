import { useState, useRef, ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useInsuranceStore } from '@/store'
import { DOCUMENT_CATEGORY_LABELS } from '@/types'
import type { DocumentCategory, Document } from '@/types'
import { Check, Upload, X, FileText, Image, File, Trash2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface DocItem {
  category: DocumentCategory
  file: File
  fileUrl: string
  fileName: string
  fileType: string
}

const STEPS = ['事故信息', '证明材料', '确认提交']

const ACCEPTED_FILE_TYPES = 'image/*,.pdf,.doc,.docx,.xls,.xlsx'

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
  })
}

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) return Image
  if (type.includes('pdf')) return FileText
  return File
}

export default function NewClaim() {
  const navigate = useNavigate()
  const { insuranceTypes, currentUser, createClaim } = useInsuranceStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState(0)
  const [insuranceTypeId, setInsuranceTypeId] = useState('')
  const [accidentDescription, setAccidentDescription] = useState('')
  const [accidentTime, setAccidentTime] = useState('')
  const [accidentLocation, setAccidentLocation] = useState('')
  const [claimAmount, setClaimAmount] = useState('')
  const [documents, setDocuments] = useState<DocItem[]>([])
  const [docCategory, setDocCategory] = useState<DocumentCategory>('ACCIDENT_PHOTO')
  const [uploading, setUploading] = useState(false)
  const [dragOver, setDragOver] = useState(false)

  const canNext = () => {
    if (step === 0) {
      return insuranceTypeId && accidentDescription && accidentTime && accidentLocation && claimAmount
    }
    return true
  }

  const handleFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploading(true)
    try {
      const newDocs: DocItem[] = []
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const base64 = await fileToBase64(file)
        newDocs.push({
          category: docCategory,
          file,
          fileUrl: base64,
          fileName: file.name,
          fileType: file.type,
        })
      }
      setDocuments((prev) => [...prev, ...newDocs])
    } finally {
      setUploading(false)
    }
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFileSelect(e.target.files)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    handleFileSelect(e.dataTransfer.files)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const removeDocument = (index: number) => {
    setDocuments((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = async () => {
    if (!currentUser) return
    const docData: Omit<Document, 'id' | 'uploadedAt'>[] = documents.map((d) => ({
      claimId: '',
      fileName: d.fileName,
      fileUrl: d.fileUrl,
      fileType: d.fileType,
      category: d.category,
      isMissing: false,
    }))
    createClaim({
      userId: currentUser.id,
      insuranceTypeId,
      accidentDescription,
      accidentTime: new Date(accidentTime).toISOString(),
      accidentLocation,
      claimAmount: Number(claimAmount),
      documents: docData,
    })
    navigate('/claims')
  }

  const selectedInsurance = insuranceTypes.find((it) => it.id === insuranceTypeId)

  return (
    <div className="mx-auto max-w-4xl p-6 animate-fadeIn">
      <h1 className="mb-8 text-2xl font-serif font-bold text-navy-600">新建理赔申请</h1>

      <div className="flex gap-8">
        <div className="flex flex-col items-center py-4">
          {STEPS.map((label, i) => (
            <div key={label} className="flex flex-col items-center">
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition-colors',
                  i < step && 'bg-amber-500 text-white',
                  i === step && 'bg-amber-500 text-white ring-4 ring-amber-100',
                  i > step && 'bg-surface-200 text-navy-300'
                )}
              >
                {i < step ? <Check className="h-4 w-4" /> : i + 1}
              </div>
              <span
                className={cn(
                  'mt-1.5 text-xs font-medium whitespace-nowrap',
                  i <= step ? 'text-amber-600' : 'text-navy-300'
                )}
              >
                {label}
              </span>
              {i < STEPS.length - 1 && (
                <div
                  className={cn(
                    'my-1.5 h-12 w-0.5',
                    i < step ? 'bg-amber-500' : 'bg-surface-200'
                  )}
                />
              )}
            </div>
          ))}
        </div>

        <div className="flex-1">
          <div className="card">
            {step === 0 && (
              <div className="space-y-5">
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-navy-600">险种类型</label>
                  <select
                    value={insuranceTypeId}
                    onChange={(e) => setInsuranceTypeId(e.target.value)}
                    className="select-field"
                  >
                    <option value="">请选择险种</option>
                    {insuranceTypes.map((it) => (
                      <option key={it.id} value={it.id}>
                        {it.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-navy-600">事故描述</label>
                  <textarea
                    value={accidentDescription}
                    onChange={(e) => setAccidentDescription(e.target.value)}
                    rows={4}
                    className="input-field resize-none"
                    placeholder="请详细描述事故经过..."
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-navy-600">事故时间</label>
                    <input
                      type="datetime-local"
                      value={accidentTime}
                      onChange={(e) => setAccidentTime(e.target.value)}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium text-navy-600">理赔金额 (元)</label>
                    <input
                      type="number"
                      value={claimAmount}
                      onChange={(e) => setClaimAmount(e.target.value)}
                      min="0"
                      className="input-field"
                      placeholder="0.00"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1.5 block text-sm font-medium text-navy-600">事故地点</label>
                  <input
                    type="text"
                    value={accidentLocation}
                    onChange={(e) => setAccidentLocation(e.target.value)}
                    className="input-field"
                    placeholder="请输入事故发生地点"
                  />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-5">
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={cn(
                    'rounded-lg border-2 border-dashed p-6 text-center transition-colors',
                    dragOver
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-surface-200 bg-surface-50 hover:border-navy-300'
                  )}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_FILE_TYPES}
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <Upload className="mx-auto h-10 w-10 text-navy-300 mb-2" />
                  <p className="text-sm font-medium text-navy-500 mb-1">
                    拖拽文件到此处，或
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-amber-600 hover:text-amber-700 ml-1"
                    >
                      点击选择
                    </button>
                  </p>
                  <p className="text-xs text-navy-300">支持 JPG、PNG、PDF、Word、Excel 等格式</p>
                </div>

                <div className="flex gap-3">
                  <div className="flex-1">
                    <label className="mb-1.5 block text-sm font-medium text-navy-600">材料类别</label>
                    <select
                      value={docCategory}
                      onChange={(e) => setDocCategory(e.target.value as DocumentCategory)}
                      className="select-field"
                    >
                      {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([key, label]) => (
                        <option key={key} value={key}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploading}
                      className="btn-amber flex items-center gap-2"
                    >
                      <Upload className="h-4 w-4" />
                      {uploading ? '上传中...' : '选择文件'}
                    </button>
                  </div>
                </div>

                {documents.length > 0 && (
                  <div className="space-y-2">
                    {documents.map((doc, i) => {
                      const FileIcon = getFileIcon(doc.fileType)
                      return (
                        <div
                          key={i}
                          className="flex items-center justify-between rounded-lg border border-surface-100 bg-surface-50 px-4 py-3"
                        >
                          <div className="flex items-center gap-3 min-w-0 flex-1">
                            {doc.fileType.startsWith('image/') ? (
                              <img
                                src={doc.fileUrl}
                                alt={doc.fileName}
                                className="h-12 w-12 rounded-md object-cover shrink-0"
                              />
                            ) : (
                              <div className="h-12 w-12 rounded-md bg-navy-50 flex items-center justify-center shrink-0">
                                <FileIcon className="h-6 w-6 text-navy-400" />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <span className="badge bg-navy-50 text-navy-500">
                                  {DOCUMENT_CATEGORY_LABELS[doc.category]}
                                </span>
                              </div>
                              <p className="text-sm font-medium text-navy-600 truncate">
                                {doc.fileName}
                              </p>
                              <p className="text-xs text-navy-300">
                                {(doc.file.size / 1024).toFixed(1)} KB
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeDocument(i)}
                            className="p-2 text-navy-300 hover:text-coral-500 hover:bg-coral-50 rounded-lg transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}

                {documents.length === 0 && (
                  <p className="text-center text-sm text-navy-300 py-8">暂未添加证明材料</p>
                )}
              </div>
            )}

            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-navy-400 uppercase tracking-wide">
                    事故信息
                  </h3>
                  <div className="space-y-3 rounded-lg bg-surface-50 p-4">
                    <div className="flex justify-between">
                      <span className="text-sm text-navy-400">险种类型</span>
                      <span className="text-sm font-medium text-navy-600">
                        {selectedInsurance?.name ?? '-'}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-navy-400">事故时间</span>
                      <span className="text-sm font-medium text-navy-600">
                        {accidentTime.replace('T', ' ')}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-navy-400">事故地点</span>
                      <span className="text-sm font-medium text-navy-600">
                        {accidentLocation}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-navy-400">理赔金额</span>
                      <span className="text-sm font-semibold text-amber-600">
                        ¥{Number(claimAmount).toLocaleString('zh-CN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm text-navy-400">事故描述</span>
                      <p className="mt-1 text-sm text-navy-600">{accidentDescription}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="mb-3 text-sm font-semibold text-navy-400 uppercase tracking-wide">
                    证明材料
                  </h3>
                  <div className="rounded-lg bg-surface-50 p-4">
                    {documents.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3">
                        {documents.map((doc, i) => {
                          const FileIcon = getFileIcon(doc.fileType)
                          return (
                            <div
                              key={i}
                              className="flex items-center gap-2 rounded-lg bg-white p-2 border border-surface-100"
                            >
                              {doc.fileType.startsWith('image/') ? (
                                <img
                                  src={doc.fileUrl}
                                  alt={doc.fileName}
                                  className="h-10 w-10 rounded-md object-cover shrink-0"
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-md bg-navy-50 flex items-center justify-center shrink-0">
                                  <FileIcon className="h-5 w-5 text-navy-400" />
                                </div>
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="text-xs text-navy-400">
                                  {DOCUMENT_CATEGORY_LABELS[doc.category]}
                                </p>
                                <p className="text-sm font-medium text-navy-600 truncate">
                                  {doc.fileName}
                                </p>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-navy-300">未添加证明材料</p>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-surface-100 pt-4">
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className={cn(
                  'btn-secondary',
                  step === 0 && 'invisible'
                )}
              >
                上一步
              </button>
              {step < 2 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => s + 1)}
                  disabled={!canNext()}
                  className="btn-amber disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  下一步
                </button>
              ) : (
                <button type="button" onClick={handleSubmit} className="btn-amber">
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
