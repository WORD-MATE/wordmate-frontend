import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AnswerChoices from '@/pages/study/multiple-choice/AnswerChoices'
import { buildQuestions } from '@/pages/study/multiple-choice/multipleChoiceQuiz'
import { buildSessionWords } from '@/pages/study/studySession'
import LiveRankingCard from '@/pages/battle/LiveRankingCard'
import {
  BATTLE_POINTS_PER_CORRECT,
  BATTLE_QUESTION_COUNT,
  BATTLE_SECONDS_PER_QUESTION,
  initialPlayers,
  myRank,
  reactions,
} from '@/pages/battle/liveBattleData'
import { words } from '@/pages/word-packs/wordPackDetailData'
import { paths } from '@/routes/paths'

export default function LiveBattlePage() {
  const questions = useMemo(
    () =>
      buildQuestions(
        buildSessionWords(words, { count: BATTLE_QUESTION_COUNT, shuffle: false }),
        words,
        'ko-en',
      ),
    [],
  )

  const [index, setIndex] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [seconds, setSeconds] = useState(BATTLE_SECONDS_PER_QUESTION)
  const [players, setPlayers] = useState(initialPlayers)
  const [sentReaction, setSentReaction] = useState<string | null>(null)

  const current = questions[index]
  const finished = index >= questions.length || !current
  const me = players.find((player) => player.me)

  const goNext = useCallback(() => {
    setPicked(null)
    setSeconds(BATTLE_SECONDS_PER_QUESTION)
    setIndex((prev) => prev + 1)
  }, [])

  useEffect(() => {
    if (finished) return
    const timer = window.setInterval(() => setSeconds((prev) => Math.max(0, prev - 1)), 1000)
    return () => window.clearInterval(timer)
  }, [finished, index])

  useEffect(() => {
    if (finished || seconds > 0) return
    const timer = window.setTimeout(goNext, 600)
    return () => window.clearTimeout(timer)
  }, [finished, goNext, seconds])

  const pick = (choice: string) => {
    if (picked !== null || !current) return
    setPicked(choice)
    if (choice === current.answer) {
      setPlayers((prev) =>
        prev.map((player) =>
          player.me ? { ...player, score: player.score + BATTLE_POINTS_PER_CORRECT } : player,
        ),
      )
    }
    setSeconds(0)
  }

  if (finished) {
    return (
      <div className="bg-background min-h-dvh">
        <section className="mx-auto flex w-full max-w-[1080px] flex-col items-center gap-3 px-5 py-20 text-center">
          <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
            대결이 끝났어요
          </h1>
          <p className="text-content-secondary text-sm">
            {me?.score ?? 0}점으로 {myRank(players)}위예요
          </p>
          <Link
            to={paths.battle}
            className="bg-brand text-content-on-accent hover:bg-brand-strong mt-4 flex h-12 items-center justify-center rounded-md px-6 text-[15px] font-bold"
          >
            대결로 돌아가기
          </Link>
        </section>
      </div>
    )
  }

  const timePercent = (seconds / BATTLE_SECONDS_PER_QUESTION) * 100

  return (
    <div className="bg-background min-h-dvh">
      <header className="flex h-18 items-center gap-3 px-5 sm:px-8">
        <span className="bg-brand text-content-on-accent flex h-[22px] shrink-0 items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
          Q{index + 1}/{questions.length}
        </span>

        <div
          role="progressbar"
          aria-label="남은 시간"
          aria-valuemin={0}
          aria-valuemax={BATTLE_SECONDS_PER_QUESTION}
          aria-valuenow={seconds}
          className="bg-background-disabled h-2 flex-1 overflow-clip rounded-xs"
        >
          <div
            className="bg-brand h-full transition-[width] duration-1000 ease-linear motion-reduce:transition-none"
            style={{ width: `${timePercent}%` }}
          />
        </div>

        <span
          aria-hidden="true"
          className="text-content min-w-7 text-right text-[20px] leading-[30px] font-extrabold tracking-[-0.15px]"
        >
          {seconds}
        </span>
      </header>

      <div className="desktop:grid-cols-[652px_340px] mx-auto grid w-full max-w-[1080px] grid-cols-1 gap-x-12 gap-y-6 px-5 pb-16">
        <div className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between px-4 py-3">
            <p className="text-content text-sm leading-[21px] font-bold tracking-[-0.15px]">
              현재 {myRank(players)}위
            </p>
            <p className="text-content text-sm leading-[21px] font-bold tracking-[-0.15px]">
              {me?.score ?? 0}점
            </p>
          </div>

          <div className="bg-background-card flex flex-col items-center justify-center gap-2.5 rounded-lg px-6 py-12">
            <p className="text-content-muted text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
              알맞은 영어를 고르세요
            </p>
            <p className="text-content text-center text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
              {current.prompt}
            </p>
          </div>

          <div className="pt-4">
            <AnswerChoices
              choices={current.choices}
              answer={current.answer}
              picked={picked}
              onPick={pick}
            />
          </div>

          <p className="text-content-secondary pt-4 text-center text-[15px] leading-[23px] tracking-[-0.15px]">
            정답을 고르세요. 고른 뒤에는 바꿀 수 없어요.
          </p>

          <div className="flex justify-center gap-1 pt-4">
            {reactions.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => setSentReaction(emoji)}
                aria-label={`리액션 ${emoji}`}
                aria-pressed={sentReaction === emoji}
                className={`flex size-11 items-center justify-center rounded-md text-[22px] leading-[33px] transition-colors duration-200 motion-reduce:transition-none ${
                  sentReaction === emoji ? 'bg-background-subtle' : 'hover:bg-background-subtle'
                }`}
              >
                {emoji}
              </button>
            ))}
          </div>
        </div>

        <LiveRankingCard players={players} />
      </div>
    </div>
  )
}
