import { useCallback, useState } from 'react'
import { Link, useParams } from 'react-router'
import { applicationApi, gatheringApi } from '../api/endpoints'
import type { ApplicationStatus, MemberRole } from '../api/types'
import { Badge, Button, Card, Empty, ErrorBox, Loading, PageTitle, Pagination, Select } from '../components/ui'
import { APPLICATION_STATUS_LABEL, MEMBER_ROLE_LABEL, formatDate } from '../lib/format'
import { errorMessage, useAsync } from '../lib/useAsync'

type Tab = 'applications' | 'members'

export default function GatheringManagePage() {
  const gatheringId = Number(useParams().gatheringId)
  const [tab, setTab] = useState<Tab>('applications')
  const [actionError, setActionError] = useState<string | null>(null)

  async function act(action: () => Promise<unknown>, after: () => void) {
    setActionError(null)
    try {
      await action()
      after()
    } catch (reason) {
      setActionError(errorMessage(reason))
    }
  }

  return (
    <div>
      <PageTitle action={<Link to={`/gatherings/${gatheringId}`} className="text-sm text-indigo-600 hover:underline">모임으로 돌아가기</Link>}>
        지원·회원 관리
      </PageTitle>
      <div role="tablist" aria-label="관리 구분" className="mb-4 flex gap-2">
        {(['applications', 'members'] as const).map((key) => (
          <Button key={key} role="tab" aria-selected={tab === key} variant={tab === key ? 'primary' : 'secondary'} data-testid={`manage-tab-${key}`} onClick={() => setTab(key)}>
            {key === 'applications' ? '지원서' : '회원'}
          </Button>
        ))}
      </div>
      <ErrorBox message={actionError} />
      {tab === 'applications' ? (
        <Applications gatheringId={gatheringId} act={act} />
      ) : (
        <Members gatheringId={gatheringId} act={act} />
      )}
    </div>
  )
}

type Act = (action: () => Promise<unknown>, after: () => void) => Promise<void>

function Applications({ gatheringId, act }: { gatheringId: number; act: Act }) {
  const [status, setStatus] = useState<ApplicationStatus | ''>('PENDING')
  const [page, setPage] = useState(0)
  const list = useAsync(
    useCallback(() => gatheringApi.applications(gatheringId, page, status || undefined), [gatheringId, page, status]),
  )

  return (
    <div className="space-y-3">
      <div className="max-w-48">
        <Select label="상태" value={status} onChange={(e) => { setStatus(e.target.value as ApplicationStatus | ''); setPage(0) }} data-testid="application-status-filter">
          <option value="">전체</option>
          {(Object.keys(APPLICATION_STATUS_LABEL) as ApplicationStatus[]).map((key) => (
            <option key={key} value={key}>{APPLICATION_STATUS_LABEL[key]}</option>
          ))}
        </Select>
      </div>
      <ErrorBox message={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && list.data.content.length === 0 && <Empty>해당하는 지원서가 없습니다.</Empty>}
      <ul className="space-y-3" aria-label="지원서 목록">
        {list.data?.content.map((application) => (
          <li key={application.applicationId}>
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link to={`/users/${application.userId}`} className="font-semibold hover:underline">{application.username}</Link>
                <p className="text-sm text-slate-500">지원일 {formatDate(application.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge>{APPLICATION_STATUS_LABEL[application.status]}</Badge>
                {application.status === 'PENDING' && (
                  <>
                    <Button aria-label={`${application.username} 승인`} data-testid={`application-approve-${application.applicationId}`} onClick={() => void act(() => applicationApi.approve(application.applicationId), list.reload)}>
                      승인
                    </Button>
                    <Button variant="danger" aria-label={`${application.username} 거절`} data-testid={`application-reject-${application.applicationId}`} onClick={() => void act(() => applicationApi.reject(application.applicationId), list.reload)}>
                      거절
                    </Button>
                  </>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
      {list.data && <Pagination page={page} data={list.data} onChange={setPage} />}
    </div>
  )
}

function Members({ gatheringId, act }: { gatheringId: number; act: Act }) {
  const [role, setRole] = useState<MemberRole | ''>('')
  const [page, setPage] = useState(0)
  const list = useAsync(
    useCallback(() => gatheringApi.members(gatheringId, page, role || undefined), [gatheringId, page, role]),
  )

  return (
    <div className="space-y-3">
      <div className="max-w-48">
        <Select label="역할" value={role} onChange={(e) => { setRole(e.target.value as MemberRole | ''); setPage(0) }} data-testid="member-role-filter">
          <option value="">전체</option>
          <option value="MANAGER">관리자</option>
          <option value="MEMBER">회원</option>
        </Select>
      </div>
      <ErrorBox message={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && list.data.content.length === 0 && <Empty>회원이 없습니다.</Empty>}
      <ul className="space-y-3" aria-label="회원 목록">
        {list.data?.content.map((member) => (
          <li key={member.userId}>
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link to={`/users/${member.userId}`} className="font-semibold hover:underline">{member.username}</Link>
                <p className="text-sm text-slate-500">가입일 {formatDate(member.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={member.role === 'MANAGER' ? 'amber' : 'slate'}>{MEMBER_ROLE_LABEL[member.role]}</Badge>
                {member.role === 'MEMBER' && (
                  <>
                    <Button variant="secondary" aria-label={`${member.username}에게 관리자 위임`} data-testid={`member-transfer-${member.userId}`} onClick={() => {
                      if (window.confirm(`${member.username}님에게 관리자를 위임할까요?`)) void act(() => gatheringApi.transferManager(gatheringId, member.userId), list.reload)
                    }}>
                      관리자 위임
                    </Button>
                    <Button variant="danger" aria-label={`${member.username} 추방`} data-testid={`member-kick-${member.userId}`} onClick={() => {
                      if (window.confirm(`${member.username}님을 추방할까요?`)) void act(() => gatheringApi.kick(gatheringId, member.userId), list.reload)
                    }}>
                      추방
                    </Button>
                  </>
                )}
              </div>
            </Card>
          </li>
        ))}
      </ul>
      {list.data && <Pagination page={page} data={list.data} onChange={setPage} />}
    </div>
  )
}
