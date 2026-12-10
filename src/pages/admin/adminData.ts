export const ADMIN_NOW = '2026-11-08T09:00:00Z'

export const LIMITS = {
  shortText: 100,
  word: 30,
  memo: 500,
  body: 2000,
  xpAbs: 10000,
} as const

export function relativeTime(iso: string, now: string = ADMIN_NOW) {
  const minutes = (Date.parse(now) - Date.parse(iso)) / 60000
  if (Number.isNaN(minutes)) return ''
  if (minutes < 60) return `${Math.max(1, Math.round(minutes))}분 전`
  if (minutes < 60 * 24) return `${Math.round(minutes / 60)}시간 전`
  return `${Math.round(minutes / 60 / 24)}일 전`
}

export const dotDate = (date: string) => date.replaceAll('-', '.')

export const shortDate = (date: string) => date.slice(5, 10).replace('-', '.')

export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'WITHDRAWN'

export const accountStatusLabel: Record<AccountStatus, string> = {
  ACTIVE: '정상',
  SUSPENDED: '이용 정지',
  WITHDRAWN: '탈퇴',
}

export type AdminUser = {
  userId: string
  name: string
  studentNumber: string | null
  grade: number | null
  classNo: number | null
  number: number | null
  role: 'STUDENT' | 'TEACHER'
  isAdmin: boolean
  status: AccountStatus
  joinedAt: string
  totalXp: number
  reports: number
  suspension?: { until: string; reason: string }
}

const student = (index: number): AdminUser => {
  const grade = (index % 3) + 1
  const classNo = (index % 4) + 1
  const number = (index % 18) + 1

  return {
    userId: `u${index + 1}`,
    name: '한국',
    studentNumber: `${grade}${classNo}${String(number).padStart(2, '0')}`,
    grade,
    classNo,
    number,
    role: 'STUDENT',
    isAdmin: false,
    status: index === 6 ? 'SUSPENDED' : index === 12 ? 'WITHDRAWN' : 'ACTIVE',
    joinedAt: `2026-0${(index % 8) + 2}-1${index % 9}`,
    totalXp: 4200 - index * 213,
    reports: index === 6 ? 3 : index === 9 ? 1 : 0,
    ...(index === 6 && { suspension: { until: '2026.11.15까지', reason: '부정 행위' } }),
  }
}

export const adminUsers: AdminUser[] = [
  ...Array.from({ length: 15 }, (_, index) => student(index)),

  {
    ...student(15),
    studentNumber: '2215',
    grade: 2,
    classNo: 2,
    number: 15,
    isAdmin: true,
  },
  {
    userId: 't-1',
    name: '한국',
    studentNumber: null,
    grade: null,
    classNo: null,
    number: null,
    role: 'TEACHER',
    isAdmin: false,
    status: 'ACTIVE',
    joinedAt: '2026-03-02',
    totalXp: 0,
    reports: 0,
  },
  {
    userId: 't-2',
    name: '한국',
    studentNumber: null,
    grade: null,
    classNo: null,
    number: null,
    role: 'TEACHER',
    isAdmin: true,
    status: 'ACTIVE',
    joinedAt: '2026-03-02',
    totalXp: 0,
    reports: 0,
  },
]

export const userAffiliation = (user: AdminUser) => {
  if (user.role === 'TEACHER') return '교사'
  const parts = [
    user.grade != null ? `${user.grade}학년` : null,
    user.classNo != null ? `${user.classNo}반` : null,
    user.number != null ? `${user.number}번` : null,
  ].filter((part): part is string => part !== null)
  return parts.length > 0 ? parts.join(' ') : '-'
}

export type SchoolClass = { classId: string; grade: number; classNo: number }

export const schoolClasses: SchoolClass[] = [1, 2, 3].flatMap((grade) =>
  [1, 2, 3, 4].map((classNo) => ({ classId: `c${grade}${classNo}`, grade, classNo })),
)

export const classLabel = (schoolClass: SchoolClass) =>
  `${schoolClass.grade}학년 ${schoolClass.classNo}반`

