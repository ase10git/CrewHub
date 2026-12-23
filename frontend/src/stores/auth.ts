import { create } from 'zustand'

// Access Token 은 메모리(이 스토어)에만 둔다. localStorage·쿠키에 저장하지 않으므로
// 새로고침하면 로그아웃된다(Refresh Token 흐름이 생기기 전까지 의도된 동작).
interface AuthState {
  token: string | null
  userId: number | null
  username: string | null
  setSession: (session: { token: string; userId: number; username: string }) => void
  clear: () => void
}

export const useAuth = create<AuthState>((set) => ({
  token: null,
  userId: null,
  username: null,
  setSession: ({ token, userId, username }) => set({ token, userId, username }),
  clear: () => set({ token: null, userId: null, username: null }),
}))
