import { create } from 'zustand'
import type {
  User,
  InsuranceType,
  Claim,
  ClaimStatusType,
  ClaimStatusRecord,
  Document,
  Notification,
  Survey,
} from '@/types'
import { CLAIM_STATUS_LABELS } from '@/types'
import { users as mockUsers, insuranceTypes as mockInsuranceTypes, claims as mockClaims, notifications as mockNotifications, surveys as mockSurveys } from '@/data/mockData'
import { generateId } from '@/utils/helpers'

interface InsuranceStore {
  currentUser: User | null
  users: User[]
  insuranceTypes: InsuranceType[]
  claims: Claim[]
  notifications: Notification[]
  surveys: Survey[]

  login: (userId: string) => void
  logout: () => void
  createClaim: (claim: Omit<Claim, 'id' | 'createdAt' | 'updatedAt' | 'statusHistory' | 'documents' | 'surveys' | 'currentStatus' | 'specialistId'> & { documents: Omit<Document, 'id' | 'uploadedAt'>[] }) => void
  updateClaimStatus: (claimId: string, newStatus: ClaimStatusType, remark: string) => void
  addDocument: (claimId: string, doc: Omit<Document, 'id' | 'uploadedAt'>) => void
  markDocumentMissing: (claimId: string, docId: string, note: string) => void
  markDocumentReceived: (claimId: string, docId: string) => void
  assignSpecialist: (claimId: string, specialistId: string) => void
  createSurvey: (survey: Omit<Survey, 'id' | 'createdAt'>) => void
  updateSurveyResult: (surveyId: string, result: string, photos: string[]) => void
  approveClaim: (claimId: string, approvedAmount: number) => void
  rejectClaim: (claimId: string, reason: string) => void
  confirmBankAccount: (claimId: string, bankAccount: string) => void
  markNotificationRead: (notificationId: string) => void
  getUnreadNotificationCount: (userId: string) => number
  getUserClaims: (userId: string) => Claim[]
  getSpecialistClaims: (specialistId: string) => Claim[]
  getClaimById: (claimId: string) => Claim | undefined
}

