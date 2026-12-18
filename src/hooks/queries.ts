import { useMutation, useQuery, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import {
  appApi,
  badgesApi,
  battlesApi,
  challengesApi,
  devicesApi,
  friendsApi,
  homeApi,
  missionsApi,
  morningApi,
  notificationsApi,
  packsApi,
  policiesApi,
  rankingApi,
  recordsApi,
  statsApi,
  studyApi,
  supportApi,
  usersApi,
  wordsApi,
  wrongNotesApi,
} from '@/lib/services'

// Keys
export const qk = {
  me: ['me'] as const,
  home: ['home'] as const,
  appStatus: ['appStatus'] as const,
  packs: (params?: Record<string, string | undefined>) => ['packs', params] as const,
  packCategories: ['packCategories'] as const,
  packDetail: (packId: string) => ['packs', packId] as const,
  words: (packId: string) => ['words', packId] as const,
  ranking: (scope?: string, period?: string) => ['ranking', scope, period] as const,
  myRanking: (scope?: string, period?: string) => ['myRanking', scope, period] as const,
  morningToday: ['morningToday'] as const,
  morning: (date: string) => ['morning', date] as const,
  morningList: ['morningList'] as const,
  studySession: (sessionId: string) => ['study', sessionId] as const,
  currentStudy: ['study', 'current'] as const,
  wrongNotes: ['wrongNotes'] as const,
  missions: ['missions'] as const,
  streak: ['streak'] as const,
  calendar: (month: string) => ['calendar', month] as const,
  summary: (period?: string) => ['summary', period] as const,
  records: ['records'] as const,
  recordDetail: (id: string) => ['records', id] as const,
  badges: ['badges'] as const,
  friends: ['friends'] as const,
  friendRequests: ['friendRequests'] as const,
  notifications: ['notifications'] as const,
  unreadCount: ['unreadCount'] as const,
  devices: ['devices'] as const,
  notices: ['notices'] as const,
  noticeDetail: (id: string) => ['notices', id] as const,
  faqs: ['faqs'] as const,
  inquiries: ['inquiries'] as const,
  xpHistory: ['xpHistory'] as const,
  challengeToday: ['challengeToday'] as const,
  avatars: ['avatars'] as const,
  policy: (type: string) => ['policy', type] as const,
  agreements: ['agreements'] as const,
  battleHistory: ['battleHistory'] as const,
  battleResult: (id: string) => ['battleResult', id] as const,
}

// App
export function useAppStatus() {
  return useQuery({ queryKey: qk.appStatus, queryFn: appApi.status, staleTime: 60_000 })
}

// User
export function useMe() {
  return useQuery({ queryKey: qk.me, queryFn: usersApi.me, staleTime: 300_000 })
}

export function useAvatars() {
  return useQuery({ queryKey: qk.avatars, queryFn: usersApi.avatars })
}

export function useAgreements() {
  return useQuery({ queryKey: qk.agreements, queryFn: usersApi.agreements })
}

export function useUpdateProfile() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.updateProfile,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.me }),
  })
}

export function useUpdatePrivacy() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: usersApi.updatePrivacy,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.me }),
  })
}

export function useXpHistory() {
  return useInfiniteQuery({
    queryKey: qk.xpHistory,
    queryFn: ({ pageParam }) => usersApi.xpHistory(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

// Home
export function useHome() {
  return useQuery({ queryKey: qk.home, queryFn: homeApi.get, staleTime: 30_000 })
}

// Packs
export function usePackCategories() {
  return useQuery({ queryKey: qk.packCategories, queryFn: packsApi.categories, staleTime: 600_000 })
}

export function usePacks(params?: { type?: string; categoryId?: string }) {
  return useInfiniteQuery({
    queryKey: qk.packs(params),
    queryFn: ({ pageParam }) => packsApi.list({ ...params, cursor: pageParam }),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function usePackDetail(packId: string) {
  return useQuery({
    queryKey: qk.packDetail(packId),
    queryFn: () => packsApi.get(packId),
    enabled: !!packId,
  })
}

export function useCreatePack() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: packsApi.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['packs'] }),
  })
}

export function useDeletePack() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: packsApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['packs'] }),
  })
}

