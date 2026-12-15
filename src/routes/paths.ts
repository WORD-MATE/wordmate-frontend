export const paths = {
  login: '/login',
  signUpTerms: '/sign-up/terms',
  maintenance: '/maintenance',
  authCallback: '/auth/callback',
  home: '/',
  wordPacks: '/word-packs',
  wordPackDetail: '/word-packs/:packId',
  studySettings: '/word-packs/:packId/study',
  flashcardStudy: '/word-packs/:packId/study/flashcards',
  multipleChoiceStudy: '/word-packs/:packId/study/multiple-choice',
  typingStudy: '/word-packs/:packId/study/typing',
  battle: '/battle',
  battleCreateRoom: '/battle/rooms/new',
  battleWaitingRoom: '/battle/rooms/:roomId',
  battleLive: '/battle/rooms/:roomId/live',
  battleResult: '/battle/rooms/:roomId/result',
  battleSolo: '/battle/solo/:mode',
  ranking: '/ranking',
  wrongNotes: '/wrong-notes',
  todaySentence: '/today-sentence',
  todaySentenceQuiz: '/today-sentence/quiz',
  studyLog: '/study-log',
  studyLogSession: '/study-log/:sessionId',
  myPage: '/my-page',
  badges: '/my-page/badges',
  friends: '/my-page/friends',
  friendProfile: '/my-page/friends/:friendId',
  achievements: '/my-page/achievements',
  xpHistory: '/my-page/xp-history',
  loginDevices: '/my-page/devices',
  notices: '/my-page/notices',
  noticeDetail: '/my-page/notices/:noticeId',
  support: '/my-page/support',
  terms: '/my-page/terms',
  admin: '/admin',
  adminUsers: '/admin/users',
  adminUserDetail: '/admin/users/:userId',
  adminReports: '/admin/reports',
  adminInquiries: '/admin/inquiries',
  adminMorning: '/admin/morning',
  adminForbiddenWords: '/admin/forbidden-words',
  adminNotices: '/admin/notices',
  adminSeasons: '/admin/seasons',
  adminSystem: '/admin/system',
} as const

export const wordPackDetailPath = (packId: string) => `/word-packs/${packId}`

export const studySettingsPath = (packId: string) => `/word-packs/${packId}/study`

export const flashcardStudyPath = (packId: string) => `/word-packs/${packId}/study/flashcards`

export const multipleChoiceStudyPath = (packId: string) =>
  `/word-packs/${packId}/study/multiple-choice`

export const typingStudyPath = (packId: string) => `/word-packs/${packId}/study/typing`

export const battleWaitingRoomPath = (roomId: string) => `/battle/rooms/${roomId}`

export const battleLivePath = (roomId: string) => `/battle/rooms/${roomId}/live`

export const battleResultPath = (roomId: string) => `/battle/rooms/${roomId}/result`

export const battleSoloPath = (mode: 'practice' | 'challenge') => `/battle/solo/${mode}`

export const studyLogSessionPath = (sessionId: string) => `/study-log/${sessionId}`

export const noticeDetailPath = (noticeId: string) => `/my-page/notices/${noticeId}`

export const friendProfilePath = (friendId: string) => `/my-page/friends/${friendId}`

export const adminUserDetailPath = (userId: string) => `/admin/users/${userId}`
