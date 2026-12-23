import { useCallback, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { documentApi, gatheringApi } from '../api/endpoints'
import { Badge, Button, Card, ErrorBox, Loading, PageTitle } from '../components/ui'
import { formatDate } from '../lib/format'
import { errorMessage, useAsync } from '../lib/useAsync'
import { useAuth } from '../stores/auth'

export default function DocumentDetailPage() {
  const documentId = Number(useParams().documentId)
  const userId = useAuth((state) => state.userId)
  const navigate = useNavigate()
  const [actionError, setActionError] = useState<string | null>(null)

  const state = useAsync(
    useCallback(async () => {
      const detail = await documentApi.detail(documentId)
      // 작성자 또는 모임 관리자만 수정·삭제할 수 있다.
      const manager = await gatheringApi.checkManager(detail.gatheringId).then((r) => r.manager, () => false)
      return { detail, manager }
    }, [documentId]),
  )

  if (state.loading && !state.data) return <Loading />
  if (state.error) return <ErrorBox message={state.error} />
  if (!state.data) return null
  const { detail, manager } = state.data
  const isWriter = detail.writerId === userId

  async function remove() {
    if (!window.confirm('문서를 삭제할까요?')) return
    try {
      await documentApi.remove(documentId)
      navigate(`/gatherings/${detail.gatheringId}/documents`, { replace: true })
    } catch (reason) {
      setActionError(errorMessage(reason))
    }
  }

  return (
    <div className="space-y-4">
      <PageTitle action={<Link to={`/gatherings/${detail.gatheringId}/documents`} className="text-sm text-indigo-600 hover:underline">목록으로</Link>}>
        {detail.title}
      </PageTitle>
      <Card>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <span>{detail.gatheringName}</span>·<span>{detail.writerName}</span>·<span>{formatDate(detail.createdAt)}</span>·<span>조회 {detail.views}</span>
        </div>
        <div className="mb-4 flex flex-wrap gap-2">
          {detail.categoryList.map((category) => (
            <Badge key={category.categoryId} tone="indigo">{category.label}</Badge>
          ))}
        </div>
        <div className="whitespace-pre-wrap text-sm" data-testid="document-content">{detail.content}</div>
      </Card>
      <ErrorBox message={actionError} />
      {(isWriter || manager) && (
        <div className="flex gap-2">
          {isWriter && (
            <Link to={`/documents/${documentId}/edit`} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium hover:bg-slate-100" data-testid="document-edit-link">
              수정
            </Link>
          )}
          <Button variant="danger" aria-label="문서 삭제" data-testid="document-delete" onClick={() => void remove()}>
            삭제
          </Button>
        </div>
      )}
    </div>
  )
}
