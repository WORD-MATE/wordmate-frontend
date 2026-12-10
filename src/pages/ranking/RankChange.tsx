import { RankDownIcon, RankUpIcon } from '@/components/icons/WordmateIcons'

export default function RankChange({ change }: { change: number | null }) {
  if (change === null || change === 0) {
    return (
      <span className="text-content-muted text-xs leading-[18px] font-bold">
        <span aria-hidden="true">-</span>
        <span className="sr-only">순위 변동 없음</span>
      </span>
    )
  }

  const up = change > 0

  return (
    <span
      className={`flex items-center gap-0.5 text-xs leading-[18px] font-bold ${
        up ? 'text-info' : 'text-alert-strong'
      }`}
    >
      {up ? <RankUpIcon /> : <RankDownIcon />}
      <span aria-hidden="true">{Math.abs(change)}</span>
      <span className="sr-only">
        순위 {Math.abs(change)}계단 {up ? '상승' : '하락'}
      </span>
    </span>
  )
}
