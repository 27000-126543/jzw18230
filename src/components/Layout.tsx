import { useState } from 'react'
import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import {
  Shield,
  LayoutDashboard,
  FileText,
  PlusCircle,
  Briefcase,
  MapPin,
  BarChart3,
  Bell,
  LogOut,
} from 'lucide-react'
import { useInsuranceStore } from '@/store'
import type { UserRole } from '@/types'
import { formatDate } from '@/utils/helpers'

interface NavItem {
  label: string
  path: string
  icon: React.ComponentType<{ className?: string }>
}

const NAV_ITEMS: Record<UserRole, NavItem[]> = {
  insured: [
    { label: '仪表盘', path: '/dashboard', icon: LayoutDashboard },
    { label: '我的理赔', path: '/claims', icon: FileText },
    { label: '新建理赔', path: '/claim/new', icon: PlusCircle },
  ],
  specialist: [
    { label: '工作台', path: '/specialist', icon: Briefcase },
    { label: '查勘管理', path: '/specialist/survey', icon: MapPin },
  ],
  admin: [
    { label: '统计分析', path: '/admin/stats', icon: BarChart3 },
  ],
}

const PAGE_TITLES: Record<string, string> = {
  '/dashboard': '仪表盘',
  '/claims': '我的理赔',
  '/claim/new': '新建理赔',
  '/specialist': '工作台',
  '/specialist/survey': '查勘管理',
  '/admin/stats': '统计分析',
}

const ROLE_LABELS: Record<UserRole, string> = {
  insured: '投保人',
  specialist: '理赔专员',
  admin: '管理员',
}

function getPageTitle(pathname: string): string {
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname]
  if (pathname.startsWith('/claim/')) return '理赔详情'
  if (pathname.startsWith('/specialist/review/')) return '案件审核'
  if (pathname.startsWith('/specialist/approval/')) return '审批付款'
  return '理赔管理系统'
}

export default function Layout() {
  const { currentUser, logout, notifications, markNotificationRead } = useInsuranceStore()
  const navigate = useNavigate()
  const location = useLocation()
  const [showNotifications, setShowNotifications] = useState(false)

  if (!currentUser) return null

  const navItems = NAV_ITEMS[currentUser.role] || []
  const unreadCount = notifications.filter(
    (n) => n.userId === currentUser.id && !n.isRead
  ).length
  const userNotifications = notifications
    .filter((n) => n.userId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 10)

  const pageTitle = getPageTitle(location.pathname)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <aside className="w-64 bg-[#1B2A4A] text-white flex flex-col shrink-0">
        <div className="px-6 py-5 flex items-center gap-3 border-b border-white/10">
          <Shield className="w-8 h-8 text-amber-500" />
          <h1 className="text-lg font-serif font-semibold tracking-wide">理赔管理系统</h1>
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/specialist'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-lg transition-all duration-200 ${
                  isActive
                    ? 'bg-white/10 text-amber-400 border-l-[3px] border-amber-500 pl-[13px]'
                    : 'text-white/70 hover:bg-white/5 hover:text-white border-l-[3px] border-transparent'
                }`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              <span className="text-sm font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 text-sm font-semibold shrink-0">
              {currentUser.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{currentUser.name}</p>
              <p className="text-xs text-white/50">{ROLE_LABELS[currentUser.role]}</p>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded-lg hover:bg-white/10 text-white/50 hover:text-white transition-colors"
              title="退出登录"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-surface-200 flex items-center justify-between px-6 shrink-0">
          <h2 className="text-lg font-serif font-semibold text-navy-600">{pageTitle}</h2>

          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg hover:bg-surface-50 transition-colors"
            >
              <Bell className="w-5 h-5 text-navy-400" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] bg-coral-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center px-0.5">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-navy border border-surface-200 z-50 animate-fadeIn">
                  <div className="px-4 py-3 border-b border-surface-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-navy-600">通知</span>
                    {unreadCount > 0 && (
                      <span className="text-xs text-amber-500 font-medium">
                        {unreadCount} 条未读
                      </span>
                    )}
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {userNotifications.length === 0 ? (
                      <div className="px-4 py-8 text-center text-sm text-navy-300">
                        暂无通知
                      </div>
                    ) : (
                      userNotifications.map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`px-4 py-3 border-b border-surface-50 cursor-pointer hover:bg-surface-50 transition-colors ${
                            !n.isRead ? 'bg-amber-50/50' : ''
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`text-sm leading-snug ${
                                !n.isRead
                                  ? 'font-semibold text-navy-600'
                                  : 'text-navy-400'
                              }`}
                            >
                              {n.title}
                            </p>
                            {!n.isRead && (
                              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0 mt-1.5" />
                            )}
                          </div>
                          <p className="text-xs text-navy-300 mt-1 line-clamp-2">
                            {n.content}
                          </p>
                          <p className="text-[10px] text-navy-200 mt-1">
                            {formatDate(n.createdAt)}
                          </p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        <main className="flex-1 overflow-y-auto bg-surface-50 p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
