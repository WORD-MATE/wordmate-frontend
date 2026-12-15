import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SupportPage from '@/pages/my-page/SupportPage'

const faqs = [
  {
    faqId: 'faq-1',
    category: 'ACCOUNT' as const,
    question: '이름이나 반이 틀리게 나와요',
    answer: '학교 계정 정보를 그대로 가져와요.',
    order: 1,
  },
  {
    faqId: 'faq-2',
    category: 'STUDY' as const,
    question: '오답노트에서 단어가 사라졌어요',
    answer: '졸업 탭으로 옮겨가요.',
    order: 2,
  },
  {
    faqId: 'faq-3',
    category: 'BATTLE_RANKING' as const,
    question: '랭킹이 안 올라가요',
    answer: '주간 랭킹은 매주 초기화돼요.',
    order: 3,
  },
  {
    faqId: 'faq-4',
    category: 'BATTLE_RANKING' as const,
    question: '대결 결과가 안 보여요',
    answer: '대결 기록에서 볼 수 있어요.',
    order: 4,
  },
]

let inquiries = [
  {
    inquiryId: 'i-1',
    type: 'BUG' as const,
    title: '대결 결과 화면이 안 넘어가요',
    status: 'ANSWERED' as const,
    createdAt: '2026-11-05T09:00:00Z',
  },
  {
    inquiryId: 'i-2',
    type: 'ACCOUNT' as const,
    title: '반이 바뀌었어요',
    status: 'RECEIVED' as const,
    createdAt: '2026-11-07T09:00:00Z',
  },
]

const createInquiry = vi.fn(async (body: { type: string; title: string; content: string }) => {
  inquiries = [
    {
      inquiryId: `i-${inquiries.length + 1}`,
      type: body.type as 'ACCOUNT',
      title: body.title,
      status: 'RECEIVED' as const,
      createdAt: new Date().toISOString(),
    },
    ...inquiries,
  ]
  return { inquiryId: 'i-new' }
})

vi.mock('@/api/support', () => ({
  getFaqs: () => Promise.resolve(faqs),
  getInquiries: () => Promise.resolve({ items: inquiries, nextCursor: null }),
  getInquiry: (inquiryId: string) =>
    Promise.resolve({
      inquiryId,
      type: 'BUG' as const,
      title: '대결 결과 화면이 안 넘어가요',
      content: '결과 화면에서 멈춰요.',
      images: [],
      status: 'ANSWERED' as const,
      answer: { content: '11월 8일 업데이트에서 고쳤어요.', answeredAt: '2026-11-08T09:00:00Z' },
      createdAt: '2026-11-05T09:00:00Z',
    }),
  createInquiry: (...args: unknown[]) =>
    createInquiry(...(args as [{ type: string; title: string; content: string }])),
}))

beforeEach(() => {
  createInquiry.mockClear()
  inquiries = [
    {
      inquiryId: 'i-1',
      type: 'BUG',
      title: '대결 결과 화면이 안 넘어가요',
      status: 'ANSWERED',
      createdAt: '2026-11-05T09:00:00Z',
    },
    {
      inquiryId: 'i-2',
      type: 'ACCOUNT',
      title: '반이 바뀌었어요',
      status: 'RECEIVED',
      createdAt: '2026-11-07T09:00:00Z',
    },
  ]
})

const renderPage = async () => {
  const view = render(
    <MemoryRouter>
      <SupportPage />
    </MemoryRouter>,
  )

  await screen.findByRole('list', { name: '자주 묻는 질문' })
  return view
}

test('자주 묻는 질문을 접었다 펼친다', async () => {
  const user = userEvent.setup()
  await renderPage()

  const list = screen.getByRole('list', { name: '자주 묻는 질문' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(4)

  const question = screen.getByRole('button', { name: /이름이나 반이 틀리게 나와요/ })
  expect(question).toHaveAttribute('aria-expanded', 'false')

  await user.click(question)

  expect(question).toHaveAttribute('aria-expanded', 'true')
  expect(screen.getByText(/학교 계정 정보를 그대로 가져와요/)).toBeInTheDocument()

  await user.click(question)
  expect(screen.queryByText(/학교 계정 정보를 그대로 가져와요/)).not.toBeInTheDocument()
})

test('분류 칩으로 질문을 거른다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '대결·랭킹' }))

  const list = screen.getByRole('list', { name: '자주 묻는 질문' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(2)
  expect(screen.queryByText('이름이나 반이 틀리게 나와요')).not.toBeInTheDocument()
})

test('1:1 문의 탭에서 문의와 답변을 보여준다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '1:1 문의 2' }))

  const list = screen.getByRole('list', { name: '문의 내역' })
  expect(within(list).getAllByRole('listitem')).toHaveLength(2)
  expect(within(list).getByText('답변 완료')).toBeInTheDocument()
  expect(within(list).getByText('답변 대기')).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: /대결 결과 화면이 안 넘어가요/ }))

  expect(await screen.findByText('WORD MATE 답변')).toBeInTheDocument()
  expect(screen.getByText(/11월 8일 업데이트에서 고쳤어요/)).toBeInTheDocument()
})

