export type Notice = {
  id: string
  pinned: boolean
  unread: boolean
  title: string
  date: string
  body: string[]
}

export const notices: Notice[] = [
  {
    id: 'notice-4',
    pinned: true,
    unread: true,
    title: '11월 12일 새벽 서버 점검 안내',
    date: '2026.11.02',
    body: [
      '더 안정적인 서비스를 위해 서버 점검을 진행해요.',
      '• 일시: 11월 12일(목) 02:00 ~ 04:00\n• 내용: 데이터베이스 업그레이드, 실시간 대결 서버 개선',
      '점검 중에는 앱과 웹을 이용할 수 없어요. 진행 중인 학습은 자동 저장되니 점검이 끝난 뒤 이어서 하면 돼요.',
    ],
  },
  {
    id: 'notice-3',
    pinned: true,
    unread: false,
    title: '이용약관 개정 안내 (11월 15일 시행)',
    date: '2026.10.25',
    body: [
      '서비스 이용약관이 일부 바뀌어요. 바뀐 약관은 11월 15일부터 적용돼요.',
      '• 친구·차단 기능에 대한 조항이 새로 들어갔어요.\n• 랭킹 공개 설정을 끄면 친구 랭킹에서도 보이지 않도록 바뀌었어요.',
      '바뀐 내용은 마이페이지 > 약관 · 개인정보처리방침에서 전체를 볼 수 있어요.',
    ],
  },
  {
    id: 'notice-2',
    pinned: false,
    unread: false,
    title: '2학기 기말고사 대비 단어팩이 추가됐어요',
    date: '2026.10.28',
    body: [
      '학년별 기말고사 대비 단어팩을 새로 올렸어요.',
      '단어팩 목록에서 `기말`로 검색하면 바로 찾을 수 있어요.',
    ],
  },
  {
    id: 'notice-1',
    pinned: false,
    unread: false,
    title: '오늘의 문장 퀴즈가 3문제로 늘었어요',
    date: '2026.10.14',
    body: [
      '오늘의 문장 퀴즈가 2문제에서 3문제로 늘었어요.',
      '문제가 늘어난 만큼 받을 수 있는 XP도 함께 올랐어요.',
    ],
  },
]

export const findNotice = (noticeId: string) =>
  notices.find((notice) => notice.id === noticeId) ?? null

export const unreadNoticeCount = notices.filter((notice) => notice.unread).length
