export type FaqCategory = 'account' | 'study' | 'battle'

export type FaqItem = {
  id: string
  category: FaqCategory
  question: string
  answer: string
}

export const faqCategoryOptions: { id: 'all' | FaqCategory; label: string }[] = [
  { id: 'all', label: '전체' },
  { id: 'account', label: '계정' },
  { id: 'study', label: '학습' },
  { id: 'battle', label: '대결·랭킹' },
]

export const faqItems: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'account',
    question: '이름이나 반이 틀리게 나와요',
    answer:
      '이름과 학년·반은 학교 계정 정보를 그대로 가져와요. 틀렸다면 담당 선생님께 말씀드리면 고쳐져요. 고친 뒤 다시 로그인하면 바로 반영돼요.',
  },
  {
    id: 'faq-2',
    category: 'study',
    question: '오답노트에서 단어가 사라졌어요',
    answer:
      '오답노트에서 졸업시킨 단어는 졸업 탭으로 옮겨가요. 졸업 탭에서 다시 볼 수 있고, 그 단어를 또 틀리면 오답 목록으로 돌아와요.',
  },
  {
    id: 'faq-3',
    category: 'battle',
    question: '랭킹에 제 이름이 안 보여요',
    answer:
      '마이페이지 설정에서 랭킹 공개를 꺼두면 랭킹 목록에 이름이 보이지 않아요. 다시 켜면 다음 집계부터 나타나요.',
  },
  {
    id: 'faq-4',
    category: 'battle',
    question: '대결했는데 XP가 안 들어왔어요',
    answer:
      '같은 친구와는 하루 3번까지만 대결 XP가 들어와요. 또 하루에 받을 수 있는 XP는 최대 500이라 상한을 넘으면 더 쌓이지 않아요.',
  },
  {
    id: 'faq-5',
    category: 'study',
    question: '발음 듣기 소리가 안 나와요',
    answer:
      '기기 음량과 무음 모드를 먼저 확인해 주세요. 브라우저에서 소리 재생이 막혀 있으면 화면을 한 번 누른 뒤 다시 눌러 보세요.',
  },
]

export type InquiryType = 'account' | 'study' | 'battle' | 'bug' | 'etc'

export const inquiryTypeLabel: Record<InquiryType, string> = {
  account: '계정',
  study: '학습',
  battle: '대결·랭킹',
  bug: '오류 신고',
  etc: '기타',
}

export const inquiryTypeOptions = Object.entries(inquiryTypeLabel).map(([id, label]) => ({
  id: id as InquiryType,
  label,
}))

export type Inquiry = {
  id: string
  type: InquiryType
  title: string
  date: string
  body: string
  reply?: { date: string; body: string }
}

export const inquiries: Inquiry[] = [
  {
    id: 'inquiry-2',
    type: 'bug',
    title: '대결 결과 화면이 안 넘어가요',
    date: '2026.11.07',
    body: '대결 끝나고 결과 화면에서 "오답노트로"를 누르면 아무 반응이 없어요. 아이폰 사파리예요.',
    reply: {
      date: '2026.11.08',
      body: '알려 주셔서 고마워요. 사파리에서 버튼이 눌리지 않던 문제를 11월 8일 업데이트에서 고쳤어요. 앱을 새로고침한 뒤에도 같으면 다시 알려 주세요.',
    },
  },
  {
    id: 'inquiry-1',
    type: 'study',
    title: '내 단어팩을 친구에게 보낼 수 있나요?',
    date: '2026.11.08',
    body: '친구랑 같은 단어팩으로 공부하고 싶은데 내 단어팩을 보낼 방법이 있을까요?',
  },
]

export const INQUIRY_BODY_MAX_LENGTH = 1000
export const INQUIRY_BODY_MIN_LENGTH = 10

export const inquiryStatusLabel = (inquiry: Inquiry) => (inquiry.reply ? '답변 완료' : '답변 대기')
