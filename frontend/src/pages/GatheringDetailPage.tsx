import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { applicationApi, gatheringApi } from '../api/endpoints'
import { Badge, Button, Card, ErrorBox, Loading, PageTitle } from '../components/ui'
import { errorMessage, useAsync } from '../lib/useAsync'
import { useAuth } from '../stores/auth'

const linkButton =
  'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100'

export default function GatheringDetailPage() {
  const gatheringId = Number(useParams().gatheringId)
  const token = useAuth((state) => state.token)
  const navigate = useNavigate()
  const [notice, setNotice] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const state = useAsync(
    useCallback(async () => {
      const [detail, count] = await Promise.all([
        gatheringApi.detail(gatheringId),
        gatheringApi.memberCount(gatheringId),
      ])
      // 가입 여부와 관리자 여부는 로그인한 경우에만 조회한다.
      if (!token) return { detail, count, joined: false, manager: false }
        const membership = await gatheringApi.checkMembership(gatheringId)
        const manager = membership.joined ? (await gatheringApi.checkManager(gatheringId)).manager : false
        return { detail, count, joined: membership.joined, manager }
    }, [gatheringId, token]),
  )

  async function run(action: () => Promise<unknown>, success: string, after?: () => void) {
    setActionError(null)
    setNotice(null)
    try {
      await action()
      setNotice(success)
      after?.()
    } catch (reason) {
      setActionError(errorMessage(reason))
    }
  }

  if (state.loading && !state.data) return <Loading />
  if (state.error) return <ErrorBox message={state.error} />
  if (!state.data) return null
  const { detail, count, joined, manager } = state.data

  return (
    <div className="space-y-4">
      <PageTitle action={<Badge tone="indigo">{detail.categoryLabel}</Badge>}>{detail.gatheringName}</PageTitle>
      <Card>
        <p className="whitespace-pre-wrap text-sm" data-testid="gathering-description">{detail.description}</p>
        <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-sm text-slate-600">
          <div>
            <dt className="inline font-medium">관리자 </dt>
            <dd className="inline">{detail.managerName}</dd>
          </div>
          <div>
            <dt className="inline font-medium">회원 수 </dt>
            <dd className="inline" data-testid="member-count">{count.memberCount}명</dd>
          </div>
        </dl>
      </Card>

      {notice && <p role="status" className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">{notice}</p>}
      <ErrorBox message={actionError} />

      <div className="flex flex-wrap gap-2">
        {joined && (
          <>
            <Link to={`/gatherings/${gatheringId}/documents`} className={linkButton} data-testid="goto-documents">
              문서
            </Link>
            <Link to={`/gatherings/${gatheringId}/chat`} className={linkButton} data-testid="goto-chat">
              채팅
            </Link>
          </>
        )}
        {manager && (
          <>
            <Link to={`/gatherings/${gatheringId}/manage`} className={linkButton} data-testid="goto-manage">
              지원·회원 관리
            </Link>
            <Link to={`/gatherings/${gatheringId}/edit`} className={linkButton} data-testid="goto-edit">
              모임 수정
            </Link>
            <Button
              variant="danger"
              aria-label="모임 삭제"
              data-testid="gathering-delete"
              onClick={() => {
                if (!window.confirm('모임을 삭제할까요?')) return
                void run(() => gatheringApi.remove(gatheringId), '모임을 삭제했습니다.', () => navigate('/gatherings'))
              }}
            >
              모임 삭제
            </Button>
          </>
        )}
        {joined && !manager && (
          <Button
            variant="secondary"
            aria-label="모임 탈퇴"
            data-testid="gathering-leave"
            onClick={() => {
              if (!window.confirm('모임을 탈퇴할까요?')) return
              void run(() => gatheringApi.leave(gatheringId), '모임에서 탈퇴했습니다.', state.reload)
            }}
          >
            모임 탈퇴
          </Button>
        )}
        {!joined && token && (
          <Button
            aria-label="가입 신청"
            data-testid="gathering-apply"
            onClick={() => void run(() => applicationApi.apply(gatheringId), '가입을 신청했습니다. 관리자 승인을 기다려 주세요.')}
          >
            가입 신청
          </Button>
        )}
        {!token && (
          <Link to="/login" state={{ from: `/gatherings/${gatheringId}` }} className={linkButton}>
            로그인하고 가입 신청하기
          </Link>
        )}
      </div>
    </div>
  )
}
