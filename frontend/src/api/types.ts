// 백엔드 DTO(CrewHub/backend/.../dto)를 옮긴 임시 타입이다.
// 백엔드를 띄운 뒤 `npm run gen:api` 로 src/api/schema.d.ts 를 만들면 이 파일을 그 타입으로 대체한다.

export type LocalDateTime = string

export type ApplicationStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED'
export type MemberRole = 'MANAGER' | 'MEMBER'
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED'

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface ErrorResponse {
  success: false
  code: string
  message: string
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  hasNext: boolean
}

// 인증
export interface LoginRequest {
  email: string
  password: string
}
export interface SignUpRequest {
  email: string
  username: string
  password: string
}
export interface AuthResponse {
  userId: number
  username: string
  accessToken: string
}

// 사용자
export interface UserProfileResponse {
  userId: number
  username: string
  description: string | null
  profileImage: string | null
  status: UserStatus
}
export interface UpdateProfileRequest {
  username: string
  description?: string
  profileImage?: string
}

// 모임
export interface GatheringCategoryResponse {
  categoryId: number
  key: string
  label: string
}
export interface GatheringSummaryResponse {
  gatheringId: number
  gatheringName: string
  categoryLabel: string
  managerName: string
}
export interface GatheringDetailResponse {
  gatheringId: number
  gatheringName: string
  description: string
  categoryLabel: string
  managerId: number
  managerName: string
}
export interface CreateGatheringRequest {
  gatheringName: string
  categoryId: number
  description: string
}
export interface UpdateGatheringRequest {
  gatheringName: string
  description: string
}
export interface MyGatheringResponse {
  gatheringId: number
  gatheringName: string
  categoryLabel: string
  role: MemberRole
  joinedAt: LocalDateTime
}
export interface GatheringMemberResponse {
  userId: number
  username: string
  role: MemberRole
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
}
export interface GatheringMemberCountResponse {
  gatheringId: number
  memberCount: number
}
export interface CheckMembershipResponse {
  gatheringId: number
  userId: number
  joined: boolean
}
export interface CheckManagerResponse {
  gatheringId: number
  userId: number
  manager: boolean
  role: MemberRole
}

// 가입 신청
export interface CreateApplicationResponse {
  applicationId: number
  gatheringId: number
  gatheringName: string
  status: ApplicationStatus
  createdAt: LocalDateTime
}
export interface MyApplicationResponse {
  applicationId: number
  gatheringId: number
  gatheringName: string
  status: ApplicationStatus
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
}
export interface GatheringApplicationResponse {
  applicationId: number
  userId: number
  username: string
  status: ApplicationStatus
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
}
export interface CancelApplicationResponse {
  applicationId: number
  gatheringId: number
  status: ApplicationStatus
  updatedAt: LocalDateTime
}
export interface ProcessApplicationResponse {
  applicationId: number
  gatheringId: number
  userId: number
  status: ApplicationStatus
  updatedAt: LocalDateTime
}

// 모임 회원 관리
export interface LeaveGatheringResponse {
  gatheringId: number
  userId: number
  message: string
  leftAt: LocalDateTime
}
export interface KickMemberResponse {
  gatheringId: number
  userId: number
  username: string
}
export interface TransferManagerResponse {
  gatheringId: number
  previousManagerId: number
  newManagerId: number
  newManagerName: string
  transferredAt: LocalDateTime
}

// 문서
export interface DocumentCategoryResponse {
  categoryId: number
  key: string
  label: string
}
export interface DocumentSummaryResponse {
  documentId: number
  title: string
  writerId: number
  writerName: string
  views: number
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
}
export interface DocumentDetailResponse {
  documentId: number
  categoryList: DocumentCategoryResponse[]
  writerId: number
  writerName: string
  gatheringId: number
  gatheringName: string
  title: string
  content: string
  views: number
  isDeleted: boolean
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
}
export interface MyDocumentResponse {
  documentId: number
  gatheringId: number
  gatheringName: string
  title: string
  views: number
  isDeleted: boolean
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
}
export interface CreateDocumentRequest {
  gatheringId: number
  title: string
  content: string
  categoryIds: number[]
}
export interface UpdateDocumentRequest {
  title: string
  content: string
  categoryIds: number[]
}
export interface CreateDocumentResponse {
  documentId: number
  gatheringId: number
  title: string
  categories: string[]
  createdAt: LocalDateTime
}

// 채팅
export interface ChatRoomResponse {
  roomId: number
  gatheringId: number
  createdAt: LocalDateTime
  updatedAt: LocalDateTime
}
export interface ChatMessageResponse {
  messageId: number
  senderId: number
  senderName: string
  content: string
  createdAt: LocalDateTime
}
// STOMP 구독으로 받는 메시지(CreateChatMessageResponse)
export interface ChatSocketMessage {
  messageId: number
  roomId: number
  senderId: number
  senderName: string
  content: string
  createdAt: LocalDateTime
  updatedAt: LocalDateTime | null
}
