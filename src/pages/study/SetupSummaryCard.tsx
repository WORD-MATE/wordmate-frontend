import SummaryCard, { type SummaryRow } from '@/components/cards/SummaryCard'

type SetupSummaryCardProps = {
  rows: SummaryRow[]
  questionCount: number
  pending?: boolean
  disabled?: boolean
  onStart: () => void
}

export default function SetupSummaryCard({
  rows,
  questionCount,
  pending = false,
  disabled = false,
  onStart,
}: SetupSummaryCardProps) {
  return (
    <SummaryCard title="이렇게 시작해요" rows={rows}>
      <button
        type="button"
        onClick={onStart}
        disabled={pending || disabled}
        title={disabled ? '학습할 단어가 없어요.' : undefined}
        className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted flex h-12 w-full items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold disabled:cursor-not-allowed"
      >
        {pending ? '시작하는 중' : `${questionCount}문항 시작하기`}
      </button>
    </SummaryCard>
  )
}
