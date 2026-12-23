import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { authApi } from '../api/endpoints'
import { Button, Card, ErrorBox, Field, PageTitle } from '../components/ui'
import { errorMessage } from '../lib/useAsync'
import { useAuth } from '../stores/auth'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const setSession = useAuth((state) => state.setSession)
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/gatherings'

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const result = await authApi.login({ email, password })
      setSession({ token: result.accessToken, userId: result.userId, username: result.username })
      navigate(from, { replace: true })
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <PageTitle>로그인</PageTitle>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4" aria-label="로그인 폼">
          <Field label="이메일" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="login-email" />
          <Field label="비밀번호" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} data-testid="login-password" />
          <ErrorBox message={error} />
          <Button type="submit" className="w-full" disabled={submitting} aria-label="로그인" data-testid="login-submit">
            {submitting ? '로그인 중…' : '로그인'}
          </Button>
        </form>
      </Card>
      <p className="mt-4 text-center text-sm text-slate-600">
        계정이 없으신가요?{' '}
        <Link to="/signup" className="text-indigo-600 hover:underline">
          회원가입
        </Link>
      </p>
    </div>
  )
}
