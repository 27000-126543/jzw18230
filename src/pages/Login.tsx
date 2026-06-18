import { useInsuranceStore } from '@/store'
import { useNavigate } from 'react-router-dom'
import { Shield } from 'lucide-react'

export default function Login() {
  const { users, login } = useInsuranceStore()
  const navigate = useNavigate()

  const handleLogin = (userId: string) => {
    login(userId)
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-surface-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Shield className="w-16 h-16 text-amber-500 mx-auto mb-4" />
          <h1 className="text-2xl font-serif font-bold text-navy-600">理赔管理系统</h1>
          <p className="text-navy-400 mt-2">请选择用户登录</p>
        </div>
        <div className="card p-6 space-y-3">
          {users.map(user => (
            <button
              key={user.id}
              onClick={() => handleLogin(user.id)}
              className="w-full px-4 py-3 text-left rounded-lg border border-surface-200 hover:bg-navy-50 hover:border-navy-200 transition-all duration-200 flex items-center justify-between"
            >
              <div>
                <p className="font-medium text-navy-600">{user.name}</p>
                <p className="text-xs text-navy-400">{user.role === 'insured' ? '投保人' : user.role === 'specialist' ? '理赔专员' : '管理员'}</p>
              </div>
              <span className="text-xs text-navy-300">{user.phone}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
