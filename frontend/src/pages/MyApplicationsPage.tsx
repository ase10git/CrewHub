import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { applicationApi } from '../api/endpoints'
import type { ApplicationStatus } from '../api/types'
import { Badge, Button, Card, Empty, ErrorBox, Loading, PageTitle, Pagination } from '../components/ui'
import { APPLICATION_STATUS_LABEL, formatDate } from '../lib/format'
import { errorMessage, useAsync } from '../lib/useAsync'

const TONE: Record<ApplicationStatus, 'amber' | 'green' | 'red' | 'slate'> = {
  PENDING: 'amber',
  APPROVED: 'green',
  REJECTED: 'red',
  CANCELLED: 'slate',
}

export default function MyApplicationsPage() {
  const [page, setPage] = useState(0)
  const [actionError, setActionError] = useState<string | null>(null)
  const list = useAsync(useCallback(() => applicationApi.mine(page), [page]))

  async function act(action: () => Promise<unknown>) {
    setActionError(null)
    try {
      await action()
      list.reload()
    } catch (reason) {
      setActionError(errorMessage(reason))
    }
  }

  return (
    <div>
      <PageTitle>내 지원</PageTitle>
      <ErrorBox message={list.error ?? actionError} />
      {list.loading && !list.data && <Loading />}
      {list.data && list.data.content.length === 0 && <Empty>지원 내역이 없습니다.</Empty>}
      <ul className="space-y-3" aria-label="내 지원 목록">
        {list.data?.content.map((application) => (
          <li key={application.applicationId}>
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <Link to={`/gatherings/${application.gatheringId}`} className="font-semibold hover:underline">
                  {application.gatheringName}
                </Link>
                <p className="text-sm text-slate-500">지원일 {formatDate(application.createdAt)}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge tone={TONE[application.status]}>{APPLICATION_STATUS_LABEL[application.status]}</Badge>
                {application.status === 'PENDING' && (
                  <Button variant="secondary" aria-label="지원 취소" data-testid={`application-cancel-${application.applicationId}`} onClick={() => void act(() => applicationApi.cancel(application.applicationId))}>
                    지원 취소
                  </Button>
                )}
                {application.status === 'CANCELLED' && (
                  <Button variant="secondary" aria-label="지원 복구" data-testid={`application-revert-${application.applicationId}`} onClick={() => void act(() => applicationApi.revert(application.applicationId))}>
                    지원 복구
                  </Button>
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