export const initialTeacherClassIds = ['c23', 'c24']

export type ReportStatus = 'RECEIVED' | 'IN_REVIEW' | 'RESOLVED'
export type ReportTargetType = 'USER' | 'PACK' | 'WORD'
export type ReportReason = 'INAPPROPRIATE_CONTENT' | 'OFFENSIVE_REACTION' | 'CHEATING' | 'OTHER'

export type ReportResult = 'DISMISSED' | 'WARNING' | 'SANCTIONED'
export type Sanction = 'WARNING' | 'XP_REVOKE' | 'SUSPEND' | 'BAN'

export type ReportResolution = {
  result: ReportResult
  sanction?: Sanction
  memo: string
  resolvedAt: string
}

export type Report = {
  reportGroupId: string
  targetType: ReportTargetType
  targetId: string
  targetName: string
  reason: ReportReason
  count: number
  status: ReportStatus
  receivedAt: string
  detail: string
  resolution?: ReportResolution
}

export const reports: Report[] = [
  {
    reportGroupId: 'rg1',
    targetType: 'USER',
    targetId: 'u7',
    targetName: '한국',
    reason: 'CHEATING',
    count: 3,
    status: 'RECEIVED',
    receivedAt: '2026-11-08T07:12:00Z',
    detail: '대결에서 모든 문제를 0.3초 안에 맞혀요.',
  },
  {
    reportGroupId: 'rg2',
    targetType: 'PACK',
    targetId: 'p12',
    targetName: '“ㅋㅋ 웃긴 단어” 단어팩',
    reason: 'INAPPROPRIATE_CONTENT',
    count: 1,
    status: 'IN_REVIEW',
    receivedAt: '2026-11-07T12:40:00Z',
    detail: '설명에 욕설이 있어요.',
  },
  {
    reportGroupId: 'rg3',
    targetType: 'USER',
    targetId: 'u4',
    targetName: '한국',
    reason: 'OFFENSIVE_REACTION',
    count: 1,
    status: 'RECEIVED',
    receivedAt: '2026-11-07T09:05:00Z',
    detail: '대결 중 계속 우는 이모티콘을 보내요.',
  },
  {
    reportGroupId: 'rg4',
    targetType: 'WORD',
    targetId: 'w31',
    targetName: 'abandon (중간고사 대비)',
    reason: 'OTHER',
    count: 2,
    status: 'RESOLVED',
    receivedAt: '2026-11-04T03:00:00Z',
    detail: '뜻이 틀렸어요.',
  },
]

export const reportTargetLabel: Record<ReportTargetType, string> = {
  USER: '사용자',
  PACK: '단어팩',
  WORD: '단어',
}

export const reportReasonLabel: Record<ReportReason, string> = {
  INAPPROPRIATE_CONTENT: '부적절한 내용',
  OFFENSIVE_REACTION: '불쾌한 리액션',
  CHEATING: '부정 행위',
  OTHER: '기타',
}

export const reportStatusLabel: Record<ReportStatus, string> = {
  RECEIVED: '접수',
  IN_REVIEW: '검토 중',
  RESOLVED: '처리 완료',
}

export type SuspiciousUser = {
  userId: string
  name: string
  reason: string
  score: number
  detectedAt: string
}

export const suspiciousUsers: SuspiciousUser[] = [
  {
    userId: 'u7',
    name: '한국',
    reason: '평균 정답 시간 0.4초 (기준 0.5초 미만)',
    score: 92,
    detectedAt: '2026-11-08',
  },
  {
    userId: 'u4',
    name: '한국',
    reason: '같은 상대와 하루 9회 대결',
    score: 71,
    detectedAt: '2026-11-07',
  },
  {
    userId: 'u11',
    name: '한국',
    reason: '1시간 동안 XP 480 적립',
    score: 64,
    detectedAt: '2026-11-06',
  },
]

export type MorningStatus = 'PENDING_REVIEW' | 'SCHEDULED' | 'PUBLISHED'

export type MorningContent = {
  morningId: string
  date: string
  english: string
  korean: string
  keywords: string[]
  blank?: string
  status: MorningStatus
}

