import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getRecord } from '@/api/records'
import ToggleSwitch from '@/components/controls/ToggleSwitch'
import { ArrowLeftIcon, CheckIcon, CloseSmallIcon } from '@/components/icons/WordmateIcons'
import { useApiQuery } from '@/hooks/useApiQuery'
import SessionResultCard from '@/pages/study-log/SessionResultCard'
import {
  directionLabel,
  itemCorrect,
  itemMeaning,
  modeLabel,
  recordDate,
  recordTime,
  recordTitle,
} from '@/pages/study-log/studyLogData'
import { paths } from '@/routes/paths'

export default function SessionDetailPage() {
  const { sessionId = '' } = useParams()
  const [wrongOnly, setWrongOnly] = useState(false)
  const recordQuery = useApiQuery(`records/${sessionId}`, () => getRecord(sessionId))
  const record = recordQuery.data

  if (recordQuery.loading) {
    return (
      <p role="status" className="text-content-muted py-20 text-center text-sm">
        풀이 기록을 불러오고 있어요
      </p>
    )
  }

  if (!record) {
    return (
      <section className="flex flex-col items-center gap-3 py-20 text-center">
        <h1 className="text-content text-xl font-bold">풀이 기록을 찾을 수 없어요</h1>
        <p className="text-content-secondary text-sm">목록에서 다른 기록을 선택해주세요.</p>
        <Link
          to={paths.studyLog}
          className="text-content mt-2 rounded-md px-4 py-2 font-semibold underline"
        >
          학습 기록으로
        </Link>
      </section>
    )
  }

  const visibleItems = wrongOnly ? record.items.filter((item) => !itemCorrect(item)) : record.items

  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-1">
        <Link
          to={paths.studyLog}
          aria-label="학습 기록으로 돌아가기"
          className="hover:bg-background-subtle -ml-2 flex size-10 shrink-0 items-center justify-center rounded-md"
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
          {recordTitle(record)}
        </h1>
      </div>

      <p className="text-content-secondary text-sm leading-[21px] tracking-[-0.15px]">
        {modeLabel[record.mode]} · {directionLabel[record.direction]} · {recordDate(record)}{' '}
        {recordTime(record)}
      </p>

      <div className="desktop:grid-cols-[1fr_360px] grid grid-cols-1 gap-x-3 gap-y-6 pt-6">
        <section
          aria-label="푼 단어"
          className="bg-background-card flex min-w-0 flex-col rounded-lg px-5 py-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
              푼 단어 {record.items.length}
            </h2>
            <ToggleSwitch label="틀린 단어만" checked={wrongOnly} onChange={setWrongOnly} />
          </div>

          {visibleItems.length === 0 ? (
            <p role="status" className="text-content-muted py-10 text-sm">
              해당하는 단어가 없어요
            </p>
          ) : (
            <ul className="flex flex-col pt-2">
              {visibleItems.map((item) => (
                <li
                  key={item.index}
                  className="border-border-default flex items-center gap-3.5 border-b py-3.5 last:border-b-0"
                >
                  <span
                    role="img"
                    aria-label={itemCorrect(item) ? '정답' : '오답'}
                    className={`flex size-6 shrink-0 items-center justify-center rounded-2xl ${
                      itemCorrect(item) ? 'bg-brand' : 'bg-error'
                    }`}
                  >
                    {itemCorrect(item) ? <CheckIcon /> : <CloseSmallIcon />}
                  </span>

                  <span className="flex min-w-0 flex-col">
                    <span className="text-content truncate text-[17px] leading-[25.5px] font-bold tracking-[-0.17px]">
                      {item.english}
                    </span>
                    <span className="text-content-secondary truncate pt-0.5 text-sm leading-[21px] tracking-[-0.15px]">
                      {itemMeaning(item)}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <SessionResultCard record={record} />
        </div>
      </div>
    </div>
  )
}
