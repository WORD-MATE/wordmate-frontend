import { Link, useParams } from 'react-router-dom'
import { getBattleRoom } from '@/api/battles'
import { getMe } from '@/api/users'
import { ArrowLeftIcon, ParticipantIcon } from '@/components/icons/WordmateIcons'
import { useApiQuery } from '@/hooks/useApiQuery'
import InvitationPanel from '@/pages/battle/InvitationPanel'
import { roomSettingsSummary } from '@/pages/battle/createRoomData'
import {
  activeParticipants,
  participantCaption,
  participantName,
} from '@/pages/battle/waitingRoomData'
import { battleLivePath, paths } from '@/routes/paths'

export default function WaitingRoomPage() {
  const { roomId = '' } = useParams()
  const room = useApiQuery(`battles/rooms/${roomId}`, () => getBattleRoom(roomId))
  const me = useApiQuery('me', getMe)

  const data = room.data
  const participants = data ? activeParticipants(data.participants) : []
  const capacity = data?.settings.maxParticipants ?? 0
  const filledPercent = capacity === 0 ? 0 : (participants.length / capacity) * 100
  const emptySlots = Math.max(0, capacity - participants.length)
  const myUserId = me.data?.userId ?? null
  const summary = data
    ? roomSettingsSummary(
        data.settings.questionType,
        data.settings.questionCount,
        data.settings.timeLimitSec,
      )
    : null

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
        {room.loading && (
          <p className="text-content-secondary text-sm leading-[21px]">대기실을 불러오는 중</p>
        )}

        {room.error && (
          <div className="flex flex-col items-start gap-3">
            <p className="text-error text-sm leading-[21px]">
              대기실을 불러오지 못했어요. 코드가 맞는지 확인해 주세요.
            </p>
            <button
              type="button"
              onClick={room.reload}
              className="bg-background-subtle text-content hover:bg-background-disabled h-10 rounded-md px-4 text-sm font-bold"
            >
              다시 시도
            </button>
          </div>
        )}

        {data && (
          <>
            <InvitationPanel
              code={data.inviteCode}
              link={data.inviteUrl}
              packName={data.settings.packName}
              direction={summary?.direction ?? '-'}
              questions={summary?.questions ?? '-'}
            />

            <section className="flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
                  참가자 {participants.length} / {capacity}명
                </h2>
                <button
                  type="button"
                  onClick={room.reload}
                  className="text-content-muted hover:text-content-secondary text-[13px] leading-5 font-semibold tracking-[-0.15px]"
                >
                  새로고침
                </button>
              </div>

              <div
                role="progressbar"
                aria-label="참가자 수"
                aria-valuemin={0}
                aria-valuemax={capacity}
                aria-valuenow={participants.length}
                className="bg-background-disabled mt-3 h-1 overflow-clip rounded-xs"
              >
                <div className="bg-brand h-full" style={{ width: `${filledPercent}%` }} />
              </div>

              <ul className="desktop:grid-cols-4 grid grid-cols-2 gap-3 pt-4 sm:grid-cols-3">
                {participants.map((participant) => (
                  <li
                    key={participant.user.userId}
                    className="bg-background-card relative flex flex-col items-center gap-0.5 rounded-lg px-3 pt-5 pb-4"
                  >
                    {participant.isHost && (
                      <span className="bg-brand text-content-on-accent absolute top-3 left-3 rounded-xs px-1.5 py-0.5 text-xs leading-[18px] font-bold">
                        방장
                      </span>
                    )}

                    <span className="bg-content/7 mb-2 flex size-[52px] items-center justify-center overflow-clip rounded-md">
                      <ParticipantIcon />
                    </span>
                    <span className="text-content text-center text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
                      {participantName(participant.user, myUserId)}
                    </span>
                    <span className="text-content-muted text-center text-xs leading-[18px] tracking-[-0.15px]">
                      {participantCaption(participant.user)}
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
                  to={battleLivePath(data.inviteCode)}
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
          </>
        )}
      </div>
    </div>
  )
}
