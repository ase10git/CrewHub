import { useCallback, useEffect, useState } from 'react'

interface AsyncState<T> {
  data: T | null
  error: string | null
  loading: boolean
  reload: () => void
}

// fn 이 바뀔 때마다(useCallback 으로 감싼 의존값이 바뀔 때) 다시 불러온다.
export function useAsync<T>(fn: () => Promise<T>): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    fn().then(
      (result) => {
        if (cancelled) return
        setData(result)
        setLoading(false)
      },
      (reason: unknown) => {
        if (cancelled) return
        setError(reason instanceof Error ? reason.message : '알 수 없는 오류가 발생했습니다.')
        setLoading(false)
      },
    )
    return () => {
      cancelled = true
    }
  }, [fn, tick])

  const reload = useCallback(() => setTick((value) => value + 1), [])
  return { data, error, loading, reload }
}

export function errorMessage(reason: unknown): string {
  return reason instanceof Error ? reason.message : '알 수 없는 오류가 발생했습니다.'
}
