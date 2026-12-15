import { flashcardStudyPath, multipleChoiceStudyPath, typingStudyPath } from '@/routes/paths'
import type { LearningModeId } from '@/pages/study/studySettingsData'

export const studyRunPath = (packId: string, mode: LearningModeId, sessionId: string) => {
  const base: Record<LearningModeId, string> = {
    flashcards: flashcardStudyPath(packId),
    'multiple-choice': multipleChoiceStudyPath(packId),
    typing: typingStudyPath(packId),
  }

  return `${base[mode]}?session=${encodeURIComponent(sessionId)}`
}
