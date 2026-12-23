import { Link, NavLink, Outlet, useNavigate } from 'react-router'
import { useAuth } from '../stores/auth'
import { Button } from './ui'

const navClass = ({ isActive }: { isActive: boolean }) =>
  `text-sm ${isActive ? 'font-semibold text-indigo-600' : 'text-slate-600 hover:text-slate-900'}`

export default function Layout() {
  const { token, username, clear } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
          <Link to="/gatherings" className="text-lg font-bold text-indigo-600">
            CrewHub
          </Link>
          <nav aria-label="주 메뉴" className="flex flex-wrap items-center gap-4">
            <NavLink to="/gatherings" end className={navClass}>
              모임 둘러보기
            </NavLink>
            {token && (
              <>
                <NavLink to="/me/gatherings" className={navClass}>
                  내 모임
                </NavLink>
                <NavLink to="/me/applications" className={navClass}>
                  내 지원
                </NavLink>
                <NavLink to="/me/documents" className={navClass}>
                  내 문서
                </NavLink>
                <NavLink to="/me/profile" className={navClass}>
                  내 프로필
                </NavLink>
              </>
            )}
          </nav>
          <div className="ml-auto flex items-center gap-3">
            {token ? (
              <>
                <span className="text-sm text-slate-600" data-testid="current-user">
                  {username}님
                </span>
                <Button
                  variant="secondary"
                  aria-label="로그아웃"
                  onClick={() => {
                    clear()
                    navigate('/gatherings')
                  }}
                >
                  로그아웃
                </Button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm text-slate-700 hover:underline">
                  로그인
                </Link>
                <Link
                  to="/signup"
                  className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                >
                  회원가입
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  )
}
