import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { userApi } from '../api/endpoints'
import { Button, Card, ErrorBox, Field, Loading, PageTitle, TextArea } from '../components/ui'
import { errorMessage, useAsync } from '../lib/useAsync'
import { useAuth } from '../stores/auth'

export default function ProfilePage() {
  const profile = useAsync(useCallback(() => userApi.me(), []))
  const { token, userId, setSession } = useAuth()
  const [username, setUsername] = useState('')
  const [description, setDescription] = useState('')
  const [profileImage, setProfileImage] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (profile.data) {
      setUsername(profile.data.username)
      setDescription(profile.data.description ?? '')
      setProfileImage(profile.data.profileImage ?? '')
    }
  }, [profile.data])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    setNotice(null)
    try {
      const updated = await userApi.update({ username, description, profileImage })
      if (token && userId !== null) setSession({ token, userId, username: updated.username })
      setNotice('프로필을 저장했습니다.')
      profile.reload()
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setSubmitting(false)
    }
  }

  if (profile.loading && !profile.data) return <Loading />

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle>내 프로필</PageTitle>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4" aria-label="프로필 수정 폼">
          <Field label="닉네임" required minLength={3} maxLength={100} value={username} onChange={(e) => setUsername(e.target.value)} data-testid="profile-username" />
          <TextArea label="소개" maxLength={255} rows={4} value={description} onChange={(e) => setDescription(e.target.value)} data-testid="profile-description" />
          <Field label="프로필 이미지 주소" maxLength={255} value={profileImage} onChange={(e) => setProfileImage(e.target.value)} data-testid="profile-image" />
          <ErrorBox message={error ?? profile.error} />
          {notice && <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p>}
          <Button type="submit" disabled={submitting} aria-label="프로필 저장" data-testid="profile-submit">
            저장
          </Button>
        </form>
      </Card>
    </div>
  )
}
