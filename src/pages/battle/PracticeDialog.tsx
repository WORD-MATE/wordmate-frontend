import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import { useApiQuery } from '@/hooks/useApiQuery'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import type { BattleQuestionType } from '@/api/battles'
import { getBattlePacks, packCaption } from '@/pages/battle/battlePacks'
import {
  questionCountOptions,
  questionTypeOptions,
  secondsOptions,
  type RoomQuestionCountId,
  type RoomSecondsId,
} from '@/pages/battle/createRoomData'
import { soloRunSearch } from '@/pages/battle/solo/soloRunData'
import { battleSoloPath } from '@/routes/paths'

type PracticeDialogProps = {
  onClose: () => void
}

export default function PracticeDialog({ onClose }: PracticeDialogProps) {
  const navigate = useNavigate()
  const dialogRef = useDialogBehavior(onClose)
  const titleId = useId()
  const packs = useApiQuery('battles/packs', getBattlePacks)

  const [packId, setPackId] = useState('')
  const [questionType, setQuestionType] = useState<BattleQuestionType>('KO_TO_EN_CHOICE')
  const [questionCount, setQuestionCount] = useState<RoomQuestionCountId>('10')
  const [seconds, setSeconds] = useState<RoomSecondsId>('10')

  const packList = packs.data ?? []
  const currentPackId = packId || (packList[0]?.packId ?? '')

  const start = () => {
    if (!currentPackId) return
    navigate(
      `${battleSoloPath('practice')}${soloRunSearch({
        packId: currentPackId,
        questionType,
        questionCount,
        seconds,
      })}`,
    )
  }

  return (
    <div
      className="bg-overlay/45 fixed inset-0 z-40 flex items-center justify-center p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        tabIndex={-1}
        className="bg-background flex max-h-full w-full max-w-[480px] flex-col overflow-y-auto rounded-lg p-7"
      >
        <h2
          id={titleId}
          className="text-content text-[19px] leading-[28.5px] font-extrabold tracking-[-0.15px]"
        >
          연습 모드
        </h2>
        <p className="text-content-secondary pt-1.5 text-[15px] leading-[22.5px] tracking-[-0.15px]">
          대결과 같은 방식으로 혼자 풀어요. XP는 쌓이지 않아요.
        </p>

        <div className="flex flex-col gap-2 pt-5">
          <label
            htmlFor={`${titleId}-pack`}
            className="text-content-secondary text-sm leading-[21px] font-bold tracking-[-0.15px]"
          >
            단어팩
          </label>

          {packs.loading && (
            <p className="text-content-secondary text-sm leading-[21px]">단어팩을 불러오는 중</p>
          )}
          {packs.error && (
            <p className="text-error text-sm leading-[21px]">단어팩을 불러오지 못했어요.</p>
          )}
          {!packs.loading && !packs.error && packList.length === 0 && (
            <p className="text-content-secondary text-sm leading-[21px]">
              단어 10개 이상인 단어팩이 없어요.
            </p>
          )}
          {packList.length > 0 && (
            <select
              id={`${titleId}-pack`}
              value={currentPackId}
              onChange={(event) => setPackId(event.target.value)}
              className="bg-background-subtle text-content h-12 rounded-md px-3 text-[15px] font-bold"
            >
              {packList.map((pack) => (
                <option key={pack.packId} value={pack.packId}>
                  {`${pack.name} · ${packCaption(pack)}`}
                </option>
              ))}
            </select>
          )}
        </div>

        <div className="flex flex-col items-start gap-2 pt-5">
          <h3 className="text-content-secondary text-sm leading-[21px] font-bold tracking-[-0.15px]">
            문제 방식
          </h3>
          <SegmentedTabs
            label="문제 방식"
            options={questionTypeOptions}
            value={questionType}
            onChange={setQuestionType}
          />
        </div>

        <div className="flex flex-col items-start gap-2 pt-5">
          <h3 className="text-content-secondary text-sm leading-[21px] font-bold tracking-[-0.15px]">
            문항 수
          </h3>
          <SegmentedTabs
            label="문항 수"
            options={questionCountOptions}
            value={questionCount}
            onChange={setQuestionCount}
          />
        </div>

        <div className="flex flex-col items-start gap-2 pt-5">
          <h3 className="text-content-secondary text-sm leading-[21px] font-bold tracking-[-0.15px]">
            문항당 시간
          </h3>
          <SegmentedTabs
            label="문항당 시간"
            options={secondsOptions}
            value={seconds}
            onChange={setSeconds}
          />
        </div>

        <div className="flex gap-2 pt-7">
          <button
            type="button"
            onClick={onClose}
            className="bg-background-subtle text-content hover:bg-background-disabled h-12 flex-1 rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
          >
            취소
          </button>
          <button
            type="button"
            onClick={start}
            disabled={!currentPackId}
            className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted h-12 flex-1 rounded-md px-5 text-[15px] leading-[22.5px] font-bold disabled:cursor-not-allowed"
          >
            연습 시작
          </button>
        </div>
      </div>
    </div>
  )
}
