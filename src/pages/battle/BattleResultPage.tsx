import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getBattleResult } from '@/api/battles'
import { reportUser } from '@/api/social'
import { getMe } from '@/api/users'
import {
  ArrowLeftIcon,
  ChevronRight16Icon,
  RemoveParticipantAltIcon,
} from '@/components/icons/WordmateIcons'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import FinalRankingList from '@/pages/battle/FinalRankingList'
import ReportDialog from '@/pages/battle/ReportDialog'
import ResultPodium from '@/pages/battle/ResultPodium'
import ResultScoreCard from '@/pages/battle/ResultScoreCard'
import {
  questionMeaning,
  rankedPlayers,
  resultHeadline,
  wrongQuestions,
} from '@/pages/battle/battleResultData'
import { reportReasonCode } from '@/pages/battle/reportData'
import { paths } from '@/routes/paths'

export default function BattleResultPage() {
  const { roomId = '' } = useParams()
  const result = useApiQuery(`battles/${roomId}/result`, () => getBattleResult(roomId))
  const me = useApiQuery('me', getMe)
  const sendReport = useApiMutation(reportUser)

  const [reportedIds, setReportedIds] = useState<string[]>([])
  const [reportTarget, setReportTarget] = useState<{ id: string; name: string } | null>(null)

  const detail = result.data
  const ranked = detail ? rankedPlayers(detail, me.data?.userId ?? null) : []
  const myEntry = ranked.find((player) => player.me)
  const wrong = detail ? wrongQuestions(detail.questions) : []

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
          대결 결과
        </h1>
      </header>

      {result.loading && (
        <p className="text-content-secondary mx-auto w-full max-w-[1080px] px-5 text-sm leading-[21px]">
          결과를 불러오는 중
        </p>
      )}

      {result.error && (
        <div className="mx-auto flex w-full max-w-[1080px] flex-col items-start gap-3 px-5">
          <p className="text-error text-sm leading-[21px]">결과를 불러오지 못했어요.</p>
          <button
            type="button"
            onClick={result.reload}
            className="bg-background-subtle text-content hover:bg-background-disabled h-10 rounded-md px-4 text-sm font-bold"
          >
            다시 시도
          </button>
        </div>
      )}

      {detail && (
        <div className="desktop:grid-cols-[400px_584px] mx-auto grid w-full max-w-[1080px] grid-cols-1 gap-x-14 gap-y-10 px-5 pt-2 pb-16">
          <section className="flex min-w-0 flex-col">
            <h2 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
              {resultHeadline(detail.me?.rank ?? myEntry?.rank ?? null)}
            </h2>

            <div className="pt-7">
              <ResultPodium players={ranked} />
            </div>

            <div className="pt-7">
              <ResultScoreCard
                score={detail.me?.score ?? myEntry?.score ?? 0}
                correct={myEntry?.correct ?? 0}
                questionCount={detail.settings.questionCount}
                earnedXp={detail.me?.xp.earned ?? 0}
              />
            </div>
          </section>

          <section className="flex min-w-0 flex-col">
            <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
              전체 순위
            </h2>

            <p aria-live="polite" className="sr-only">
              {reportedIds.length > 0 && `${reportedIds.length}명 신고를 보냈어요.`}
            </p>

            <div className="pt-2">
              <FinalRankingList
                players={ranked}
                reportedIds={reportedIds}
                onReport={(player) => setReportTarget({ id: player.id, name: player.name })}
              />
            </div>

            {sendReport.error && (
              <p className="text-error pt-2 text-[13px] leading-[19.5px]">
                신고를 보내지 못했어요. 다시 시도해주세요.
              </p>
            )}

            <div className="flex items-center justify-between gap-2 pt-7">
              <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">
                틀린 단어 {wrong.length}
              </h2>
              <Link
                to={paths.wrongNotes}
                className="text-content-muted hover:text-content-secondary flex items-center gap-0.5 text-[13px] leading-5 font-semibold tracking-[-0.15px]"
              >
                오답노트로
                <ChevronRight16Icon />
              </Link>
            </div>

            {wrong.length === 0 && (
              <p className="text-content-secondary pt-2 text-sm leading-[21px] tracking-[-0.15px]">
                틀린 단어가 없어요. 다음 대결도 이대로 가볼까요?
              </p>
            )}

            <ul className="flex flex-col pt-2">
              {wrong.map((question) => (
                <li key={question.index} className="flex items-center gap-3.5 py-3.5">
                  <span className="bg-error flex size-6 shrink-0 items-center justify-center rounded-2xl">
                    <RemoveParticipantAltIcon />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="text-content truncate text-[17px] leading-[25.5px] font-bold tracking-[-0.17px]">
                      {question.word.english}
                    </p>
                    <p className="text-content-secondary truncate pt-0.5 text-sm leading-[21px] tracking-[-0.15px]">
                      {questionMeaning(question)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      {reportTarget && (
        <ReportDialog
          playerName={reportTarget.name}
          onClose={() => setReportTarget(null)}
          onSubmit={async (report) => {
            const target = reportTarget
            setReportTarget(null)
            const sent = await sendReport.run({
              targetId: target.id,
              reason: reportReasonCode[report.reasonId] ?? 'OTHER',
              detail: report.detail || undefined,
              battleId: roomId,
            })
            if (sent) setReportedIds((prev) => [...prev, target.id])
          }}
        />
      )}
    </div>
  )
}
