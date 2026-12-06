import { Link, useParams, useSearchParams } from 'react-router-dom'
import ChallengeRun from '@/pages/battle/solo/ChallengeRun'
import PracticeRun from '@/pages/battle/solo/PracticeRun'
import SoloRunLayout from '@/pages/battle/solo/SoloRunLayout'
import { isSoloMode, readPracticeSearch, soloModeTitle } from '@/pages/battle/solo/soloRunData'
import { paths } from '@/routes/paths'

export default function SoloRunPage() {
  const { mode } = useParams()
  const [params] = useSearchParams()
  const soloMode = isSoloMode(mode) ? mode : null
  const practiceBody = soloMode === 'practice' ? readPracticeSearch(params) : null

  if (!soloMode || (soloMode === 'practice' && !practiceBody)) {
    return (
      <SoloRunLayout title="혼자 연습하기">
        <section className="flex flex-col items-center py-16">
          <h2 className="text-content text-[22px] leading-[33px] font-extrabold tracking-[-0.66px]">
            연습 설정을 다시 골라 주세요
          </h2>
          <Link
            to={paths.battle}
            className="bg-brand text-content-on-accent hover:bg-brand-strong mt-6 flex h-12 items-center justify-center rounded-md px-6 text-[15px] leading-[22.5px] font-bold"
          >
            대결로 돌아가기
          </Link>
        </section>
      </SoloRunLayout>
    )
  }

  return (
    <SoloRunLayout title={soloModeTitle[soloMode]}>
      {practiceBody ? <PracticeRun body={practiceBody} /> : <ChallengeRun />}
    </SoloRunLayout>
  )
}
