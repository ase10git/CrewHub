import { useCallback, useState, type FormEvent } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { documentApi } from '../api/endpoints'
import { Button, Card, Empty, ErrorBox, Field, Loading, PageTitle, Pagination, Select } from '../components/ui'
import { formatDate } from '../lib/format'
import { useAsync } from '../lib/useAsync'

export default function DocumentListPage() {
  const gatheringId = Number(useParams().gatheringId)
  const [params, setParams] = useSearchParams()
  const keyword = params.get('keyword') ?? ''
  const categoryId = params.get('categoryId') ?? ''
  const page = Number(params.get('page') ?? '0')
  const [draft, setDraft] = useState(keyword)

  const categories = useAsync(useCallback(() => documentApi.categories(), []))
  const list = useAsync(
    useCallback(() => {
      if (keyword) return documentApi.search(gatheringId, keyword, page)
      if (categoryId) return documentApi.byCategory(gatheringId, Number(categoryId), page)
      return documentApi.list(gatheringId, page)
    }, [gatheringId, keyword, categoryId, page]),
  )

  function update(next: Record<string, string>) {
    const merged = new URLSearchParams(params)
    for (const [key, value] of Object.entries(next)) {
      if (value) merged.set(key, value)
      else merged.delete(key)
    }
    setParams(merged)
  }

  function onSearch(event: FormEvent) {
    event.preventDefault()
    update({ keyword: draft.trim(), categoryId: '', page: '' })
  }

  return (
    <div>
      <PageTitle
        action={
          <div className="flex gap-2">
            <Link to={`/gatherings/${gatheringId}`} className="rounded-md border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-100">
              모임으로
            </Link>
            <Link to={`/gatherings/${gatheringId}/documents/new`} className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700" data-testid="document-create-link">
              문서 작성
            </Link>
          </div>
        }
      >
        모임 문서
      </PageTitle>

      <Card className="mb-4">
        <form onSubmit={onSearch} className="flex flex-wrap items-end gap-3" role="search" aria-label="문서 검색">
          <div className="min-w-48 flex-1">
            <Field label="제목 검색" value={draft} onChange={(e) => setDraft(e.target.value)} data-testid="document-search-input" />
          </div>
          <Button type="submit" aria-label="검색" data-testid="document-search-submit">검색</Button>
          <div className="min-w-40">
            <Select label="카테고리" value={categoryId} onChange={(e) => { setDraft(''); update({ categoryId: e.target.value, keyword: '', page: '' }) }} data-testid="document-category-select">
              <option value="">전체</option>
              {categories.data?.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>{category.label}</option>
              ))}
            </Select>
          </div>
        </form>
      </Card>

      <ErrorBox message={list.error} />
      {list.loading && !list.data && <Loading />}
      {list.data && list.data.content.length === 0 && <Empty>문서가 없습니다.</Empty>}
      <ul className="space-y-3" aria-label="문서 목록">
        {list.data?.content.map((document) => (
          <li key={document.documentId}>
            <Link to={`/documents/${document.documentId}`} className="block" data-testid={`document-card-${document.documentId}`}>
              <Card className="transition hover:border-indigo-300">
                <h2 className="font-semibold">{document.title}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {document.writerName} · {formatDate(document.createdAt)} · 조회 {document.views}
                </p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      {list.data && <Pagination page={page} data={list.data} onChange={(next) => update({ page: next ? String(next) : '' })} />}
    </div>
  )
}
