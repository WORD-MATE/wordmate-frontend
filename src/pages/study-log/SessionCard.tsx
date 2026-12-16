import { Link } from 'react-router-dom'
import type { RecordSummary } from '@/api/records'
import { ArrowRightAlt3Icon } from '@/components/icons/WordmateIcons'
import {
  directionLabel,
  modeLabel,
  recordAccuracy,
  recordDate,
  recordTitle,
  recordTotal,
} from '@/pages/study-log/studyLogData'
import { studyLogSessionPath } from '@/routes/paths'

export default function SessionCard({ record }: { record: RecordSummary }) {
  return (
    <li>
      <Link
        to={studyLogSessionPath(record.recordId)}
        className="bg-background-card hover:bg-background-subtle flex h-[169.5px] flex-col gap-2 rounded-lg p-5 transition-colors duration-200 motion-reduce:transition-none"
      >
        <span className="flex items-center justify-between">
          <span className="bg-background-disabled text-content-secondary flex h-[22px] items-center rounded-xs px-[7px] text-xs leading-[18px] font-semibold tracking-[-0.15px]">
            {modeLabel[record.mode]}
          </span>
          <span className="text-content-muted text-[13px] leading-[19.5px] tracking-[-0.15px]">
            {recordDate(record)}
          </span>
        </span>

        <span className="text-content truncate text-base leading-6 font-bold tracking-[-0.15px]">
          {recordTitle(record)}
        </span>

        <span className="flex items-baseline gap-2">
          <span className="text-content text-2xl leading-9 font-extrabold tracking-[-0.72px]">
            {recordAccuracy(record)}%
          </span>
          <span className="text-content-muted text-[13px] leading-[19.5px] tracking-[-0.15px]">
            {record.correctCount}/{recordTotal(record)} 정답 · {directionLabel[record.direction]}
          </span>
        </span>

        <span className="text-content-secondary flex flex-1 items-end gap-0.5 text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]">
          틀린 {record.wrongCount}개 · 푼 단어 보기
          <ArrowRightAlt3Icon />
        </span>
      </Link>
    </li>
  )
}