// Words
export function useWords(packId: string) {
  return useInfiniteQuery({
    queryKey: qk.words(packId),
    queryFn: ({ pageParam }) => wordsApi.list(packId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: !!packId,
  })
}

export function useToggleFavorite() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ wordId, favorite }: { wordId: string; favorite: boolean }) =>
      favorite ? wordsApi.setFavorite(wordId) : wordsApi.removeFavorite(wordId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['words'] })
    },
  })
}

// Ranking
export function useRanking(scope?: string, period?: string) {
  return useQuery({
    queryKey: qk.ranking(scope, period),
    queryFn: () => rankingApi.list({ scope, period }),
    staleTime: 60_000,
  })
}

export function useMyRanking(scope?: string, period?: string) {
  return useQuery({
    queryKey: qk.myRanking(scope, period),
    queryFn: () => rankingApi.me({ scope, period }),
    staleTime: 60_000,
  })
}

// Morning
export function useMorningToday() {
  return useQuery({ queryKey: qk.morningToday, queryFn: morningApi.today, staleTime: 60_000 })
}

export function useMorning(date: string) {
  return useQuery({
    queryKey: qk.morning(date),
    queryFn: () => morningApi.get(date),
    enabled: !!date,
  })
}

export function useMorningList() {
  return useInfiniteQuery({
    queryKey: qk.morningList,
    queryFn: ({ pageParam }) => morningApi.list(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useCompleteMorningQuiz() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ date, answers }: { date: string; answers: number[] }) =>
      morningApi.completeQuiz(date, answers),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.morningToday })
      qc.invalidateQueries({ queryKey: qk.home })
    },
  })
}

export function useSaveMorningWords() {
  return useMutation({
    mutationFn: (date: string) => morningApi.saveWords(date, []),
  })
}

// Study
export function useStartStudy() {
  return useMutation({ mutationFn: studyApi.start })
}

export function useCurrentStudy() {
  return useQuery({ queryKey: qk.currentStudy, queryFn: studyApi.current, retry: false })
}

export function useStudySession(sessionId: string) {
  return useQuery({
    queryKey: qk.studySession(sessionId),
    queryFn: () => studyApi.get(sessionId),
    enabled: !!sessionId,
  })
}

export function useSubmitAnswer() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ sessionId, ...data }: { sessionId: string; index: number; answer: string }) =>
      studyApi.answer(sessionId, data),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: qk.studySession(vars.sessionId) })
    },
  })
}

export function useCompleteStudy() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ sessionId, reason }: { sessionId: string; reason?: string }) =>
      studyApi.complete(sessionId, reason),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.home })
      qc.invalidateQueries({ queryKey: ['packs'] })
      qc.invalidateQueries({ queryKey: qk.streak })
    },
  })
}

// Wrong Notes
export function useWrongNotes() {
  return useInfiniteQuery({
    queryKey: qk.wrongNotes,
    queryFn: ({ pageParam }) => wrongNotesApi.list(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useDeleteWrongNotes() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: wrongNotesApi.deleteMany,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.wrongNotes }),
  })
}

export function useGraduateWrongNotes() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: wrongNotesApi.graduate,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.wrongNotes }),
  })
}

// Missions
export function useMissions() {
  return useQuery({ queryKey: qk.missions, queryFn: missionsApi.list, staleTime: 60_000 })
}

export function useClaimMission() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: missionsApi.claim,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.missions })
      qc.invalidateQueries({ queryKey: qk.me })
      qc.invalidateQueries({ queryKey: qk.home })
    },
  })
}

// Stats
export function useStreak() {
  return useQuery({ queryKey: qk.streak, queryFn: statsApi.streak, staleTime: 60_000 })
}

