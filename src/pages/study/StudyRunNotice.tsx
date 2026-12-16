import { Link } from 'react-router-dom'
import { studySettingsPath, wordPackDetailPath } from '@/routes/paths'

type StudyRunNoticeProps = {
  title: string
  packId: string
  toSettings?: boolean
}

export default function StudyRunNotice({ title, packId, toSettings = false }: StudyRunNoticeProps) {
  return (
    <section className="mx-auto flex w-full max-w-[1160px] flex-col items-center gap-3 py-20 text-center">
      <h1 className="text-content text-xl font-bold">{title}</h1>
      <Link
        to={toSettings ? studySettingsPath(packId) : wordPackDetailPath(packId)}
        className="text-content font-semibold underline"
      >
        {toSettings ? '학습 설정으로' : '단어팩으로 돌아가기'}
      </Link>
    </section>
  )
}
