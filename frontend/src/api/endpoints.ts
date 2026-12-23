import { request } from './http'
import type {
  ApplicationStatus,
  AuthResponse,
  CancelApplicationResponse,
  ChatMessageResponse,
  ChatRoomResponse,
  CheckManagerResponse,
  CheckMembershipResponse,
  CreateApplicationResponse,
  CreateDocumentRequest,
  CreateDocumentResponse,
  CreateGatheringRequest,
  DocumentCategoryResponse,
  DocumentDetailResponse,
  DocumentSummaryResponse,
  GatheringApplicationResponse,
  GatheringCategoryResponse,
  GatheringDetailResponse,
  GatheringMemberCountResponse,
  GatheringMemberResponse,
  GatheringSummaryResponse,
  KickMemberResponse,
  LeaveGatheringResponse,
  LoginRequest,
  MemberRole,
  MyApplicationResponse,
  MyDocumentResponse,
  MyGatheringResponse,
  PageResponse,
  ProcessApplicationResponse,
  SignUpRequest,
  TransferManagerResponse,
  UpdateDocumentRequest,
  UpdateGatheringRequest,
  UpdateProfileRequest,
  UserProfileResponse,
} from './types'

export const authApi = {
  login: (body: LoginRequest) => request<AuthResponse>('POST', '/api/auth/login', { body }),
  signup: (body: SignUpRequest) => request<AuthResponse>('POST', '/api/auth/signup', { body }),
}

export const userApi = {
  me: () => request<UserProfileResponse>('GET', '/api/user/me'),
  get: (userId: number) => request<UserProfileResponse>('GET', `/api/user/${userId}`),
  update: (body: UpdateProfileRequest) =>
    request<UserProfileResponse>('PUT', '/api/user/me', { body }),
}

export const gatheringApi = {
  list: (page: number) =>
    request<PageResponse<GatheringSummaryResponse>>('GET', '/api/gathering', { query: { page } }),
  search: (keyword: string, page: number) =>
    request<PageResponse<GatheringSummaryResponse>>('GET', '/api/gathering/search', {
      query: { keyword, page },
    }),
  byCategory: (categoryId: number, page: number) =>
    request<PageResponse<GatheringSummaryResponse>>('GET', `/api/gathering/category/${categoryId}`, {
      query: { page },
    }),
  categories: () => request<GatheringCategoryResponse[]>('GET', '/api/gathering/category'),
  detail: (gatheringId: number) =>
    request<GatheringDetailResponse>('GET', `/api/gathering/${gatheringId}`),
  create: (body: CreateGatheringRequest) =>
    request<{ gatheringId: number; gatheringName: string }>('POST', '/api/gathering', { body }),
  update: (gatheringId: number, body: UpdateGatheringRequest) =>
    request<GatheringDetailResponse>('PUT', `/api/gathering/${gatheringId}`, { body }),
  remove: (gatheringId: number) => request<void>('DELETE', `/api/gathering/${gatheringId}`),
  mine: (page: number) =>
    request<PageResponse<MyGatheringResponse>>('GET', '/api/gathering/my', { query: { page } }),
  applications: (gatheringId: number, page: number, status?: ApplicationStatus) =>
    request<PageResponse<GatheringApplicationResponse>>(
      'GET',
      `/api/gathering/application/${gatheringId}`,
      { query: { page, status } },
    ),
  members: (gatheringId: number, page: number, role?: MemberRole) =>
    request<PageResponse<GatheringMemberResponse>>('GET', `/api/gathering/${gatheringId}/members`, {
      query: { page, role },
    }),
  memberCount: (gatheringId: number) =>
    request<GatheringMemberCountResponse>('GET', `/api/gathering/${gatheringId}/members/count`),
  checkMembership: (gatheringId: number) =>
    request<CheckMembershipResponse>('GET', `/api/gathering/${gatheringId}/members/me`),
  checkManager: (gatheringId: number) =>
    request<CheckManagerResponse>('GET', `/api/gathering/${gatheringId}/members/me/manager`),
  leave: (gatheringId: number) =>
    request<LeaveGatheringResponse>('DELETE', `/api/gathering/${gatheringId}/members/leave`),
  kick: (gatheringId: number, userId: number) =>
    request<KickMemberResponse>('DELETE', `/api/gathering/${gatheringId}/members/${userId}`),
  transferManager: (gatheringId: number, userId: number) =>
    request<TransferManagerResponse>('PATCH', `/api/gathering/${gatheringId}/manager/${userId}`),
}

export const applicationApi = {
  apply: (gatheringId: number) =>
    request<CreateApplicationResponse>('POST', '/api/application', { body: { gatheringId } }),
  mine: (page: number) =>
    request<PageResponse<MyApplicationResponse>>('GET', '/api/application/my', { query: { page } }),
  cancel: (applicationId: number) =>
    request<CancelApplicationResponse>('PATCH', `/api/application/${applicationId}/cancel`),
  revert: (applicationId: number) =>
    request<CancelApplicationResponse>('PATCH', `/api/application/${applicationId}/revert`),
  approve: (applicationId: number) =>
    request<ProcessApplicationResponse>('POST', `/api/application/${applicationId}/approve`),
  reject: (applicationId: number) =>
    request<ProcessApplicationResponse>('POST', `/api/application/${applicationId}/reject`),
}

export const documentApi = {
  categories: () => request<DocumentCategoryResponse[]>('GET', '/api/document/category'),
  list: (gatheringId: number, page: number) =>
    request<PageResponse<DocumentSummaryResponse>>('GET', `/api/gathering/${gatheringId}/document`, {
      query: { page },
    }),
  search: (gatheringId: number, keyword: string, page: number) =>
    request<PageResponse<DocumentSummaryResponse>>(
      'GET',
      `/api/gathering/${gatheringId}/document/search`,
      { query: { keyword, page } },
    ),
  byCategory: (gatheringId: number, categoryId: number, page: number) =>
    request<PageResponse<DocumentSummaryResponse>>(
      'GET',
      `/api/gathering/${gatheringId}/document/category/${categoryId}`,
      { query: { page } },
    ),
  detail: (documentId: number) =>
    request<DocumentDetailResponse>('GET', `/api/document/${documentId}`),
  create: (body: CreateDocumentRequest) =>
    request<CreateDocumentResponse>('POST', '/api/document', { body }),
  update: (documentId: number, body: UpdateDocumentRequest) =>
    request<{ documentId: number }>('PUT', `/api/document/${documentId}`, { body }),
  remove: (documentId: number) => request<void>('DELETE', `/api/document/${documentId}`),
  mine: (page: number) =>
    request<PageResponse<MyDocumentResponse>>('GET', '/api/document/my', { query: { page } }),
}

export const chatApi = {
  room: (roomId: number) => request<ChatRoomResponse>('GET', `/api/chat/room/${roomId}`),
  messages: (roomId: number, page: number) =>
    request<PageResponse<ChatMessageResponse>>('GET', `/api/chat/room/${roomId}/messages`, {
      query: { page },
    }),
}
