import { useCallback, useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router'
import { gatheringApi } from '../api/endpoints'
import { Badge, Button, Card, Empty, ErrorBox, Field, Loading, PageTitle, Pagination, Select } from '../components/ui'
import { useAsync } from '../lib/useAsync'
import { useAuth } from '../stores/auth'

export default function GatheringListPage() {
  const [params, setParams] = useSearchParams()
  const keyword = params.get('keyword') ?? ''
  const categoryId = params.get('categoryId') ?? ''
  const page = Number(params.get('page') ?? '0')
  const token = useAuth((state) => state.token)
  const [draft, setDraft] = useState(keyword)

  const categories = useAsync(useCallback(() => gatheringApi.categories(), []))
  const list = useAsync(
    useCallback(() => {
      if (keyword) return gatheringApi.search(keyword, page)
      if (categoryId) return gatheringApi.byCategory(Number(categoryId), page)
      return gatheringApi.list(page)
    }, [keyword, categoryId, page]),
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
    // 이름 검색과 카테고리 검색은 서로 배타적으로 쓴다.
    update({ keyword: draft.trim(), categoryId: '', page: '' })
  }

  return (
    <div>
      <PageTitle
        action={
          token && (
            <Link to="/gatherings/new" className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700" data-testid="gathering-create-link">
              모임 만들기
            </Link>
          )
        }
      >
        모임 둘러보기
      </PageTitle>

      <Card className="mb-4">
        <form onSubmit={onSearch} className="flex flex-wrap items-end gap-3" role="search" aria-label="모임 검색">
          <div className="min-w-48 flex-1">
            <Field label="모임명 검색" placeholder="모임 이름을 입력하세요" value={draft} onChange={(e) => setDraft(e.target.value)} data-testid="gathering-search-input" />
          </div>
          <Button type="submit" aria-label="검색" data-testid="gathering-search-submit">
            검색
          </Button>
          <div className="min-w-40">
            <Select
              label="카테고리"
              value={categoryId}
              onChange={(e) => {
                setDraft('')
                update({ categoryId: e.target.value, keyword: '', page: '' })
              }}
              data-testid="gathering-category-select"
            >
              <option value="">전체</option>
              {categories.data?.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>
                  {category.label}
                </option>
              ))}
            </Select>
          </div>
        </form>
      </Card>

      <ErrorBox message={list.error} />
      {list.loading && <Loading />}
      {list.data && list.data.content.length === 0 && <Empty>조건에 맞는 모임이 없습니다.</Empty>}
      <ul className="grid gap-3 sm:grid-cols-2" aria-label="모임 목록">
        {list.data?.content.map((gathering) => (
          <li key={gathering.gatheringId}>
            <Link to={`/gatherings/${gathering.gatheringId}`} className="block" data-testid={`gathering-card-${gathering.gatheringId}`}>
              <Card className="transition hover:border-indigo-300">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-semibold">{gathering.gatheringName}</h2>
                  <Badge tone="indigo">{gathering.categoryLabel}</Badge>
                </div>
                <p className="mt-1 text-sm text-slate-500">관리자 {gathering.managerName}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
      {list.data && <Pagination page={page} data={list.data} onChange={(next) => update({ page: next ? String(next) : '' })} />}
    </div>
  )
}