test('FAQ의 1:1 문의하기를 누르면 작성 폼이 열린다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('button', { name: '1:1 문의하기' }))

  expect(screen.getByRole('form', { name: '문의 작성' })).toBeInTheDocument()
  expect(screen.getByRole('radio', { name: '1:1 문의 2' })).toBeChecked()
})

test('문의를 작성해 보내면 목록 맨 위에 쌓인다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '1:1 문의 2' }))
  await user.click(screen.getByRole('button', { name: '문의 작성' }))

  const send = screen.getByRole('button', { name: '보내기' })
  expect(send).toBeDisabled()

  await user.click(screen.getByRole('combobox', { name: '문의 유형' }))
  await user.click(screen.getByRole('option', { name: '계정' }))
  await user.type(screen.getByLabelText('제목'), '비밀번호를 바꾸고 싶어요')
  await user.type(screen.getByLabelText('내용'), '학교 계정 비밀번호는 어디에서 바꾸나요?')

  expect(send).toBeEnabled()
  await user.click(send)

  expect(createInquiry).toHaveBeenCalledWith(
    {
      type: 'ACCOUNT',
      title: '비밀번호를 바꾸고 싶어요',
      content: '학교 계정 비밀번호는 어디에서 바꾸나요?',
    },
    expect.any(String),
  )

  expect(await screen.findByRole('radio', { name: '1:1 문의 3' })).toBeInTheDocument()
  const items = within(screen.getByRole('list', { name: '문의 내역' })).getAllByRole('listitem')
  expect(within(items[0]).getByText('비밀번호를 바꾸고 싶어요')).toBeInTheDocument()
  expect(within(items[0]).getAllByText('답변 대기').length).toBeGreaterThan(0)
})

test('내용이 10자보다 짧으면 보낼 수 없다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '1:1 문의 2' }))
  await user.click(screen.getByRole('button', { name: '문의 작성' }))

  await user.click(screen.getByRole('combobox', { name: '문의 유형' }))
  await user.click(screen.getByRole('option', { name: '기타' }))
  await user.type(screen.getByLabelText('제목'), '질문')
  await user.type(screen.getByLabelText('내용'), '짧아요')

  expect(screen.getByText('3 / 1000 · 10자 이상')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: '보내기' })).toBeDisabled()
})

test('문의 유형은 방향키로 고를 수 있다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '1:1 문의 2' }))
  await user.click(screen.getByRole('button', { name: '문의 작성' }))

  const trigger = screen.getByRole('combobox', { name: '문의 유형' })
  expect(trigger).toHaveAttribute('aria-expanded', 'false')

  trigger.focus()
  await user.keyboard('{ArrowDown}')

  expect(trigger).toHaveAttribute('aria-expanded', 'true')
  const options = screen.getAllByRole('option')
  expect(options).toHaveLength(5)
  expect(trigger).toHaveAttribute('aria-activedescendant', options[0].id)

  await user.keyboard('{ArrowDown}{ArrowDown}')
  expect(trigger).toHaveAttribute('aria-activedescendant', options[2].id)

  await user.keyboard('{Enter}')

  expect(trigger).toHaveAttribute('aria-expanded', 'false')
  expect(trigger).toHaveTextContent('대결·랭킹')
})

test('Escape로 문의 유형 목록을 닫는다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('radio', { name: '1:1 문의 2' }))
  await user.click(screen.getByRole('button', { name: '문의 작성' }))
  await user.click(screen.getByRole('combobox', { name: '문의 유형' }))

  expect(screen.getAllByRole('option')).toHaveLength(5)

  await user.keyboard('{Escape}')

  expect(screen.queryByRole('option')).not.toBeInTheDocument()
})
