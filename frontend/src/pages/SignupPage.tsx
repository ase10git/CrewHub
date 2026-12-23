import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import { authApi } from '../api/endpoints'
import { Button, Card, ErrorBox, Field, PageTitle } from '../components/ui'
import { errorMessage } from '../lib/useAsync'
import { useAuth } from '../stores/auth'

export default function SignupPage() {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const setSession = useAuth((state) => state.setSession)
  const navigate = useNavigate()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const result = await authApi.signup({ email, username, password })
      setSession({ token: result.accessToken, userId: result.userId, username: result.username })
      navigate('/gatherings', { replace: true })
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-sm">
      <PageTitle>회원가입</PageTitle>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4" aria-label="회원가입 폼">
          <Field label="이메일" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} data-testid="signup-email" />
          <Field label="닉네임" required minLength={3} maxLength={100} hint="3자 이상 100자 이하" value={username} onChange={(e) => setUsername(e.target.value)} data-testid="signup-username" />
          <Field label="비밀번호" type="password" autoComplete="new-password" required minLength={8} maxLength={100} hint="8자 이상 100자 이하" value={password} onChange={(e) => setPassword(e.target.value)} data-testid="signup-password" />
          <ErrorBox message={error} />
          <Button type="submit" className="w-full" disabled={submitting} aria-label="가입하기" data-testid="signup-submit">
            {submitting ? '가입 중…' : '가입하기'}
          </Button>
        </form>
      </Card>
      <p className="mt-4 text-center text-sm text-slate-600">
        이미 계정이 있으신가요?{' '}
        <Link to="/login" className="text-indigo-600 hover:underline">
          로그인
        </Link>
      </p>
    </div>
  )
}
