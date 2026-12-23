import { useCallback, useState } from 'react'
import { Link } from 'react-router'
import { documentApi } from '../api/endpoints'
import { Card, Empty, ErrorBox, Loading, PageTitle, Pagination } from '../components/ui'
import { formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export default function MyDocumentsPage() {
  const [page, setPage] = useState(0)
  const list = useAsync(useCallback(() => documentApi.mine(page), [page]))

  return (
    <div>
      <PageTitle>내 문서</PageTitle>
      <ErrorBox message={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && list.data.content.length === 0 && <Empty>작성한 문서가 없습니다.</Empty>}
      <ul className="space-y-3" aria-label="내 문서 목록">
        {list.data?.content.map((document) => (
          <li key={document.documentId}>
            <Link to={`/documents/${document.documentId}`} className="block" data-testid={`my-document-${document.documentId}`}>
              <Card className="transition hover:border-indigo-300">
                <h2 className="font-semibold">{document.title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {document.gatheringName} · {formatDate(document.createdAt)} · 조회 {document.views}
                </p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      {list.data && <Pagination page={page} data={list.data} onChange={setPage} />}
    </div>
  )
}
