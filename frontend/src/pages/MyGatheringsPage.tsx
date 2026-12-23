import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { gatheringApi } from '../api/endpoints'
import { Badge, Card, Empty, ErrorBox, Loading, PageTitle, Pagination } from '../components/ui'
import { MEMBER_ROLE_LABEL, formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export default function MyGatheringsPage() {
  const [page, setPage] = useState(0)
  const list = useAsync(useCallback(() => gatheringApi.mine(page), [page]))

  return (
    <div>
      <PageTitle>내 모임</PageTitle>
      <ErrorBox message={list.error} />
      {list.loading && <Loading />}
      {list.data && list.data.content.length === 0 && <Empty>가입한 모임이 없습니다.</Empty>}
      <ul className="space-y-3" aria-label="내 모임 목록">
        {list.data?.content.map((gathering) => (
          <li key={gathering.gatheringId}>
            <Link to={`/gatherings/${gathering.gatheringId}`} className="block" data-testid={`my-gathering-${gathering.gatheringId}`}>
              <Card className="transition hover:border-indigo-300">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold">{gathering.gatheringName}</h2>
                  <div className="flex gap-2">
                    <Badge tone="indigo">{gathering.categoryLabel}</Badge>
                    <Badge tone={gathering.role === 'MANAGER' ? 'amber' : 'slate'}>{MEMBER_ROLE_LABEL[gathering.role]}</Badge>
                  </div>
                </div>
                <p className="mt-1 text-sm text-slate-500">가입일 {formatDate(gathering.joinedAt)}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      {list.data && <Pagination page={page} data={list.data} onChange={setPage} />}
    </div>
  )
}
