import { Routes, Route, Navigate } from 'react-router-dom'
import { useInsuranceStore } from '@/store'
import Layout from '@/components/Layout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import ClaimsList from '@/pages/ClaimsList'
import NewClaim from '@/pages/NewClaim'
import ClaimDetail from '@/pages/ClaimDetail'
import SpecialistWorkbench from '@/pages/SpecialistWorkbench'
import ReviewDetail from '@/pages/ReviewDetail'
import SurveyManagement from '@/pages/SurveyManagement'
import ApprovalPayment from '@/pages/ApprovalPayment'
import Statistics from '@/pages/Statistics'

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const currentUser = useInsuranceStore((s) => s.currentUser)
  return currentUser ? <>{children}</> : <Navigate to="/login" replace />
}

export default function App() {
  const currentUser = useInsuranceStore((s) => s.currentUser)

  return (
    <Routes>
      <Route
        path="/login"
        element={currentUser ? <Navigate to="/dashboard" replace /> : <Login />}
      />
      <Route
        element={
          <PrivateRoute>
            <Layout />
          </PrivateRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/claims" element={<ClaimsList />} />
        <Route path="/claim/new" element={<NewClaim />} />
        <Route path="/claim/:id" element={<ClaimDetail />} />
        <Route path="/specialist" element={<SpecialistWorkbench />} />
        <Route path="/specialist/review/:id" element={<ReviewDetail />} />
        <Route path="/specialist/survey" element={<SurveyManagement />} />
        <Route path="/specialist/approval/:id" element={<ApprovalPayment />} />
        <Route path="/admin/stats" element={<Statistics />} />
      </Route>
      <Route
        path="*"
        element={<Navigate to={currentUser ? '/dashboard' : '/login'} replace />}
      />
    </Routes>
  )
}
