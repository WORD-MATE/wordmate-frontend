import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SignUpTermsPage from '@/pages/auth/SignUpTermsPage'

const policies = [
  {
    type: 'TERMS' as const,
    version: '1.0',
    title: '서비스 이용약관',
    required: true,
    agreed: false,
    agreedAt: null,
  },
  {
    type: 'PRIVACY' as const,
    version: '1.0',
    title: '개인정보 수집·이용 동의',
    required: true,
    agreed: false,
    agreedAt: null,
  },
  {
    type: 'MARKETING' as const,
    version: '1.0',
    title: '마케팅 정보 수신',
    required: false,
    agreed: false,
    agreedAt: null,
  },
]

const submitAgreements = vi.fn(async () => ({ nextStep: 'HOME' as const }))

vi.mock('@/api/users', () => ({
  getAgreements: () => Promise.resolve({ policies, needsAgreement: true }),
  submitAgreements: (...args: unknown[]) => submitAgreements(...(args as [])),
}))

async function renderPage() {
  const view = render(
    <MemoryRouter>
      <SignUpTermsPage userName="한국" />
    </MemoryRouter>,
  )

  await screen.findByRole('checkbox', { name: '[필수] 서비스 이용약관' })
  return view
}

const startButton = () => screen.getByRole('button', { name: '동의하고 시작하기' })
const agreeAll = () => screen.getByRole('checkbox', { name: '전체 동의하기' })

test('처음에는 모두 미동의 상태이고 시작 버튼이 비활성이다', async () => {
  await renderPage()

  expect(screen.getByRole('heading', { name: /한국님, 환영해요/ })).toBeInTheDocument()
  expect(agreeAll()).toHaveAttribute('aria-checked', 'false')
  expect(startButton()).toBeDisabled()
})

test('필수 항목을 하나만 동의하면 시작 버튼이 여전히 비활성이다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: '[필수] 서비스 이용약관' }))

  expect(startButton()).toBeDisabled()
})

test('필수 항목을 모두 동의하면 시작 버튼이 활성된다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: '[필수] 서비스 이용약관' }))
  await user.click(screen.getByRole('checkbox', { name: '[필수] 개인정보 수집·이용 동의' }))

  expect(startButton()).toBeEnabled()
  expect(agreeAll()).toHaveAttribute('aria-checked', 'false')
})

test('전체 동의하기를 누르면 모든 항목이 동의된다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(agreeAll())

  expect(screen.getByRole('checkbox', { name: '[선택] 마케팅 정보 수신' })).toHaveAttribute(
    'aria-checked',
    'true',
  )
  expect(startButton()).toBeEnabled()
})

test('전체 동의 상태에서 선택 항목을 해제하면 전체 동의가 풀린다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(agreeAll())
  await user.click(screen.getByRole('checkbox', { name: '[선택] 마케팅 정보 수신' }))

  expect(agreeAll()).toHaveAttribute('aria-checked', 'false')
  expect(startButton()).toBeEnabled()
})

test('필수 항목에 동의하고 시작하면 동의 내용을 서버로 보낸다', async () => {
  const user = userEvent.setup()
  await renderPage()

  await user.click(screen.getByRole('checkbox', { name: '[필수] 서비스 이용약관' }))
  await user.click(screen.getByRole('checkbox', { name: '[필수] 개인정보 수집·이용 동의' }))
  await user.click(startButton())

  expect(submitAgreements).toHaveBeenCalledWith([
    { type: 'TERMS', version: '1.0', agreed: true },
    { type: 'PRIVACY', version: '1.0', agreed: true },
    { type: 'MARKETING', version: '1.0', agreed: false },
  ])
})
