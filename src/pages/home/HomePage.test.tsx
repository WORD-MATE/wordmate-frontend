import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import HomePage from '@/pages/home/HomePage'

const renderPage = () =>
  render(
    <MemoryRouter>
      <HomePage />
    </MemoryRouter>,
  )

const expectLinksTo = (name: string | RegExp, href: string) => {
  const links = screen.getAllByRole('link', { name })

  expect(links.length).toBeGreaterThan(0)
  links.forEach((element) => expect(element).toHaveAttribute('href', href))
}

test('홈 주요 CTA가 각 화면으로 이동하는 링크다', () => {
  renderPage()

  expectLinksTo('학습하기', '/word-packs')
  expectLinksTo('대결하기', '/battle')
  expectLinksTo('퀴즈 풀기', '/today-sentence/quiz')
  expectLinksTo('전체 랭킹', '/ranking')
  expectLinksTo('전체 단어팩', '/word-packs')
})

test('오늘 할 일 카드가 복습과 오답노트로 이동한다', () => {
  renderPage()

  expectLinksTo(/오늘의 복습/, '/word-packs/suneung-12/study')
  expectLinksTo(/오답노트/, '/wrong-notes')
})

test('이어서 학습 카드가 학습 화면으로 이동한다', () => {
  renderPage()

  expectLinksTo(/수능 필수 영단어 Day 12/, '/word-packs/suneung-12/study/multiple-choice')
})

test('미션 보상 받기는 링크가 아닌 버튼으로 남는다', () => {
  renderPage()

  expect(screen.getAllByRole('button', { name: /받기/ }).length).toBeGreaterThan(0)
})