export const morningContents: MorningContent[] = [
  {
    morningId: 'mc1',
    date: '2026-11-10',
    english: 'Progress, not perfection, is what matters.',
    korean: '완벽함이 아니라 나아가는 것이 중요하다.',
    keywords: ['progress', 'perfection', 'matter'],
    status: 'PENDING_REVIEW',
  },
  {
    morningId: 'mc2',
    date: '2026-11-09',
    english: 'Every word you learn opens a new door.',
    korean: '배우는 단어 하나하나가 새로운 문을 연다.',
    keywords: ['learn', 'open', 'door'],
    status: 'SCHEDULED',
  },
  {
    morningId: 'mc3',
    date: '2026-11-08',
    english: 'Small habits, repeated every day, quietly shape who we become.',
    korean: '매일 반복하는 작은 습관이 조용히 우리를 만든다.',
    keywords: ['habit', 'repeat', 'shape'],
    status: 'PUBLISHED',
  },
  {
    morningId: 'mc4',
    date: '2026-11-07',
    english: 'The best way to learn is to teach someone else.',
    korean: '가장 좋은 배움은 다른 사람을 가르치는 것이다.',
    keywords: ['learn', 'teach', 'someone'],
    status: 'PUBLISHED',
  },
]

export const morningStatusLabel: Record<MorningStatus, string> = {
  PENDING_REVIEW: '검수 대기',
  SCHEDULED: '게시 예약',
  PUBLISHED: '게시 완료',
}

export type SeasonStatus = 'CLOSED_PENDING' | 'CONFIRMED' | 'FAILED'

export type Season = {
  seasonId: string
  period: 'WEEKLY' | 'MONTHLY'
  label: string
  range: string
  status: SeasonStatus
  participants: number
  pendingReports: number
  suspicious: number
  confirmedAt?: string
  confirmedBy?: string
}

export const seasons: Season[] = [
  {
    seasonId: 's45',
    period: 'WEEKLY',
    label: '11월 1주차',
    range: '11.02 ~ 11.08',
    status: 'CLOSED_PENDING',
    participants: 312,
    pendingReports: 2,
    suspicious: 1,
  },
  {
    seasonId: 's44',
    period: 'WEEKLY',
    label: '10월 5주차',
    range: '10.26 ~ 11.01',
    status: 'CONFIRMED',
    participants: 298,
    pendingReports: 0,
    suspicious: 0,
    confirmedAt: '11.02 09:12',
    confirmedBy: '한국',
  },
  {
    seasonId: 'm10',
    period: 'MONTHLY',
    label: '10월',
    range: '10.01 ~ 10.31',
    status: 'FAILED',
    participants: 0,
    pendingReports: 0,
    suspicious: 0,
  },
  {
    seasonId: 's43',
    period: 'WEEKLY',
    label: '10월 4주차',
    range: '10.19 ~ 10.25',
    status: 'CONFIRMED',
    participants: 305,
    pendingReports: 0,
    suspicious: 0,
    confirmedAt: '10.26 09:30',
    confirmedBy: '한국',
  },
]

export const seasonStatusLabel: Record<SeasonStatus, string> = {
  CLOSED_PENDING: '확정 대기',
  CONFIRMED: '확정',
  FAILED: '마감 실패',
}

export const seasonPeriodLabel: Record<Season['period'], string> = {
  WEEKLY: '주간',
  MONTHLY: '월간',
}

export type SeasonRankEntry = {
  userId: string
  name: string
  xp: number
  suspicious?: boolean
}

export const seasonTopRanking: SeasonRankEntry[] = [
  { userId: 'u1', name: '한국', xp: 4210 },
  { userId: 'u2', name: '한국', xp: 3980 },
  { userId: 'u8', name: '한국', xp: 3875, suspicious: true },
  { userId: 'u3', name: '한국', xp: 3620 },
  { userId: 'u5', name: '한국', xp: 3410 },
  { userId: 'u6', name: '한국', xp: 3290 },
  { userId: 'u9', name: '한국', xp: 3105 },
  { userId: 'u10', name: '한국', xp: 2980 },
  { userId: 'u12', name: '한국', xp: 2840 },
  { userId: 'u13', name: '한국', xp: 2705 },
]

