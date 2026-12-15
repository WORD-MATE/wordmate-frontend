import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import SummaryCard from '@/components/cards/SummaryCard'
import { handleRadioGroupKeys } from '@/components/controls/radioGroupKeys'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { ArrowLeftIcon, CheckIcon } from '@/components/icons/WordmateIcons'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import { createBattleRoom, type BattleQuestionType } from '@/api/battles'
import MemberCountField from '@/pages/battle/MemberCountField'
import { getBattlePacks, packCaption } from '@/pages/battle/battlePacks'
import {
  apiQuestionCount,
  apiTimeLimit,
  estimatedRoomMinutes,
  questionCountOptions,
  questionTypeOptions,
  roomSettingsSummary,
  secondsOptions,
  type RoomQuestionCountId,
  type RoomSecondsId,
} from '@/pages/battle/createRoomData'
import { battleWaitingRoomPath, paths } from '@/routes/paths'

const sectionHeadingClass =
  'text-content-secondary text-sm leading-[21px] font-bold tracking-[-0.15px]'

export default function CreateRoomPage() {
  const navigate = useNavigate()
  const packs = useApiQuery('battles/packs', getBattlePacks)
  const create = useApiMutation(createBattleRoom)

  const [packId, setPackId] = useState('')
  const [questionType, setQuestionType] = useState<BattleQuestionType>('KO_TO_EN_CHOICE')
  const [questionCount, setQuestionCount] = useState<RoomQuestionCountId>('10')
  const [seconds, setSeconds] = useState<RoomSecondsId>('10')
  const [members, setMembers] = useState(8)

  const packList = packs.data ?? []
  const currentPackId = packId || (packList[0]?.packId ?? '')
  const selectedPack = packList.find((pack) => pack.packId === currentPackId)
  const questions = Number(questionCount)
  const secondsPerQuestion = Number(seconds)
  const summary = roomSettingsSummary(questionType, questions, secondsPerQuestion)

  const summaryRows = [
    { term: '단어팩', description: selectedPack?.name ?? '-' },
    { term: '문제 방식', description: summary.direction },
    { term: '문항', description: `${questions}문항 · ${secondsPerQuestion}초` },
    {
      term: '예상 시간',
      description: `약 ${estimatedRoomMinutes(questions, secondsPerQuestion)}분`,
    },
    { term: '인원', description: `최대 ${members}명` },
  ]

  const submit = async () => {
    if (!selectedPack) return

    const room = await create.run({
      packId: selectedPack.packId,
      questionType,
      questionCount: apiQuestionCount[questionCount],
      timeLimitSec: apiTimeLimit[seconds],
      maxParticipants: members,
    })

    if (room) navigate(battleWaitingRoomPath(room.inviteCode))
  }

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

            {packs.loading && (
              <p className="text-content-secondary text-sm leading-[21px]">단어팩을 불러오는 중</p>
            )}

            {packs.error && (
              <div className="flex items-center gap-3">
                <p className="text-error text-sm leading-[21px]">단어팩을 불러오지 못했어요.</p>
                <button
                  type="button"
                  onClick={packs.reload}
                  className="bg-background-subtle text-content hover:bg-background-disabled h-9 rounded-sm px-3.5 text-[13px] font-bold"
                >
                  다시 시도
                </button>
              </div>
            )}

            {!packs.loading && !packs.error && packList.length === 0 && (
              <p className="text-content-secondary text-sm leading-[21px]">
                단어 10개 이상인 단어팩이 없어요. 단어팩에 단어를 먼저 넣어 주세요.
              </p>
            )}

            {packList.length > 0 && (
              <div
                role="radiogroup"
                aria-label="단어팩"
                onKeyDown={handleRadioGroupKeys}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2"
              >
                {packList.map((pack) => {
                  const selected = pack.packId === currentPackId

                  return (
                    <button
                      key={pack.packId}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      tabIndex={selected ? 0 : -1}
                      onClick={() => setPackId(pack.packId)}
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
            )}
          </section>

          <section className="flex flex-col items-start gap-2.5">
            <h2 className={sectionHeadingClass}>문제 방식</h2>
            <SegmentedTabs
              label="문제 방식"
              options={questionTypeOptions}
              value={questionType}
              onChange={setQuestionType}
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
            <div className="flex w-full flex-col gap-2">
              <button
                type="button"
                onClick={submit}
                disabled={!selectedPack || create.pending}
                className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted flex h-12 w-full items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold disabled:cursor-not-allowed"
              >
                {create.pending ? '만드는 중' : '방 만들기'}
              </button>
              {create.error && (
                <p className="text-error text-[13px] leading-[19.5px]">
                  방을 만들지 못했어요. 다시 시도해주세요.
                </p>
              )}
            </div>
          </SummaryCard>
        </div>
      </div>
    </div>
  )
}
