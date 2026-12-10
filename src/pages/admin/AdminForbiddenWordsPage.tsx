import { useState } from 'react'
import AdminIcon from '@/pages/admin/AdminIcon'
import { AdminPageHeader, AdminSection } from '@/pages/admin/AdminUi'
import {
  findForbiddenWord,
  forbiddenWords,
  LIMITS,
  normalizeWord,
  type ForbiddenWord,
  type ForbiddenWordType,
} from '@/pages/admin/adminData'
import {
  buttonClass,
  columnsClass,
  emptyTextClass,
  errorTextClass,
  inputClass,
  inputClassFor,
  noteTextClass,
  stackClass,
} from '@/pages/admin/adminStyles'
import { useAdminToast } from '@/pages/admin/adminToast'

type WordSectionProps = {
  type: ForbiddenWordType
  words: ForbiddenWord[]
  onAdd: (word: string) => void
  onRemove: (wordId: string) => void
}

function WordSection({ type, words, onAdd, onRemove }: WordSectionProps) {
  const [input, setInput] = useState('')
  const forbidden = type === 'FORBIDDEN'
  const list = words.filter((word) => word.type === type)
  const value = input.trim()
  const normalized = normalizeWord(value)
  const name = forbidden ? '금칙어' : '허용 단어'

  const existing = normalized
    ? words.find((word) => normalizeWord(word.word) === normalized)
    : undefined
  const error = !value
    ? null
    : !normalized
      ? '숫자·기호만으로는 등록할 수 없어요'
      : existing
        ? existing.type === type
          ? `이미 등록된 단어예요 (${existing.word})`
          : `${existing.type === 'FORBIDDEN' ? '금칙어' : '허용 단어'}에 이미 있어요 (${existing.word})`
        : null
  const canAdd = Boolean(value) && error === null

  return (
    <AdminSection
      title={name}
      count={list.length}
      description={
        forbidden
          ? '이 단어가 들어가면 저장할 수 없어요'
          : '금칙어를 품고 있지만 정상인 단어 · 예: assume'
      }
    >
      <form
        className="flex gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!canAdd) return
          onAdd(value)
          setInput('')
        }}
      >
        <input
          className={inputClassFor('field')}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          maxLength={LIMITS.word}
          placeholder={`추가할 ${name}`}
          aria-label={`${name} 추가`}
          aria-invalid={error !== null}
        />
        <button type="submit" className={buttonClass('secondary', 'field')} disabled={!canAdd}>
          <AdminIcon name="plus" size={16} />
          추가
        </button>
      </form>
      {error && <p className={errorTextClass}>{error}</p>}
      {list.length > 0 ? (
        <ul aria-label={`${name} 목록`} className="flex flex-wrap gap-1.5">
          {list.map((word) => (
            <li
              key={word.wordId}
              className="bg-background-subtle text-content inline-flex h-8 items-center gap-0.5 rounded-md pr-1 pl-3 text-sm font-medium"
            >
              <span>{word.word}</span>
              <button
                type="button"
                aria-label={`${word.word} 삭제`}
                onClick={() => onRemove(word.wordId)}
                className="text-content-muted hover:bg-background-disabled hover:text-content grid size-6 place-items-center rounded-sm"
              >
                <AdminIcon name="close" size={14} />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className={emptyTextClass}>등록된 단어가 없어요</p>
      )}
    </AdminSection>
  )
}

export default function AdminForbiddenWordsPage() {
  const showToast = useAdminToast()
  const [words, setWords] = useState(forbiddenWords)
  const [test, setTest] = useState('')

  const hit = test.trim() ? findForbiddenWord(test, words) : undefined

  const add = (type: ForbiddenWordType) => (word: string) => {
    setWords((prev) => [{ wordId: `f${Date.now()}`, word, type, updatedAt: '2026-11-08' }, ...prev])
    showToast(`“${word}”을 등록했어요 · 바로 적용돼요`)
  }

  const remove = (wordId: string) => {
    const removed = words.find((word) => word.wordId === wordId)
    setWords((prev) => prev.filter((word) => word.wordId !== wordId))
    if (removed) showToast(`“${removed.word}”을 삭제했어요`)
  }

  return (
    <div>
      <AdminPageHeader
        title="금칙어"
        description="공유 단어팩의 이름·설명·단어에 적용 · 신고·문의 내용에는 적용하지 않아요"
      />

      <div className={columnsClass}>
        <div className={stackClass}>
          <WordSection type="FORBIDDEN" words={words} onAdd={add('FORBIDDEN')} onRemove={remove} />
          <WordSection type="ALLOWED" words={words} onAdd={add('ALLOWED')} onRemove={remove} />
        </div>

        <AdminSection
          title="검사해 보기"
          description="띄어쓰기·숫자·특수문자로 우회해도 걸리는지 확인"
        >
          <input
            className={inputClass}
            value={test}
            maxLength={LIMITS.body}
            onChange={(event) => setTest(event.target.value)}
            placeholder="예: 시 1 발 단어장"
            aria-label="검사할 문장"
          />
          {hit !== undefined && (
            <p
              role="status"
              className={`flex items-center gap-2 text-sm font-medium ${
                hit ? 'text-error' : 'text-content'
              }`}
            >
              {hit ? <AdminIcon name="close" size={16} /> : <AdminIcon name="check" size={16} />}
              {hit ? `“${hit.word}”이 들어 있어 저장할 수 없어요` : '저장할 수 있어요'}
            </p>
          )}
          <p className={noteTextClass}>엑셀 일괄 등록은 추후 제공</p>
        </AdminSection>
      </div>
    </div>
  )
}