export type ForbiddenWordType = 'FORBIDDEN' | 'ALLOWED'

export type ForbiddenWord = {
  wordId: string
  word: string
  type: ForbiddenWordType
  updatedAt: string
}

export const forbiddenWords: ForbiddenWord[] = [
  { wordId: 'f1', word: '시발', type: 'FORBIDDEN', updatedAt: '2026-10-02' },
  { wordId: 'f2', word: '병신', type: 'FORBIDDEN', updatedAt: '2026-10-02' },
  { wordId: 'f3', word: 'fuck', type: 'FORBIDDEN', updatedAt: '2026-10-02' },
  { wordId: 'f4', word: '존나', type: 'FORBIDDEN', updatedAt: '2026-10-05' },
  { wordId: 'f5', word: 'assume', type: 'ALLOWED', updatedAt: '2026-10-11' },
  { wordId: 'f6', word: 'class', type: 'ALLOWED', updatedAt: '2026-10-11' },
  { wordId: 'f7', word: 'grass', type: 'ALLOWED', updatedAt: '2026-10-12' },
]

export const normalizeWord = (value: string) =>
  value.toLowerCase().replace(/[\s\d\p{P}\p{S}]/gu, '')

// 단어 경계를 넘는 오탐을 막기 위해 공백·기호 단위로 끊어 검사한다.
// 한 글자씩 띄어 쓴 우회("시 발", "f u c k")만 연속된 한 글자 조각을 이어 붙여 잡는다.
function toCandidates(text: string) {
  const tokens = text
    .toLowerCase()
    .split(/[\s\p{P}\p{S}]+/u)
    .map((token) => token.replace(/\d/g, ''))
    .filter(Boolean)

  const candidates: string[] = []
  let run = ''
  for (const token of tokens) {
    if ([...token].length === 1) {
      run += token
      continue
    }
    if (run) candidates.push(run)
    run = ''
    candidates.push(token)
  }
  if (run) candidates.push(run)
  return candidates
}

export function findForbiddenWord(text: string, words: ForbiddenWord[]) {
  const allowedWords = words
    .filter((word) => word.type === 'ALLOWED')
    .map((word) => normalizeWord(word.word))
    .filter(Boolean)
  const candidates = toCandidates(text).map((candidate) =>
    allowedWords.reduce((rest, allowed) => rest.replaceAll(allowed, ''), candidate),
  )

  return (
    words
      .filter((word) => word.type === 'FORBIDDEN')
      .find((word) => {
        const forbiddenWord = normalizeWord(word.word)
        return forbiddenWord !== '' && candidates.some((value) => value.includes(forbiddenWord))
      }) ?? null
  )
}

export type AdminNotice = {
  noticeId: string
  title: string
  body: string
  pinned: boolean
  createdAt: string
  views: number
}

export const adminNotices: AdminNotice[] = [
  {
    noticeId: 'n1',
    title: '11월 12일 새벽 서버 점검 안내',
    body: '11월 12일(목) 02:00부터 04:00까지 서버 점검이 있어요. 점검 중에는 학습과 대결을 이용할 수 없어요.',
    pinned: true,
    createdAt: '2026-11-02',
    views: 412,
  },
  {
    noticeId: 'n2',
    title: '2학기 기말고사 대비 단어팩이 추가됐어요',
    body: '학년별 기말고사 범위에 맞춘 단어팩을 단어팩 화면에서 바로 받을 수 있어요.',
    pinned: false,
    createdAt: '2026-10-28',
    views: 388,
  },
  {
    noticeId: 'n3',
    title: '이용약관 개정 안내 (11월 15일 시행)',
    body: '대결 기록 보관 기간이 바뀌어요. 자세한 내용은 이용약관에서 확인해 주세요.',
    pinned: true,
    createdAt: '2026-10-25',
    views: 501,
  },
]