export const useInsuranceStore = create<InsuranceStore>((set, get) => ({
  currentUser: null,
  users: mockUsers,
  insuranceTypes: mockInsuranceTypes,
  claims: mockClaims,
  notifications: mockNotifications,
  surveys: mockSurveys,

  login: (userId) => {
    const user = get().users.find((u) => u.id === userId) ?? null
    set({ currentUser: user })
  },

  logout: () => {
    set({ currentUser: null })
  },

  createClaim: (claim) => {
    const now = new Date().toISOString()
    const claimId = generateId()
    const statusRecord: ClaimStatusRecord = {
      id: generateId(),
      claimId,
      status: 'SUBMITTED',
      operator: claim.userId,
      remark: '提交理赔申请',
      createdAt: now,
    }
    const assignedSpecialist = get().users.find(
      (u) => u.role === 'specialist' && u.insuranceTypeId === claim.insuranceTypeId
    )
    const documents: Document[] = claim.documents.map((doc) => ({
      ...doc,
      id: generateId(),
      uploadedAt: now,
    }))
    const newClaim: Claim = {
      ...claim,
      id: claimId,
      currentStatus: 'SUBMITTED',
      createdAt: now,
      updatedAt: now,
      statusHistory: [statusRecord],
      documents,
      surveys: [],
      specialistId: assignedSpecialist?.id,
    }
    const notifications: Notification[] = [
      {
        id: generateId(),
        claimId,
        userId: claim.userId,
        type: 'STATUS_CHANGE',
        title: '理赔申请已提交',
        content: `您的理赔案件(${claimId})已提交成功，已分配给${assignedSpecialist?.name ?? '待分配专员'}受理`,
        isRead: false,
        createdAt: now,
      },
    ]
    if (assignedSpecialist) {
      notifications.push({
        id: generateId(),
        claimId,
        userId: assignedSpecialist.id,
        type: 'STATUS_CHANGE',
        title: '新理赔案件待审核',
        content: `您有新的理赔案件(${claimId})待审核，请及时处理`,
        isRead: false,
        createdAt: now,
      })
    }
    set((state) => ({
      claims: [...state.claims, newClaim],
      notifications: [...state.notifications, ...notifications],
    }))
  },

  updateClaimStatus: (claimId, newStatus, remark) => {
    const now = new Date().toISOString()
    set((state) => {
      const claim = state.claims.find((c) => c.id === claimId)
      if (!claim) return state
      const statusRecord: ClaimStatusRecord = {
        id: generateId(),
        claimId,
        status: newStatus,
        operator: state.currentUser?.id ?? '',
        remark,
        createdAt: now,
      }
      return {
        claims: state.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                currentStatus: newStatus,
                updatedAt: now,
                statusHistory: [...c.statusHistory, statusRecord],
              }
            : c
        ),
        notifications: [
          ...state.notifications,
          {
            id: generateId(),
            claimId,
            userId: claim.userId,
            type: 'STATUS_CHANGE',
            title: '状态变更通知',
            content: `您的理赔案件(${claimId})状态已更新为：${CLAIM_STATUS_LABELS[newStatus]}`,
            isRead: false,
            createdAt: now,
          },
        ],
      }
    })
  },

  addDocument: (claimId, doc) => {
    const now = new Date().toISOString()
    const newDoc: Document = {
      ...doc,
      id: generateId(),
      uploadedAt: now,
    }
    set((state) => {
      const claim = state.claims.find((c) => c.id === claimId)
      if (!claim) return state
      const notifications = [...state.notifications]
      if (claim.specialistId) {
        notifications.push({
          id: generateId(),
          claimId,
          userId: claim.specialistId,
          type: 'SUPPLEMENT_REQUEST',
          title: '材料已补充',
          content: `理赔案件(${claimId})的申请人已补充材料，请及时审核`,
          isRead: false,
          createdAt: now,
        })
      }
      return {
        claims: state.claims.map((c) =>
          c.id === claimId
            ? { ...c, documents: [...c.documents, newDoc], updatedAt: now }
            : c
        ),
        notifications,
      }
    })
  },

  markDocumentMissing: (claimId, docId, note) => {
    const now = new Date().toISOString()
    set((state) => {
      const claim = state.claims.find((c) => c.id === claimId)
      if (!claim) return state
      return {
        claims: state.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                documents: c.documents.map((d) =>
                  d.id === docId ? { ...d, isMissing: true, missingNote: note } : d
                ),
                updatedAt: now,
              }
            : c
        ),
        notifications: [
          ...state.notifications,
          {
            id: generateId(),
            claimId,
            userId: claim.userId,
            type: 'SUPPLEMENT_REQUEST',
            title: '补件通知',
            content: `您的理赔案件(${claimId})有材料需要补充：${note}，请及时上传`,
            isRead: false,
            createdAt: now,
          },
        ],
      }
    })
  },

  markDocumentReceived: (claimId, docId) => {
    const now = new Date().toISOString()
    set((state) => {
      const claim = state.claims.find((c) => c.id === claimId)
      if (!claim) return state
      const updatedDocs = claim.documents.map((d) =>
        d.id === docId ? { ...d, isMissing: false, missingNote: undefined } : d
      )
      const remainingMissing = updatedDocs.filter((d) => d.isMissing).length
      const notifications = [...state.notifications]
      if (claim.specialistId) {
        notifications.push({
          id: generateId(),
          claimId,
          userId: claim.specialistId,
          type: 'SUPPLEMENT_REQUEST',
          title: remainingMissing === 0 ? '材料已齐全' : '材料已补充',
          content:
            remainingMissing === 0
              ? `理赔案件(${claimId})的所有材料已齐全，可继续审核`
              : `理赔案件(${claimId})的申请人已补充材料，还有 ${remainingMissing} 项待补`,
          isRead: false,
          createdAt: now,
        })
      }
      return {
        claims: state.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                documents: updatedDocs,
                updatedAt: now,
              }
            : c
        ),
        notifications,
      }
    })
  },

  assignSpecialist: (claimId, specialistId) => {
    const now = new Date().toISOString()
    set((state) => ({
      claims: state.claims.map((c) =>
        c.id === claimId
          ? { ...c, specialistId, updatedAt: now }
          : c
      ),
    }))
  },

  createSurvey: (survey) => {
    const now = new Date().toISOString()
    const surveyId = generateId()
    const newSurvey: Survey = {
      ...survey,
      id: surveyId,
      createdAt: now,
    }
    set((state) => {
      const claim = state.claims.find((c) => c.id === survey.claimId)
      if (!claim) return state
      const statusRecord: ClaimStatusRecord = {
        id: generateId(),
        claimId: survey.claimId,
        status: 'SURVEYING',
        operator: state.currentUser?.id ?? '',
        remark: '安排现场查勘',
        createdAt: now,
      }
      return {
        surveys: [...state.surveys, newSurvey],
        claims: state.claims.map((c) =>
          c.id === survey.claimId
            ? {
                ...c,
                currentStatus: 'SURVEYING',
                updatedAt: now,
                statusHistory: [...c.statusHistory, statusRecord],
                surveys: [...c.surveys, newSurvey],
              }
            : c
        ),
        notifications: [
          ...state.notifications,
          {
            id: generateId(),
            claimId: survey.claimId,
            userId: claim.userId,
            type: 'STATUS_CHANGE',
            title: '状态变更通知',
            content: `您的理赔案件(${survey.claimId})状态已更新为：现场查勘中`,
            isRead: false,
            createdAt: now,
          },
        ],
      }
    })
  },

  updateSurveyResult: (surveyId, result, photos) => {
    set((state) => ({
      surveys: state.surveys.map((s) =>
        s.id === surveyId ? { ...s, result, photos } : s
      ),
      claims: state.claims.map((c) => ({
        ...c,
        surveys: c.surveys.map((s) =>
          s.id === surveyId ? { ...s, result, photos } : s
        ),
      })),
    }))
  },

  approveClaim: (claimId, approvedAmount) => {
    const now = new Date().toISOString()
    set((state) => {
      const claim = state.claims.find((c) => c.id === claimId)
      if (!claim) return state
      const statusRecord: ClaimStatusRecord = {
        id: generateId(),
        claimId,
        status: 'APPROVED',
        operator: state.currentUser?.id ?? '',
        remark: `审批通过，核定金额${approvedAmount}元`,
        createdAt: now,
      }
      return {
        claims: state.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                currentStatus: 'APPROVED',
                approvedAmount,
                decisionDocUrl: `/docs/decision_${claimId}.pdf`,
                updatedAt: now,
                statusHistory: [...c.statusHistory, statusRecord],
              }
            : c
        ),
        notifications: [
          ...state.notifications,
          {
            id: generateId(),
            claimId,
            userId: claim.userId,
            type: 'DECISION_NOTICE',
            title: '理赔决定通知',
            content: `您的理赔案件(${claimId})已审批通过，核定金额${approvedAmount}元，请确认银行账号以触发付款`,
            isRead: false,
            createdAt: now,
          },
        ],
      }
    })
  },

  rejectClaim: (claimId, reason) => {
    const now = new Date().toISOString()
    set((state) => {
      const claim = state.claims.find((c) => c.id === claimId)
      if (!claim) return state
      const statusRecord: ClaimStatusRecord = {
        id: generateId(),
        claimId,
        status: 'REJECTED',
        operator: state.currentUser?.id ?? '',
        remark: `拒赔：${reason}`,
        createdAt: now,
      }
      return {
        claims: state.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                currentStatus: 'REJECTED',
                rejectReason: reason,
                updatedAt: now,
                statusHistory: [...c.statusHistory, statusRecord],
              }
            : c
        ),
        notifications: [
          ...state.notifications,
          {
            id: generateId(),
            claimId,
            userId: claim.userId,
            type: 'DECISION_NOTICE',
            title: '理赔决定通知',
            content: `您的理赔案件(${claimId})已被拒赔，原因：${reason}`,
            isRead: false,
            createdAt: now,
          },
        ],
      }
    })
  },

  confirmBankAccount: (claimId, bankAccount) => {
    const now = new Date().toISOString()
    set((state) => {
      const claim = state.claims.find((c) => c.id === claimId)
      if (!claim) return state
      const statusRecord: ClaimStatusRecord = {
        id: generateId(),
        claimId,
        status: 'PAYING',
        operator: state.currentUser?.id ?? '',
        remark: '银行账号已确认，进入付款流程',
        createdAt: now,
      }
      return {
        claims: state.claims.map((c) =>
          c.id === claimId
            ? {
                ...c,
                bankAccount,
                currentStatus: 'PAYING',
                updatedAt: now,
                statusHistory: [...c.statusHistory, statusRecord],
              }
            : c
        ),
        notifications: [
          ...state.notifications,
          {
            id: generateId(),
            claimId,
            userId: claim.userId,
            type: 'PAYMENT_NOTICE',
            title: '付款通知',
            content: `您的理赔案件(${claimId})银行账号已确认，正在处理付款`,
            isRead: false,
            createdAt: now,
          },
        ],
      }
    })
  },

  markNotificationRead: (notificationId) => {
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === notificationId ? { ...n, isRead: true } : n
      ),
    }))
  },

  getUnreadNotificationCount: (userId) => {
    return get().notifications.filter((n) => n.userId === userId && !n.isRead).length
  },

  getUserClaims: (userId) => {
    return get().claims.filter((c) => c.userId === userId)
  },

  getSpecialistClaims: (specialistId) => {
    return get().claims.filter((c) => c.specialistId === specialistId)
  },

  getClaimById: (claimId) => {
    return get().claims.find((c) => c.id === claimId)
  },
}))
