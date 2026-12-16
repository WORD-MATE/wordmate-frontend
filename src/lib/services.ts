import { api } from '@/lib/api'
import type {
  Agreement,
  AppStatus,
  Badge,
  BattleResult,
  BattleRoom,
  CalendarStats,
  ChallengeToday,
  CompleteResult,
  DeviceSummary,
  Faq,
  Friend,
  FriendRequest,
  HomeData,
  InquiryDetail,
  InquiryListItem,
  LoginResponse,
  Me,
  MissionList,
  MorningSentence,
  MyRanking,
  NoticeDetail,
  NoticeListItem,
  Notification,
  PackCategory,
  PackDetail,
  PackSummary,
  Paginated,
  PolicyDetail,
  RankingPage,
  RealtimeTicket,
  RecordDetail,
  RecordSummary,
  StreakStats,
  StudySession,
  SummaryStats,
  TokenResponse,
  UserSummary,
  WordSummary,
  WrongNote,
  XpHistoryItem,
} from '@/lib/types'

// Auth
export const authApi = {
  loginDatagsm: (code: string) =>
    api.post<LoginResponse>('/auth/datagsm', { code }).then((r) => r.data),
  refresh: (refreshToken: string) =>
    api.post<TokenResponse>('/auth/refresh', { refreshToken }).then((r) => r.data),
  logout: () => api.post('/auth/logout'),
}

// App
export const appApi = {
  status: () => api.get<AppStatus>('/app/status').then((r) => r.data),
}

// Users
export const usersApi = {
  me: () => api.get<Me>('/users/me').then((r) => r.data),
  deleteMe: () => api.delete('/users/me', { params: { confirm: true } }),
  agreements: () => api.get<Agreement[]>('/users/me/agreements').then((r) => r.data),
  agreeAll: (types: string[]) => api.post('/users/me/agreements', { types }),
  updateProfile: (data: {
    name?: string
    avatarId?: string
    representativeBadgeId?: string | null
  }) => api.patch<Me>('/users/me/profile', data).then((r) => r.data),
  updatePrivacy: (data: { rankingPublic?: boolean }) =>
    api.patch<Me>('/users/me/privacy', data).then((r) => r.data),
  xpHistory: (cursor?: string) =>
    api
      .get<Paginated<XpHistoryItem>>('/users/me/xp-history', { params: { cursor } })
      .then((r) => r.data),
  avatars: () => api.get<{ avatarId: string; url: string }[]>('/users/avatars').then((r) => r.data),
  search: (query: string) =>
    api.get<Paginated<UserSummary>>('/users/search', { params: { q: query } }).then((r) => r.data),
  getUser: (userId: string) => api.get<UserSummary>(`/users/${userId}`).then((r) => r.data),
}

// Home
export const homeApi = {
  get: () => api.get<HomeData>('/home').then((r) => r.data),
}

// Packs
export const packsApi = {
  categories: () => api.get<PackCategory[]>('/packs/categories').then((r) => r.data),
  list: (params?: { type?: string; categoryId?: string; cursor?: string }) =>
    api.get<Paginated<PackSummary>>('/packs', { params }).then((r) => r.data),
  get: (packId: string) => api.get<PackDetail>(`/packs/${packId}`).then((r) => r.data),
  create: (data: { name: string; description?: string }) =>
    api.post<PackDetail>('/packs', data).then((r) => r.data),
  update: (packId: string, data: { name?: string; description?: string }) =>
    api.patch<PackDetail>(`/packs/${packId}`, data).then((r) => r.data),
  delete: (packId: string) => api.delete(`/packs/${packId}`),
  share: (packId: string) =>
    api.post<{ shareCode: string }>(`/packs/${packId}/share`).then((r) => r.data),
  unshare: (packId: string) => api.delete(`/packs/${packId}/share`),
  getShared: (shareCode: string) =>
    api.get<PackDetail>(`/packs/shared/${shareCode}`).then((r) => r.data),
  copyShared: (shareCode: string) =>
    api.post<PackDetail>(`/packs/shared/${shareCode}/copy`).then((r) => r.data),
}

