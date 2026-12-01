import { Link } from 'react-router-dom'
import { ArrowRightAltIcon } from '@/components/icons/WordmateIcons'
import { accuracyOf, wrongCountOf, type StudySession } from '@/pages/study-log/studyLogData'
import { multipleChoiceStudyPath, paths } from '@/routes/paths'

function Row({ term, description }: { term: string; description: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-content-muted text-sm leading-[21px] tracking-[-0.15px]">{term}</dt>
      <dd className="text-content pl-10 text-sm leading-[21px] font-semibold tracking-[-0.15px]">
        {description}
      </dd>
    </div>
  )
}

export default function SessionResultCard({ session }: { session: StudySession }) {
  const wrong = wrongCountOf(session)

  return (
    <section aria-label="결과" className="bg-background-card flex flex-col gap-3 rounded-lg p-5">
      <h2 className="text-content text-base leading-6 font-bold tracking-[-0.15px]">결과</h2>

      <p className="flex items-baseline gap-1">
        <span className="text-content text-[44px] leading-[44px] font-extrabold tracking-[-1.76px]">
          {accuracyOf(session)}
        </span>
        <span className="text-content-secondary text-lg leading-[18px] font-extrabold tracking-[-1.76px]">
          %
        </span>
      </p>

      <dl className="flex flex-col gap-2.5 pt-[19px] pb-[23px]">
        <Row term="정답" description={`${session.correct}개`} />
        <Row term="오답" description={`${wrong}개`} />
        <Row term="획득 XP" description={`+${session.xp} XP`} />
      </dl>

      <Link
        to={paths.wrongNotes}
        className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
      >
        틀린 {wrong}개 다시 풀기
      </Link>

      <Link
        to={multipleChoiceStudyPath('suneung-12')}
        className="bg-background-subtle text-content hover:bg-background-disabled flex h-12 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
      >
        같은 설정으로 다시 풀기
      </Link>

      <Link
        to={paths.wrongNotes}
        className="text-content-muted flex items-center justify-center gap-0.5 text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]"
      >
        오답노트에서 보기
        <ArrowRightAltIcon />
      </Link>
    </section>
  )
}