export type AdminFaq = {
  faqId: string
  category: string
  question: string
  answer: string
  order: number
}

export const adminFaqs: AdminFaq[] = [
  {
    faqId: 'q1',
    category: '계정',
    question: '이름이나 반이 틀리게 나와요',
    answer: '이름과 반은 DataGSM에서 받아 와요. 학교에 정보 수정을 요청한 뒤 다시 로그인해 주세요.',
    order: 1,
  },
  {
    faqId: 'q2',
    category: '학습',
    question: '오답노트에서 단어가 사라졌어요',
    answer: '연속으로 3번 맞히면 졸업 처리돼 오답노트에서 빠져요. 졸업한 단어 탭에서 볼 수 있어요.',
    order: 2,
  },
  {
    faqId: 'q3',
    category: '대결·랭킹',
    question: '랭킹에 제 이름이 안 보여요',
    answer: '마이페이지에서 랭킹 공개를 끄면 다른 사람 랭킹에 보이지 않아요.',
    order: 3,
  },
]

export type Policy = {
  name: string
  version: string
  effective: string
  rule: string
  upcoming?: boolean
}

export const policies: Policy[] = [
  {
    name: '이용약관',
    version: 'v3',
    effective: '2026.11.15 시행 예정',
    rule: '이용자에게 불리한 변경 → 30일 전 고지',
    upcoming: true,
  },
  {
    name: '개인정보처리방침',
    version: 'v2',
    effective: '2026.09.01부터 시행 중',
    rule: '수집 항목이 바뀌면 다음 로그인 때 다시 동의',
  },
  {
    name: '마케팅 정보 수신',
    version: 'v1',
    effective: '2026.03.02부터 시행 중',
    rule: '2년마다 수신 동의 사실 안내',
  },
]

export type AdminInquiryType = 'ACCOUNT' | 'STUDY' | 'BATTLE_RANKING' | 'BUG' | 'OTHER'

export const adminInquiryTypeLabel: Record<AdminInquiryType, string> = {
  ACCOUNT: '계정',
  STUDY: '학습',
  BATTLE_RANKING: '대결·랭킹',
  BUG: '오류 신고',
  OTHER: '기타',
}

export type AdminInquiry = {
  inquiryId: string
  type: AdminInquiryType
  title: string
  user: string
  status: 'RECEIVED' | 'ANSWERED'
  createdAt: string
  body: string
  answer?: { body: string; answeredAt: string }
}

export const adminInquiries: AdminInquiry[] = [
  {
    inquiryId: 'iq1',
    type: 'BATTLE_RANKING',
    title: '대결 XP가 안 들어왔어요',
    user: '한국 (1307)',
    status: 'RECEIVED',
    createdAt: '2026-11-08T06:20:00Z',
    body: '어제 대결에서 1등 했는데 XP가 0으로 나와요. 같은 친구랑 4번째 대결이었어요.',
  },
  {
    inquiryId: 'iq2',
    type: 'BUG',
    title: '웹에서 소리가 안 나와요',
    user: '한국 (3303)',
    status: 'RECEIVED',
    createdAt: '2026-11-07T11:00:00Z',
    body: '발음 듣기 버튼을 눌러도 아무 소리가 안 나요. 크롬 쓰고 있어요.',
  },
  {
    inquiryId: 'iq3',
    type: 'ACCOUNT',
    title: '반이 바뀌었는데 반영이 안 돼요',
    user: '한국 (1404)',
    status: 'ANSWERED',
    createdAt: '2026-11-05T02:30:00Z',
    body: '전학 와서 반이 바뀌었는데 예전 반으로 나와요.',
    answer: {
      body: 'DataGSM에 바뀐 반이 반영돼 있어 다음 로그인부터 새 반으로 보여요.',
      answeredAt: '2026-11-05T05:10:00Z',
    },
  },
]

export type BatchJob = {
  job: string
  label: string
  schedule: string
  lastRun: string
  status: 'SUCCESS' | 'FAILED'
  detail: string
}

