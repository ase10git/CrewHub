import { useCallback } from 'react'
import { useParams } from 'react-router'
import { userApi } from '../api/endpoints'
import { Card, ErrorBox, Loading, PageTitle } from '../components/ui'
import { useAsync } from '../lib/useAsync'

export default function UserProfilePage() {
  const userId = Number(useParams().userId)
  const profile = useAsync(useCallback(() => userApi.get(userId), [userId]))

  if (profile.loading && !profile.data) return <Loading />
  if (profile.error) return <ErrorBox message={profile.error} />
  if (!profile.data) return null

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle>{profile.data.username}</PageTitle>
      <Card className="space-y-3">
        {profile.data.profileImage && (
          <img src={profile.data.profileImage} alt={`${profile.data.username} 프로필 이미지`} className="h-24 w-24 rounded-full object-cover" />
        )}
        <p className="whitespace-pre-wrap text-sm" data-testid="user-description">
          {profile.data.description || '소개가 없습니다.'}
        </p>
      </Card>
    </div>
  )
}
