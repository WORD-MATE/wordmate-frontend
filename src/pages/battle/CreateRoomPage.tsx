import { useState } from 'react'
import { Link } from 'react-router-dom'
import SummaryCard from '@/components/cards/SummaryCard'
import { handleRadioGroupKeys } from '@/components/controls/radioGroupKeys'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { ArrowLeftIcon, CheckIcon } from '@/components/icons/WordmateIcons'
import MemberCountField from '@/pages/battle/MemberCountField'
import {
  directionOptions,
  directionSummary,
  estimatedRoomMinutes,
  packCaption,
  questionCountOptions,
  secondsOptions,
  selectableRoomPacks,
  type RoomDirectionId,
  type RoomQuestionCountId,
  type RoomSecondsId,
} from '@/pages/battle/createRoomData'
import { battleWaitingRoomPath, paths } from '@/routes/paths'

const sectionHeadingClass =
  'text-content-secondary text-sm leading-[21px] font-bold tracking-[-0.15px]'

export default function CreateRoomPage() {
  const [packId, setPackId] = useState(selectableRoomPacks[0].id)
  const [direction, setDirection] = useState<RoomDirectionId>('ko-en')
  const [questionCount, setQuestionCount] = useState<RoomQuestionCountId>('10')
  const [seconds, setSeconds] = useState<RoomSecondsId>('10')
  const [members, setMembers] = useState(8)

  const selectedPack = selectableRoomPacks.find((pack) => pack.id === packId)
  const questions = Number(questionCount)
  const secondsPerQuestion = Number(seconds)

  const summaryRows = [
    { term: '단어팩', description: selectedPack?.name ?? '-' },
    { term: '문제 방식', description: directionSummary[direction] },
    { term: '문항', description: `${questions}문항 · ${secondsPerQuestion}초` },
    {
      term: '예상 시간',
      description: `약 ${estimatedRoomMinutes(questions, secondsPerQuestion)}분`,
    },
    { term: '인원', description: `최대 ${members}명` },
  ]

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col">
      <div className="flex items-center gap-1 pb-6">
        <Link
          to={paths.battle}
          aria-label="대결로 돌아가기"
          className="hover:bg-background-subtle -ml-2 flex size-10 shrink-0 items-center justify-center rounded-md"
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
          대결방 만들기
        </h1>
      </div>

      <div className="desktop:grid-cols-[788px_360px] grid grid-cols-1 gap-x-3 gap-y-8">
        <div className="flex min-w-0 flex-col gap-7">
          <section className="flex flex-col gap-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className={sectionHeadingClass}>단어팩</h2>
              <p className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">
                단어 10개 이상인 단어팩만 고를 수 있어요
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label="단어팩"
              onKeyDown={handleRadioGroupKeys}
              className="grid grid-cols-1 gap-3 sm:grid-cols-2"
            >
              {selectableRoomPacks.map((pack) => {
                const selected = pack.id === packId

                return (
                  <button
                    key={pack.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setPackId(pack.id)}
                    className={`flex min-h-[84.5px] flex-col gap-1 rounded-lg p-4 text-left transition-colors duration-200 motion-reduce:transition-none ${
                      selected ? 'bg-background-disabled' : 'bg-background-card'
                    }`}
                  >
                    <span className="flex items-center justify-between gap-3 pb-0.5">
                      <span className="text-content truncate text-base leading-6 font-bold">
                        {pack.name}
                      </span>
                      <span
                        className={`flex size-[22px] shrink-0 items-center justify-center rounded-xl border-[1.5px] ${
                          selected ? 'bg-brand border-brand' : 'border-border-input'
                        }`}
                      >
                        {selected && <CheckIcon />}
                      </span>
                    </span>
                    <span className="text-content-secondary text-[13px] leading-5">
                      {packCaption(pack)}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className="flex flex-col items-start gap-2.5">
            <h2 className={sectionHeadingClass}>문제 방식</h2>
            <SegmentedTabs
              label="문제 방식"
              options={directionOptions}
              value={direction}
              onChange={setDirection}
            />
          </section>

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2">
            <section className="flex flex-col items-start gap-2.5">
              <h2 className={sectionHeadingClass}>문항 수</h2>
              <SegmentedTabs
                label="문항 수"
                options={questionCountOptions}
                value={questionCount}
                onChange={setQuestionCount}
              />
            </section>

            <section className="flex flex-col items-start gap-2.5">
              <h2 className={sectionHeadingClass}>문항당 시간</h2>
              <SegmentedTabs
                label="문항당 시간"
                options={secondsOptions}
                value={seconds}
                onChange={setSeconds}
              />
            </section>
          </div>

          <MemberCountField value={members} onChange={setMembers} />
        </div>

        <div className="desktop:sticky desktop:top-22 desktop:order-none desktop:self-start order-first">
          <SummaryCard
            title="이렇게 만들어요"
            rows={summaryRows}
            footnote="만들면 초대 코드가 생겨요. 친구에게 코드를 알려 주세요."
          >
            <Link
              to={battleWaitingRoomPath('K7Q2MX')}
              className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-12 w-full items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
            >
              방 만들기
            </Link>
          </SummaryCard>
        </div>
      </div>
    </div>
  )
}