export function useCalendar(month: string) {
  return useQuery({
    queryKey: qk.calendar(month),
    queryFn: () => statsApi.calendar(month),
    enabled: !!month,
  })
}

export function useSummary(period?: string) {
  return useQuery({
    queryKey: qk.summary(period),
    queryFn: () => statsApi.summary(period),
  })
}

// Records
export function useRecords() {
  return useInfiniteQuery({
    queryKey: qk.records,
    queryFn: ({ pageParam }) => recordsApi.list(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useRecordDetail(recordId: string) {
  return useQuery({
    queryKey: qk.recordDetail(recordId),
    queryFn: () => recordsApi.get(recordId),
    enabled: !!recordId,
  })
}

// Battles
export function useCreateRoom() {
  return useMutation({ mutationFn: battlesApi.createRoom })
}

export function useBattleResult(battleId: string) {
  return useQuery({
    queryKey: qk.battleResult(battleId),
    queryFn: () => battlesApi.result(battleId),
    enabled: !!battleId,
  })
}

export function useBattleHistory() {
  return useInfiniteQuery({
    queryKey: qk.battleHistory,
    queryFn: ({ pageParam }) => battlesApi.history(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

// Friends
export function useFriends() {
  return useQuery({ queryKey: qk.friends, queryFn: friendsApi.list })
}

export function useFriendRequests() {
  return useQuery({ queryKey: qk.friendRequests, queryFn: friendsApi.requests })
}

export function useSendFriendRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: friendsApi.sendRequest,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.friendRequests }),
  })
}

export function useAcceptFriendRequest() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: friendsApi.acceptRequest,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.friends })
      qc.invalidateQueries({ queryKey: qk.friendRequests })
    },
  })
}

export function useRemoveFriend() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: friendsApi.remove,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.friends }),
  })
}

// Badges
export function useBadges() {
  return useQuery({ queryKey: qk.badges, queryFn: badgesApi.list })
}

// Notifications
export function useNotifications() {
  return useInfiniteQuery({
    queryKey: qk.notifications,
    queryFn: ({ pageParam }) => notificationsApi.list(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useUnreadCount() {
  return useQuery({
    queryKey: qk.unreadCount,
    queryFn: notificationsApi.unreadCount,
    refetchInterval: 30_000,
  })
}

export function useReadNotification() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: notificationsApi.markRead,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.notifications })
      qc.invalidateQueries({ queryKey: qk.unreadCount })
    },
  })
}

export function useReadAllNotifications() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: () => notificationsApi.markAllRead(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.notifications })
      qc.invalidateQueries({ queryKey: qk.unreadCount })
    },
  })
}

// Devices
export function useDevices() {
  return useQuery({ queryKey: qk.devices, queryFn: devicesApi.list })
}

export function useDeleteDevice() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: devicesApi.delete,
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.devices }),
  })
}

// Support
export function useNotices() {
  return useInfiniteQuery({
    queryKey: qk.notices,
    queryFn: ({ pageParam }) => supportApi.notices(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

export function useNoticeDetail(noticeId: string) {
  return useQuery({
    queryKey: qk.noticeDetail(noticeId),
    queryFn: () => supportApi.notice(noticeId),
    enabled: !!noticeId,
  })
}

export function useFaqs() {
  return useQuery({ queryKey: qk.faqs, queryFn: supportApi.faqs })
}

export function useInquiries() {
  return useInfiniteQuery({
    queryKey: qk.inquiries,
    queryFn: ({ pageParam }) => supportApi.inquiries(pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
  })
}

// Policy
export function usePolicy(type: string) {
  return useQuery({
    queryKey: qk.policy(type),
    queryFn: () => policiesApi.get(type),
    enabled: !!type,
  })
}

// Challenge
export function useChallengeToday() {
  return useQuery({ queryKey: qk.challengeToday, queryFn: challengesApi.today })
}
