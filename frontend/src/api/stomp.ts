import { Client } from '@stomp/stompjs'
import { API_BASE_URL } from './http'
import type { ChatSocketMessage } from './types'

export interface ChatConnection {
  send: (content: string) => void
  close: () => void
}

// 서버는 SockJS 없이 순수 WebSocket(/ws)을 연다.
// CONNECT 프레임의 Authorization 헤더에 Bearer 토큰이 필요하다.
//   구독: /topic/chat/{gatheringId}   전송: /app/chat/{gatheringId}/send
export function connectChat(
  gatheringId: number,
  token: string,
  handlers: {
    onMessage: (message: ChatSocketMessage) => void
    onConnected: () => void
    onError: (reason: string) => void
  },
): ChatConnection {
  const client = new Client({
    brokerURL: `${API_BASE_URL.replace(/^http/, 'ws')}/ws`,
    connectHeaders: { Authorization: `Bearer ${token}` },
    reconnectDelay: 0,
    onConnect: () => {
      client.subscribe(`/topic/chat/${gatheringId}`, (frame) => {
        handlers.onMessage(JSON.parse(frame.body) as ChatSocketMessage)
      })
      handlers.onConnected()
    },
    onStompError: (frame) => handlers.onError(frame.headers.message ?? '채팅 연결 오류'),
    onWebSocketError: () => handlers.onError('채팅 서버에 연결할 수 없습니다.'),
  })
  client.activate()

  return {
    send: (content) =>
      client.publish({
        destination: `/app/chat/${gatheringId}/send`,
        body: JSON.stringify({ content }),
      }),
    close: () => {
      void client.deactivate()
    },
  }
}
