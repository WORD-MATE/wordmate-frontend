import { Link } from 'react-router-dom'
import SummaryCard, { type SummaryRow } from '@/components/cards/SummaryCard'

type SetupSummaryCardProps = {
  rows: SummaryRow[]
  questionCount: number
  startTo?: string
}

export default function SetupSummaryCard({ rows, questionCount, startTo }: SetupSummaryCardProps) {
  return (
    <SummaryCard title="이렇게 시작해요" rows={rows}>
      {startTo ? (
        <Link
          to={startTo}
          className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-12 w-full items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
        >
          {questionCount}문항 시작하기
        </Link>
      ) : (
        <button
          type="button"
          disabled
          title="이 학습 방식은 준비 중입니다."
          className="bg-background-disabled text-content-muted h-12 w-full cursor-not-allowed rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
        >
          {questionCount}문항 시작하기
        </button>
      )}
    </SummaryCard>
  )
}
