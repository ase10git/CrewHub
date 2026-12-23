import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { chatApi } from '../api/endpoints'
import { roomIdForGathering } from '../api/chatRoom'
import { connectChat, type ChatConnection } from '../api/stomp'
import type { ChatMessageResponse } from '../api/types'
import { Badge, Button, Card, ErrorBox, PageTitle } from '../components/ui'
import { formatDate } from '../lib/format'
import { errorMessage } from '../lib/useAsync'
import { useAuth } from '../stores/auth'

function merge(current: ChatMessageResponse[], incoming: ChatMessageResponse[]): ChatMessageResponse[] {
  const byId = new Map<number, ChatMessageResponse>()
  for (const message of [...current, ...incoming]) byId.set(message.messageId, message)
  return [...byId.values()].sort((a, b) => a.messageId - b.messageId)
}

export default function ChatPage() {
  const gatheringId = Number(useParams().gatheringId)
  const { token, userId } = useAuth()
  const [messages, setMessages] = useState<ChatMessageResponse[]>([])
  const [oldestPage, setOldestPage] = useState<number | null>(null)
  const [connected, setConnected] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [draft, setDraft] = useState('')
  const connection = useRef<ChatConnection | null>(null)
  const bottom = useRef<HTMLDivElement | null>(null)
  const roomId = roomIdForGathering(gatheringId)

  // 이력은 오래된 순으로 페이지가 나뉘므로 마지막 페이지(가장 최근)부터 읽는다.
  const loadLatest = useCallback(async () => {
    try {
      const first = await chatApi.messages(roomId, 0)
      const lastPage = Math.max(first.totalPages - 1, 0)
      const latest = lastPage === 0 ? first : await chatApi.messages(roomId, lastPage)
      setMessages((current) => merge(current, latest.content))
      setOldestPage(lastPage)
    } catch (reason) {
      setError(errorMessage(reason))
    }
  }, [roomId])

  async function loadEarlier() {
    if (oldestPage === null || oldestPage <= 0) return
    try {
      const previous = await chatApi.messages(roomId, oldestPage - 1)
      setMessages((current) => merge(current, previous.content))
      setOldestPage(oldestPage - 1)
    } catch (reason) {
      setError(errorMessage(reason))
    }
  }

  useEffect(() => {
    void loadLatest()
  }, [loadLatest])

  useEffect(() => {
    if (!token) return
    const conn = connectChat(gatheringId, token, {
      onConnected: () => setConnected(true),
      onError: (reason) => {
        setConnected(false)
        setError(reason)
      },
      onMessage: (message) =>
        setMessages((current) =>
          merge(current, [
            {
              messageId: message.messageId,
              senderId: message.senderId,
              senderName: message.senderName,
              content: message.content,
              createdAt: message.createdAt,
            },
          ]),
        ),
    })
    connection.current = conn
    return () => {
      conn.close()
      connection.current = null
      setConnected(false)
    }
  }, [gatheringId, token])

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const content = draft.trim()
    if (!content || !connected) return
    connection.current?.send(content)
    setDraft('')
  }

  return (
    <div>
      <PageTitle
        action={
          <div className="flex items-center gap-3">
            <Badge tone={connected ? 'green' : 'red'}>{connected ? '연결됨' : '연결 안 됨'}</Badge>
            <Link to={`/gatherings/${gatheringId}`} className="text-sm text-indigo-600 hover:underline">모임으로</Link>
          </div>
        }
      >
        모임 채팅
      </PageTitle>
      <ErrorBox message={error} />
      <Card className="mt-2">
        <div className="h-96 space-y-3 overflow-y-auto pr-1" role="log" aria-label="채팅 메시지" data-testid="chat-log">
          {oldestPage !== null && oldestPage > 0 && (
            <div className="text-center">
              <Button variant="secondary" aria-label="이전 메시지 불러오기" data-testid="chat-load-earlier" onClick={() => void loadEarlier()}>
                이전 메시지 불러오기
              </Button>
            </div>
          )}
          {messages.length === 0 && <p className="py-6 text-center text-sm text-slate-500">아직 메시지가 없습니다.</p>}
          {messages.map((message) => {
            const mine = message.senderId === userId
            return (
              <div key={message.messageId} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                <span className="text-xs text-slate-500">{mine ? '나' : message.senderName} · {formatDate(message.createdAt)}</span>
                <p className={`max-w-[80%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm ${mine ? 'bg-indigo-600 text-white' : 'bg-slate-100'}`}>
                  {message.content}
                </p>
              </div>
            )
          })}
          <div ref={bottom} />
        </div>
        <form onSubmit={onSubmit} className="mt-3 flex gap-2" aria-label="메시지 보내기">
          <input
            className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            aria-label="메시지 입력"
            placeholder="메시지를 입력하세요"
            maxLength={1000}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            data-testid="chat-input"
          />
          <Button type="submit" disabled={!connected || !draft.trim()} aria-label="전송" data-testid="chat-send">
            전송
          </Button>
        </form>
      </Card>
    </div>
  )
}
