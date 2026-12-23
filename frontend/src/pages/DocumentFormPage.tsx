import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { documentApi } from '../api/endpoints'
import { Button, Card, ErrorBox, Field, Loading, PageTitle, TextArea } from '../components/ui'
import { errorMessage, useAsync } from '../lib/useAsync'

// /gatherings/:gatheringId/documents/new (작성) 와 /documents/:documentId/edit (수정) 를 함께 쓴다.
export default function DocumentFormPage() {
  const params = useParams()
  const gatheringId = params.gatheringId ? Number(params.gatheringId) : null
  const documentId = params.documentId ? Number(params.documentId) : null
  const editing = documentId !== null
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [categoryIds, setCategoryIds] = useState<number[]>([])
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const categories = useAsync(useCallback(() => documentApi.categories(), []))
  const existing = useAsync(
    useCallback(async () => (documentId === null ? null : documentApi.detail(documentId)), [documentId]),
  )

  useEffect(() => {
    if (existing.data) {
      setTitle(existing.data.title)
      setContent(existing.data.content)
      setCategoryIds(existing.data.categoryList.map((category) => category.categoryId))
    }
  }, [existing.data])

  function toggle(categoryId: number) {
    setCategoryIds((current) =>
      current.includes(categoryId) ? current.filter((id) => id !== categoryId) : [...current, categoryId],
    )
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    if (categoryIds.length === 0) {
      setError('카테고리를 하나 이상 선택해 주세요.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      if (documentId !== null) {
        await documentApi.update(documentId, { title, content, categoryIds })
        navigate(`/documents/${documentId}`, { replace: true })
      } else if (gatheringId !== null) {
        const created = await documentApi.create({ gatheringId, title, content, categoryIds })
        navigate(`/documents/${created.documentId}`, { replace: true })
      }
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setSubmitting(false)
    }
  }

  if (editing && existing.loading) return <Loading />

  return (
    <div className="mx-auto max-w-2xl">
      <PageTitle>{editing ? '문서 수정' : '문서 작성'}</PageTitle>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4" aria-label={editing ? '문서 수정 폼' : '문서 작성 폼'}>
          <Field label="제목" required minLength={5} maxLength={255} hint="5자 이상 255자 이하" value={title} onChange={(e) => setTitle(e.target.value)} data-testid="document-title" />
          <TextArea label="내용" required rows={12} value={content} onChange={(e) => setContent(e.target.value)} data-testid="document-content-input" />
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium text-slate-700">카테고리 (1개 이상)</legend>
            <div className="flex flex-wrap gap-4">
              {categories.data?.map((category) => (
                <label key={category.categoryId} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={categoryIds.includes(category.categoryId)} onChange={() => toggle(category.categoryId)} data-testid={`document-category-${category.categoryId}`} />
                  {category.label}
                </label>
              ))}
            </div>
          </fieldset>
          <ErrorBox message={error ?? categories.error ?? existing.error} />
          <div className="flex gap-2">
            <Button type="submit" disabled={submitting} aria-label={editing ? '수정 저장' : '문서 등록'} data-testid="document-submit">
              {editing ? '수정 저장' : '문서 등록'}
            </Button>
            <Button variant="secondary" onClick={() => navigate(-1)} aria-label="취소">취소</Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
