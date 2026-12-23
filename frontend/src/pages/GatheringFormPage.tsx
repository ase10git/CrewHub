import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { gatheringApi } from '../api/endpoints'
import { Button, Card, ErrorBox, Field, Loading, PageTitle, Select, TextArea } from '../components/ui'
import { errorMessage, useAsync } from '../lib/useAsync'

// /gatherings/new (생성) 와 /gatherings/:gatheringId/edit (수정) 를 함께 쓴다.
export default function GatheringFormPage() {
  const idParam = useParams().gatheringId
  const gatheringId = idParam ? Number(idParam) : null
  const editing = gatheringId !== null
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const categories = useAsync(useCallback(() => gatheringApi.categories(), []))
  const existing = useAsync(
    useCallback(async () => (gatheringId === null ? null : gatheringApi.detail(gatheringId)), [gatheringId]),
  )

  useEffect(() => {
    if (existing.data) {
      setName(existing.data.gatheringName)
      setDescription(existing.data.description)
    }
  }, [existing.data])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      if (gatheringId === null) {
        const created = await gatheringApi.create({
          gatheringName: name,
          categoryId: Number(categoryId),
          description,
        })
        navigate(`/gatherings/${created.gatheringId}`, { replace: true })
      } else {
        await gatheringApi.update(gatheringId, { gatheringName: name, description })
        navigate(`/gatherings/${gatheringId}`, { replace: true })
      }
    } catch (reason) {
      setError(errorMessage(reason))
    } finally {
      setSubmitting(false)
    }
  }

  if (editing && existing.loading) return <Loading />

  return (
    <div className="mx-auto max-w-xl">
      <PageTitle>{editing ? '모임 수정' : '모임 만들기'}</PageTitle>
      <Card>
        <form onSubmit={onSubmit} className="space-y-4" aria-label={editing ? '모임 수정 폼' : '모임 생성 폼'}>
          <Field label="모임명" required minLength={3} maxLength={100} hint="3자 이상 100자 이하" value={name} onChange={(e) => setName(e.target.value)} data-testid="gathering-name" />
          {!editing && (
            <Select label="카테고리" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)} data-testid="gathering-category">
              <option value="">선택하세요</option>
              {categories.data?.map((category) => (
                <option key={category.categoryId} value={category.categoryId}>
                  {category.label}
                </option>
              ))}
            </Select>
          )}
          <TextArea label="모임 소개" required minLength={5} maxLength={500} rows={6} value={description} onChange={(e) => setDescription(e.target.value)} data-testid="gathering-description-input" />
          <ErrorBox message={error ?? existing.error} />
          <div className="flex gap-2">
            <Button type="submit" disabled={submitting} aria-label={editing ? '수정 저장' : '모임 생성'} data-testid="gathering-submit">
              {editing ? '수정 저장' : '모임 생성'}
            </Button>
            <Button variant="secondary" onClick={() => navigate(-1)} aria-label="취소">
              취소
            </Button>
          </div>
        </form>
      </Card>
    </div>
  )
}
