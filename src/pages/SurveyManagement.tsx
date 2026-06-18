import { useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useInsuranceStore } from '@/store'
import type { Survey } from '@/types'
import { formatDate } from '@/utils/helpers'
import StatusBadge from '@/components/StatusBadge'
import {
  Plus,
  Clock,
  MapPin,
  User,
  Camera,
  ChevronDown,
  ChevronUp,
  X,
  ClipboardEdit,
  Truck,
  FileCheck,
} from 'lucide-react'

export default function SurveyManagement() {
  const { claims, surveys, insuranceTypes, createSurvey, updateSurveyResult, updateClaimStatus } =
    useInsuranceStore()
  const [searchParams] = useSearchParams()
  const claimIdParam = searchParams.get('claimId')

  const [showNewModal, setShowNewModal] = useState(false)
  const [showResultModal, setShowResultModal] = useState(false)
  const [activeSurvey, setActiveSurvey] = useState<Survey | null>(null)
  const [expandedSurveyIds, setExpandedSurveyIds] = useState<Set<string>>(new Set())

  const [formClaimId, setFormClaimId] = useState(claimIdParam ?? '')
  const [formSurveyTime, setFormSurveyTime] = useState('')
  const [formLocation, setFormLocation] = useState('')
  const [formSurveyor, setFormSurveyor] = useState('')

  const [resultText, setResultText] = useState('')
  const [resultPhotos, setResultPhotos] = useState<string[]>([])
  const [photoInput, setPhotoInput] = useState('')

  const getInsuranceName = (id: string) =>
    insuranceTypes.find((it) => it.id === id)?.name ?? '-'

  const pendingClaims = useMemo(
    () =>
      claims.filter(
        (c) => c.currentStatus === 'SURVEYING' || c.currentStatus === 'INVESTIGATING'
      ),
    [claims]
  )

  const investigatingClaims = useMemo(
    () => claims.filter((c) => c.currentStatus === 'INVESTIGATING'),
    [claims]
  )

  const toggleExpand = (id: string) => {
    setExpandedSurveyIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const openNewModal = () => {
    setFormClaimId(claimIdParam ?? '')
    setFormSurveyTime('')
    setFormLocation('')
    setFormSurveyor('')
    setShowNewModal(true)
  }

  const submitNewSurvey = () => {
    if (!formClaimId || !formSurveyTime || !formLocation || !formSurveyor) return
    createSurvey({
      claimId: formClaimId,
      surveyTime: new Date(formSurveyTime).toISOString(),
      surveyLocation: formLocation,
      surveyor: formSurveyor,
      result: '',
      photos: [],
    })
    setShowNewModal(false)
  }

  const openResultModal = (survey: Survey) => {
    setActiveSurvey(survey)
    setResultText(survey.result ?? '')
    setResultPhotos(survey.photos ?? [])
    setPhotoInput('')
    setShowResultModal(true)
  }

  const addPhoto = () => {
    if (!photoInput.trim()) return
    setResultPhotos((prev) => [...prev, photoInput.trim()])
    setPhotoInput('')
  }

  const removePhoto = (idx: number) => {
    setResultPhotos((prev) => prev.filter((_, i) => i !== idx))
  }

  const submitResult = () => {
    if (!activeSurvey || !resultText.trim()) return
    updateSurveyResult(activeSurvey.id, resultText.trim(), resultPhotos)
    const claim = claims.find((c) => c.id === activeSurvey.claimId)
    if (claim && claim.currentStatus === 'SURVEYING') {
      updateClaimStatus(activeSurvey.claimId, 'APPROVING', '查勘完成，提交审批')
    }
    setShowResultModal(false)
    setActiveSurvey(null)
  }

  return (
    <div className="mx-auto max-w-5xl p-6 animate-fadeIn">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">查勘管理</h1>
        <button
          onClick={openNewModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600"
        >
          <Plus className="h-4 w-4" />
          新建查勘
        </button>
      </div>

      <section className="mb-8">
        <h2 className="mb-4 text-lg font-semibold text-gray-800">待查勘案件</h2>
        {pendingClaims.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16">
            <ClipboardEdit className="mb-3 h-10 w-10 text-gray-300" />
            <p className="text-sm text-gray-400">暂无待查勘案件</p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {pendingClaims.map((claim, i) => (
              <div
                key={claim.id}
                className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"
                style={{
                  animation: 'fadeSlideUp 0.4s ease-out both',
                  animationDelay: `${i * 60}ms`,
                }}
              >
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-sm font-semibold text-gray-800">
                    案件 {claim.id}
                  </span>
                  <StatusBadge status={claim.currentStatus} />
                </div>
                <div className="mb-3 space-y-1.5 text-sm text-gray-600">
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400">险种:</span>
                    {getInsuranceName(claim.insuranceTypeId)}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                    <span className="truncate">{claim.accidentLocation}</span>
                  </div>
                </div>

                {claim.currentStatus === 'SURVEYING' && claim.surveys.length > 0 && (
                  <div className="mb-3 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
                    <div className="flex items-center gap-1.5 font-medium">
                      <Clock className="h-3.5 w-3.5" />
                      查勘时间: {formatDate(claim.surveys[claim.surveys.length - 1].surveyTime)}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      查勘员: {claim.surveys[claim.surveys.length - 1].surveyor}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5" />
                      {claim.surveys[claim.surveys.length - 1].surveyLocation}
                    </div>
                  </div>
                )}

                <div className="border-t border-gray-100 pt-3">
                  {claim.currentStatus === 'SURVEYING' ? (
                    <button
                      onClick={() => {
                        const survey = claim.surveys.find((s) => !s.result)
                        if (survey) openResultModal(survey)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-amber-600"
                    >
                      <FileCheck className="h-3.5 w-3.5" />
                      录入结果
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setFormClaimId(claim.id)
                        setFormSurveyTime('')
                        setFormLocation(claim.accidentLocation)
                        setFormSurveyor('')
                        setShowNewModal(true)
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-600"
                    >
                      <Truck className="h-3.5 w-3.5" />
                      安排查勘
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-800">查勘记录</h2>
        {surveys.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-gray-300 py-16">
            <Camera className="mb-3 h-10 w-10 text-gray-300" />
            <p className="text-sm text-gray-400">暂无查勘记录</p>
          </div>
        ) : (
          <div className="space-y-3">
            {surveys.map((survey) => {
              const isExpanded = expandedSurveyIds.has(survey.id)
              return (
                <div
                  key={survey.id}
                  className="rounded-xl border border-gray-200 bg-white shadow-sm"
                >
                  <div
                    className="flex cursor-pointer items-center justify-between p-4"
                    onClick={() => toggleExpand(survey.id)}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <Clock className="h-4 w-4 text-amber-500" />
                        {formatDate(survey.surveyTime)}
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <MapPin className="h-4 w-4 text-blue-500" />
                        <span className="max-w-[200px] truncate">{survey.surveyLocation}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-sm text-gray-600">
                        <User className="h-4 w-4 text-green-500" />
                        {survey.surveyor}
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-500">
                        关联案件 {survey.claimId}
                      </span>
                      {survey.photos.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-xs text-blue-600">
                          <Camera className="h-3 w-3" />
                          {survey.photos.length}
                        </span>
                      )}
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-gray-400" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-gray-400" />
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="border-t border-gray-100 px-4 py-4">
                      {survey.result ? (
                        <div className="mb-3">
                          <span className="text-xs font-medium text-gray-500">查勘结果</span>
                          <p className="mt-1 text-sm text-gray-700">{survey.result}</p>
                        </div>
                      ) : (
                        <div className="mb-3">
                          <span className="text-xs font-medium text-gray-400 italic">
                            暂未录入结果
                          </span>
                          <button
                            onClick={() => openResultModal(survey)}
                            className="ml-3 inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1 text-xs font-medium text-white hover:bg-amber-600"
                          >
                            <FileCheck className="h-3 w-3" />
                            录入
                          </button>
                        </div>
                      )}

                      {survey.photos.length > 0 && (
                        <div>
                          <span className="text-xs font-medium text-gray-500">查勘照片</span>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {survey.photos.map((photo, idx) => (
                              <div
                                key={idx}
                                className="flex h-16 w-16 items-center justify-center rounded-lg bg-gray-100 text-xs text-gray-500"
                              >
                                <Camera className="h-5 w-5" />
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </section>

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">新建查勘</h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">关联案件</label>
                <select
                  value={formClaimId}
                  onChange={(e) => setFormClaimId(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                >
                  <option value="">请选择案件</option>
                  {investigatingClaims.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} - {getInsuranceName(c.insuranceTypeId)} - {c.accidentLocation}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">查勘时间</label>
                <input
                  type="datetime-local"
                  value={formSurveyTime}
                  onChange={(e) => setFormSurveyTime(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">查勘地点</label>
                <input
                  type="text"
                  value={formLocation}
                  onChange={(e) => setFormLocation(e.target.value)}
                  placeholder="请输入查勘地点"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">查勘员姓名</label>
                <input
                  type="text"
                  value={formSurveyor}
                  onChange={(e) => setFormSurveyor(e.target.value)}
                  placeholder="请输入查勘员姓名"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowNewModal(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={submitNewSurvey}
                disabled={!formClaimId || !formSurveyTime || !formLocation || !formSurveyor}
                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                确认安排
              </button>
            </div>
          </div>
        </div>
      )}

      {showResultModal && activeSurvey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">录入查勘结果</h3>
              <button
                onClick={() => setShowResultModal(false)}
                className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mb-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">
              <div className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-amber-500" />
                {formatDate(activeSurvey.surveyTime)}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-blue-500" />
                {activeSurvey.surveyLocation}
              </div>
              <div className="mt-1 flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-green-500" />
                {activeSurvey.surveyor}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">查勘结果</label>
                <textarea
                  value={resultText}
                  onChange={(e) => setResultText(e.target.value)}
                  rows={4}
                  placeholder="请描述查勘结果..."
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-gray-700">查勘照片</label>
                <div className="flex items-end gap-2">
                  <input
                    type="text"
                    value={photoInput}
                    onChange={(e) => setPhotoInput(e.target.value)}
                    placeholder="输入照片URL"
                    className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') addPhoto()
                    }}
                  />
                  <button
                    type="button"
                    onClick={addPhoto}
                    disabled={!photoInput.trim()}
                    className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    添加
                  </button>
                </div>
                {resultPhotos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {resultPhotos.map((photo, idx) => (
                      <div
                        key={idx}
                        className="group relative flex h-14 w-14 items-center justify-center rounded-lg bg-gray-100"
                      >
                        <Camera className="h-5 w-5 text-gray-400" />
                        <button
                          type="button"
                          onClick={() => removePhoto(idx)}
                          className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white opacity-0 group-hover:opacity-100"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3">
              <button
                onClick={() => setShowResultModal(false)}
                className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
              >
                取消
              </button>
              <button
                onClick={submitResult}
                disabled={!resultText.trim()}
                className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-medium text-white hover:bg-amber-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                提交结果
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