// Words
export const wordsApi = {
  list: (packId: string, cursor?: string) =>
    api
      .get<Paginated<WordSummary>>(`/packs/${packId}/words`, { params: { cursor } })
      .then((r) => r.data),
  add: (packId: string, words: { english: string; korean: string }[]) =>
    api.post(`/packs/${packId}/words`, { words }).then((r) => r.data),
  parse: (packId: string, text: string) =>
    api.post(`/packs/${packId}/words/parse`, { text }).then((r) => r.data),
  importFile: (packId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api
      .post(`/packs/${packId}/words/import`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data)
  },
  update: (packId: string, wordId: string, data: { english?: string; korean?: string }) =>
    api.patch(`/packs/${packId}/words/${wordId}`, data).then((r) => r.data),
  delete: (packId: string, wordId: string) => api.delete(`/packs/${packId}/words/${wordId}`),
  search: (query: string) =>
    api.get<Paginated<WordSummary>>('/words/search', { params: { q: query } }).then((r) => r.data),
  favorites: (cursor?: string) =>
    api.get<Paginated<WordSummary>>('/words/favorites', { params: { cursor } }).then((r) => r.data),
  setFavorite: (wordId: string) => api.put(`/words/${wordId}/favorite`),
  removeFavorite: (wordId: string) => api.delete(`/words/${wordId}/favorite`),
}

// Ranking
export const rankingApi = {
  list: (params?: { scope?: string; period?: string; cursor?: string }) =>
    api.get<RankingPage>('/ranking', { params }).then((r) => r.data),
  me: (params?: { scope?: string; period?: string }) =>
    api.get<MyRanking>('/ranking/me', { params }).then((r) => r.data),
}

// Morning
export const morningApi = {
  today: () => api.get<MorningSentence>('/morning/today').then((r) => r.data),
  get: (date: string) => api.get<MorningSentence>(`/morning/${date}`).then((r) => r.data),
  list: (cursor?: string) =>
    api
      .get<Paginated<{ date: string; sentence: string; completed: boolean }>>('/morning', {
        params: { cursor },
      })
      .then((r) => r.data),
  completeQuiz: (date: string, answers: number[]) =>
    api.post(`/morning/${date}/quiz/complete`, { answers }).then((r) => r.data),
  saveWords: (date: string, indices: number[]) =>
    api.post(`/morning/${date}/save-words`, { indices }).then((r) => r.data),
}

// Study
export const studyApi = {
  start: (data: {
    source: string
    packId: string
    mode: string
    direction?: string
    questionCount?: number
    shuffle?: boolean
  }) => api.post<StudySession>('/study/sessions', data).then((r) => r.data),
  current: () => api.get<StudySession>('/study/sessions/current').then((r) => r.data),
  get: (sessionId: string) =>
    api.get<StudySession>(`/study/sessions/${sessionId}`).then((r) => r.data),
  answer: (sessionId: string, data: { index: number; answer: string }) =>
    api.post(`/study/sessions/${sessionId}/answers`, data).then((r) => r.data),
  complete: (sessionId: string, reason?: string) =>
    api
      .post<CompleteResult>(`/study/sessions/${sessionId}/complete`, { reason })
      .then((r) => r.data),
  abandon: (sessionId: string) => api.delete(`/study/sessions/${sessionId}`),
  review: () => api.get<WordSummary[]>('/study/review').then((r) => r.data),
}

// Wrong Notes
export const wrongNotesApi = {
  list: (cursor?: string) =>
    api.get<Paginated<WrongNote>>('/wrong-notes', { params: { cursor } }).then((r) => r.data),
  deleteMany: (wordIds: string[]) => api.post('/wrong-notes/delete', { wordIds }),
  graduate: (wordIds: string[]) => api.post('/wrong-notes/graduate', { wordIds }),
}

// Missions
export const missionsApi = {
  list: () => api.get<MissionList>('/missions').then((r) => r.data),
  claim: (missionId: string) =>
    api.post<{ xp: number }>(`/missions/${missionId}/claim`).then((r) => r.data),
}

// Stats
export const statsApi = {
  streak: () => api.get<StreakStats>('/stats/streak').then((r) => r.data),
  calendar: (month: string) =>
    api.get<CalendarStats>('/stats/calendar', { params: { month } }).then((r) => r.data),
  summary: (period?: string) =>
    api.get<SummaryStats>('/stats/summary', { params: { period } }).then((r) => r.data),
}

// Records
export const recordsApi = {
  list: (cursor?: string) =>
    api.get<Paginated<RecordSummary>>('/records', { params: { cursor } }).then((r) => r.data),
  get: (recordId: string) => api.get<RecordDetail>(`/records/${recordId}`).then((r) => r.data),
}

