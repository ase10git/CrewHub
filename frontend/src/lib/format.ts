import type { ApplicationStatus, MemberRole } from '../api/types'

export function formatDate(value: string | null | undefined): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('ko-KR', { dateStyle: 'medium', timeStyle: 'short' })
}

export const APPLICATION_STATUS_LABEL: Record<ApplicationStatus, string> = {
  PENDING: '대기',
  APPROVED: '승인',
  REJECTED: '거절',
  CANCELLED: '취소',
}

export const MEMBER_ROLE_LABEL: Record<MemberRole, string> = {
  MANAGER: '관리자',
  MEMBER: '회원',
}
