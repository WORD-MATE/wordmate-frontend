import { type ReactNode } from 'react'
import { formatScore } from '@/pages/battle/battleResultData'

type Props = {
  score: number
  correct: number
  questionCount: number
  earnedXp: number
}

function ScoreField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-content-secondary text-[13px] leading-[19.5px] tracking-[-0.15px]">
        {label}
      </dt>
      <dd className="text-content flex items-baseline text-[26px] leading-[39px] font-extrabold tracking-[-0.78px]">
        {children}
      </dd>
    </div>
  )
}

export default function ResultScoreCard({ score, correct, questionCount, earnedXp }: Props) {
  return (
    <dl
      role="group"
      aria-label="내 결과"
      className="bg-background-card grid grid-cols-3 gap-2 rounded-lg p-[18px]"
    >
      <ScoreField label="내 점수">{formatScore(score)}</ScoreField>
      <ScoreField label="정답">
        <span>{correct}</span>
        <span className="text-content-secondary text-sm leading-[21px] font-semibold tracking-[-0.78px]">
          /{questionCount}
        </span>
      </ScoreField>
      <ScoreField label="획득 XP">+{earnedXp}</ScoreField>
    </dl>
  )
}
