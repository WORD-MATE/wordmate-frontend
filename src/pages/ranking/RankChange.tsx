import { RankDownIcon, RankUpIcon } from '@/components/icons/WordmateIcons'

export default function RankChange({ change }: { change: number }) {
  if (change === 0) {
    return (
      <span
        className="text-content-muted text-xs leading-[18px] font-bold"
        aria-label="순위 변동 없음"
      >
        -
      </span>
    )
  }

  const up = change > 0

  return (
    <span
      aria-label={`순위 ${Math.abs(change)}계단 ${up ? '상승' : '하락'}`}
      className={`flex items-center gap-0.5 text-xs leading-[18px] font-bold ${
        up ? 'text-info' : 'text-alert-strong'
      }`}
    >
      {up ? <RankUpIcon /> : <RankDownIcon />}
      {Math.abs(change)}
    </span>
  )
}
