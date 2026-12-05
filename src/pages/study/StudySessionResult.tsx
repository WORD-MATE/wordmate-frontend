import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { startStudySession, type StudyCompletion } from '@/api/study'
import type { StudyDirection, StudyMode } from '@/api/types'
import StudyResult from '@/pages/study/StudyResult'
import { studyRunPath } from '@/pages/study/studyRunPath'
import {
  accuracyPercent,
  outcomeCorrect,
  outcomeMeaning,
  outcomeWord,
  xpBlockedLabel,
  type StudyOutcome,
} from '@/pages/study/studySession'
import { learningModeOf } from '@/pages/study/studySettingsData'
import { studySettingsPath } from '@/routes/paths'

type StudySessionResultProps = {
  caption: string
  packId: string
  mode: StudyMode
  direction: StudyDirection
  outcomes: StudyOutcome[]
  completion: StudyCompletion | null
}

export default function StudySessionResult({
  caption,
  packId,
  mode,
  direction,
  outcomes,
  completion,
}: StudySessionResultProps) {
  const navigate = useNavigate()
  const [startError, setStartError] = useState<string | null>(null)

  const flashcard = mode === 'FLASHCARD'
  const localCorrect = outcomes.filter(outcomeCorrect).length
  const correct = flashcard ? (completion?.knownCount ?? localCorrect) : localCorrect
  const wrong = flashcard
    ? (completion?.unknownCount ?? outcomes.length - localCorrect)
    : (completion?.wrongCount ?? outcomes.length - localCorrect)
  const earnedXp = completion?.xp.earned ?? 0
  const blockedReason = completion?.xp.blockedReason ?? null

  const startWrongRound = async () => {
    if (!completion) return
    setStartError(null)

    try {
      const session = await startStudySession({
        source: 'RECORD_WRONG',
        recordId: completion.recordId,
        mode,
        direction,
        shuffle: true,
        force: true,
      })
      navigate(studyRunPath(packId, learningModeOf[mode], session.sessionId))
    } catch {
      setStartError('틀린 단어 학습을 시작하지 못했어요.')
    }
  }

  const footnotes = [
    !flashcard && wrong > 0 ? `틀린 ${wrong}개는 오답노트에 담았어요` : null,
    blockedReason === null ? null : (xpBlockedLabel[blockedReason] ?? null),
    completion?.packCompleteBonus === true ? '단어팩을 모두 끝내 보너스 XP를 받았어요' : null,
    completion?.streak?.increased === true
      ? `연속 학습 ${completion.streak.current}일째예요`
      : null,
    startError,
  ].filter((text): text is string => text !== null)

  return (
    <StudyResult
      caption={caption}
      percent={accuracyPercent(localCorrect, outcomes.length)}
      stats={[
        { label: flashcard ? '알아요' : '정답', value: String(correct) },
        { label: flashcard ? '몰라요' : '오답', value: String(wrong), tone: 'error' },
        { label: '획득 XP', value: earnedXp > 0 ? `+${earnedXp}` : '-' },
      ]}
      items={outcomes.map((outcome) => ({
        id: String(outcome.index),
        word: outcomeWord(outcome, direction),
        meaning: outcomeMeaning(outcome, direction),
        correct: outcomeCorrect(outcome),
      }))}
      filterLabel={flashcard ? '몰라요만' : '틀린 단어만'}
      footnote={footnotes.length > 0 ? footnotes.join(' · ') : undefined}
      primaryAction={
        !flashcard && completion !== null && completion.wrongCount > 0
          ? { label: '틀린 단어만 풀기', onClick: () => void startWrongRound() }
          : undefined
      }
      onRetry={() => navigate(studySettingsPath(packId))}
    />
  )
}