// Battles
export const battlesApi = {
  createRoom: (data: {
    packId: string
    questionType: string
    questionCount: number
    timeLimitSec: number
    maxParticipants: number
  }) => api.post<BattleRoom>('/battles/rooms', data).then((r) => r.data),
  getRoom: (inviteCode: string) =>
    api.get<BattleRoom>(`/battles/rooms/${inviteCode}`).then((r) => r.data),
  joinRoom: (inviteCode: string) =>
    api.post<BattleRoom>(`/battles/rooms/${inviteCode}/join`).then((r) => r.data),
  matchmaking: () => api.post<{ ticketId: string }>('/battles/matchmaking').then((r) => r.data),
  cancelMatchmaking: () => api.delete('/battles/matchmaking'),
  result: (battleId: string) =>
    api.get<BattleResult>(`/battles/${battleId}/result`).then((r) => r.data),
  rematch: (battleId: string) =>
    api.post<BattleRoom>(`/battles/${battleId}/rematch`).then((r) => r.data),
  history: (cursor?: string) =>
    api
      .get<{ items: BattleResult[]; nextCursor: string | null; summary: Record<string, number> }>(
        '/battles/history',
        { params: { cursor } },
      )
      .then((r) => r.data),
  classRoom: (
    classId: string,
    data: {
      packId: string
      questionType: string
      questionCount: number
      timeLimitSec: number
      maxParticipants: number
    },
  ) => api.post<BattleRoom>(`/classes/${classId}/rooms`, data).then((r) => r.data),
}

// Friends
export const friendsApi = {
  list: () => api.get<Friend[]>('/friends').then((r) => r.data),
  requests: () => api.get<FriendRequest[]>('/friends/requests').then((r) => r.data),
  sendRequest: (userId: string) =>
    api.post<{ requestId: string }>('/friends/requests', { userId }).then((r) => r.data),
  acceptRequest: (requestId: string) => api.post(`/friends/requests/${requestId}/accept`),
  declineRequest: (requestId: string) => api.delete(`/friends/requests/${requestId}`),
  remove: (userId: string) => api.delete(`/friends/${userId}`),
}

// Badges
export const badgesApi = {
  list: () => api.get<Badge[]>('/badges').then((r) => r.data),
}

// Notifications
export const notificationsApi = {
  list: (cursor?: string) =>
    api.get<Paginated<Notification>>('/notifications', { params: { cursor } }).then((r) => r.data),
  unreadCount: () => api.get<{ count: number }>('/notifications/unread-count').then((r) => r.data),
  markRead: (notificationId: string) => api.patch(`/notifications/${notificationId}/read`),
  markAllRead: () => api.patch('/notifications/read-all'),
  settings: () => api.get('/notifications/settings').then((r) => r.data),
  updateSettings: (data: Record<string, boolean>) => api.put('/notifications/settings', data),
}

// Devices
export const devicesApi = {
  list: () => api.get<DeviceSummary[]>('/devices').then((r) => r.data),
  register: (data: { platform: string; deviceName: string; pushToken?: string }) =>
    api.post('/devices', data).then((r) => r.data),
  delete: (deviceId: string) => api.delete(`/devices/${deviceId}`),
}

// Support
export const supportApi = {
  notices: (cursor?: string) =>
    api.get<Paginated<NoticeListItem>>('/notices', { params: { cursor } }).then((r) => r.data),
  notice: (noticeId: string) =>
    api.get<NoticeDetail>(`/notices/${encodeURIComponent(noticeId)}`).then((r) => r.data),
  faqs: () => api.get<Faq[]>('/faqs').then((r) => r.data),
  inquiries: (cursor?: string) =>
    api.get<Paginated<InquiryListItem>>('/inquiries', { params: { cursor } }).then((r) => r.data),
  inquiry: (inquiryId: string) =>
    api.get<InquiryDetail>(`/inquiries/${inquiryId}`).then((r) => r.data),
  createInquiry: (data: FormData) =>
    api
      .post('/inquiries', data, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data),
}

// Policies
export const policiesApi = {
  get: (type: string) => api.get<PolicyDetail>(`/policies/${type}`).then((r) => r.data),
}

// Classes
export const classesApi = {
  list: () =>
    api.get<{ classId: string; grade: number; classNo: number }[]>('/classes').then((r) => r.data),
  students: (classId: string) =>
    api.get<UserSummary[]>(`/classes/${classId}/students`).then((r) => r.data),
  dashboard: (classId: string) => api.get(`/classes/${classId}/dashboard`).then((r) => r.data),
}

// Challenges
export const challengesApi = {
  today: () => api.get<ChallengeToday>('/challenges/today').then((r) => r.data),
  attempt: () => api.post('/challenges/today/attempt').then((r) => r.data),
  complete: (attemptId: string) =>
    api.post(`/challenges/today/attempt/${attemptId}/complete`).then((r) => r.data),
}

// Realtime
export const realtimeApi = {
  ticket: () => api.post<RealtimeTicket>('/realtime/ticket').then((r) => r.data),
}

// Reports
export const reportsApi = {
  create: (data: { targetType: string; targetId: string; reason: string; detail?: string }) =>
    api.post('/reports', data),
}
