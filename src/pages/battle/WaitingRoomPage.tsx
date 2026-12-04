import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeftIcon,
  ParticipantIcon,
  RemoveParticipantIcon,
} from '@/components/icons/WordmateIcons'
import InvitationPanel from '@/pages/battle/InvitationPanel'
import { initialParticipants, inviteLink, waitingRoom } from '@/pages/battle/waitingRoomData'
import { useParams } from 'react-router-dom'
import { battleLivePath, paths } from '@/routes/paths'

export default function WaitingRoomPage() {
  const { roomId = waitingRoom.code } = useParams()
  const [participants, setParticipants] = useState(initialParticipants)

  const remove = (id: string) =>
    setParticipants((prev) => prev.filter((participant) => participant.id !== id))

  const emptySlots = Math.max(0, waitingRoom.capacity - participants.length)
  const filledPercent = (participants.length / waitingRoom.capacity) * 100

  return (
    <div className="bg-background min-h-dvh">
      <header className="flex h-18 items-center gap-1 px-5 sm:px-8">
        <Link
          to={paths.battle}
          aria-label="대결로 돌아가기"
          className="hover:bg-background-subtle flex size-10 shrink-0 items-center justify-center rounded-md"
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="text-content text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
          대기실
        </h1>
      </header>

      <div className="mx-auto flex w-full max-w-[1080px] flex-col gap-8 px-5 pb-16">
        <InvitationPanel
          code={waitingRoom.code}
          link={inviteLink(waitingRoom.code)}
          packName={waitingRoom.packName}
          direction={waitingRoom.direction}
          questions={waitingRoom.questions}
        />

        <section className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
              참가자 {participants.length} / {waitingRoom.capacity}명
            </h2>
            <p className="text-content-muted text-[13px] leading-5 tracking-[-0.15px]">
              참가자의 ✕를 눌러 내보낼 수 있어요
            </p>
          </div>

          <div
            role="progressbar"
            aria-label="참가자 수"
            aria-valuemin={0}
            aria-valuemax={waitingRoom.capacity}
            aria-valuenow={participants.length}
            className="bg-background-disabled mt-3 h-1 overflow-clip rounded-xs"
          >
            <div className="bg-brand h-full" style={{ width: `${filledPercent}%` }} />
          </div>

          <ul className="desktop:grid-cols-4 grid grid-cols-2 gap-3 pt-4 sm:grid-cols-3">
            {participants.map((participant) => (
              <li
                key={participant.id}
                className="bg-background-card relative flex flex-col items-center gap-0.5 rounded-lg px-3 pt-5 pb-4"
              >
                {participant.host && (
                  <span className="bg-brand text-content-on-accent absolute top-3 left-3 rounded-xs px-1.5 py-0.5 text-xs leading-[18px] font-bold">
                    방장
                  </span>
                )}

                {!participant.host && (
                  <button
                    type="button"
                    onClick={() => remove(participant.id)}
                    aria-label={`${participant.name} 내보내기`}
                    className="hover:bg-background-subtle absolute top-1 right-1 flex size-8 items-center justify-center rounded-md"
                  >
                    <RemoveParticipantIcon />
                  </button>
                )}

                <span className="bg-content/7 mb-2 flex size-[52px] items-center justify-center overflow-clip rounded-md">
                  <ParticipantIcon />
                </span>
                <span className="text-content text-center text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
                  {participant.name}
                </span>
                <span className="text-content-muted text-center text-xs leading-[18px] tracking-[-0.15px]">
                  {participant.caption}
                </span>
              </li>
            ))}

            {Array.from({ length: emptySlots }, (_, index) => (
              <li
                key={`empty-${index}`}
                className="bg-background-card flex flex-col items-center justify-center gap-2 rounded-lg px-3 py-5"
              >
                <span className="bg-content/4 flex size-[52px] items-center justify-center rounded-md opacity-60">
                  <ParticipantIcon />
                </span>
                <span className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">
                  기다리는 중
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div className="flex justify-center">
          {participants.length >= 2 ? (
            <Link
              to={battleLivePath(roomId)}
              className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-14 w-full max-w-[480px] items-center justify-center rounded-md px-5 text-base leading-6 font-bold"
            >
              {participants.length}명으로 시작하기
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="bg-background-disabled text-content-muted h-14 w-full max-w-[480px] cursor-not-allowed rounded-md px-5 text-base leading-6 font-bold"
            >
              {participants.length}명으로 시작하기
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