export const batchJobs: BatchJob[] = [
  {
    job: 'DATAGSM_SYNC',
    label: 'DataGSM 동기화',
    schedule: '매일 04:00',
    lastRun: '2026-11-08T04:00',
    status: 'SUCCESS',
    detail: '학생 412명 · 변경 3건',
  },
  {
    job: 'SEASON_CLOSE',
    label: '랭킹 시즌 마감',
    schedule: '매주 월 00:00',
    lastRun: '2026-11-02T00:00',
    status: 'SUCCESS',
    detail: '주간 마감 · 298명',
  },
  {
    job: 'STUDY_REMINDER',
    label: '학습 리마인더',
    schedule: '매분',
    lastRun: '2026-11-08T17:59',
    status: 'SUCCESS',
    detail: '발송 12건',
  },
  {
    job: 'MORNING_PUBLISH',
    label: '오늘의 문장 게시',
    schedule: '매일 06:00',
    lastRun: '2026-11-08T06:00',
    status: 'SUCCESS',
    detail: '11.08 게시',
  },
  {
    job: 'RANKING_SNAPSHOT',
    label: '랭킹 스냅샷',
    schedule: '5분마다',
    lastRun: '2026-11-08T17:55',
    status: 'FAILED',
    detail: 'Valkey 연결 시간 초과 (재시도 대기)',
  },
]

export type AuditLog = {
  id: string
  at: string
  admin: string
  action: string
  target: string
  targetUserId?: string
  memo: string
}

export const auditLogs: AuditLog[] = [
  {
    id: 'a1',
    at: '2026-11-08 17:42',
    admin: '한국',
    action: '계정 상태 변경',
    target: '한국',
    targetUserId: 'u7',
    memo: '이용 정지 7일 · 부정 행위',
  },
  {
    id: 'a2',
    at: '2026-11-08 16:10',
    admin: '한국',
    action: '오늘의 문장 게시 예약',
    target: '11.09',
    memo: '',
  },
  {
    id: 'a3',
    at: '2026-11-08 11:03',
    admin: '한국',
    action: 'XP 조정',
    target: '한국',
    targetUserId: 'u4',
    memo: '-120 · 반복 대결 오류 보정',
  },
  {
    id: 'a4',
    at: '2026-11-07 09:30',
    admin: '한국',
    action: '금칙어 등록',
    target: '존나',
    memo: '',
  },
  {
    id: 'a5',
    at: '2026-11-06 14:22',
    admin: '한국',
    action: '사용자 조회',
    target: '한국',
    targetUserId: 'u4',
    memo: '신고 rg3 확인',
  },
]

export const dailyActiveUsers = [
  { date: '11.02', count: 188 },
  { date: '11.03', count: 241 },
  { date: '11.04', count: 263 },
  { date: '11.05', count: 229 },
  { date: '11.06', count: 254 },
  { date: '11.07', count: 198 },
  { date: '11.08', count: 176 },
]

export const pendingCounts = {
  reports: reports.filter((report) => report.status !== 'RESOLVED').length,
  suspicious: suspiciousUsers.length,
  inquiries: adminInquiries.filter((inquiry) => inquiry.status === 'RECEIVED').length,
  morning: morningContents.filter((content) => content.status === 'PENDING_REVIEW').length,
  seasonsPending: seasons.filter((season) => season.status === 'CLOSED_PENDING').length,
  seasonsFailed: seasons.filter((season) => season.status === 'FAILED').length,
  failedJobs: batchJobs.filter((job) => job.status === 'FAILED').length,
}

export const isValidVersion = (value: string) => /^\d+(\.\d+){0,2}$/.test(value)

export function isValidStoreUrl(value: string) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

export function compareVersion(a: string, b: string) {
  const left = a.trim().split('.').map(Number)
  const right = b.trim().split('.').map(Number)
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const diff = (left[index] ?? 0) - (right[index] ?? 0)
    if (diff !== 0) return diff
  }
  return 0
}

export function dateAfterDays(days: number, from: string = ADMIN_NOW) {
  const date = new Date(from)
  date.setDate(date.getDate() + days)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}.${month}.${day}`
}
