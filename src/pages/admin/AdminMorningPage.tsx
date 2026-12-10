import { useId, useState } from 'react'
import {
  AdminDialog,
  AdminPageHeader,
  AdminSection,
  AdminTag,
  DetailPanel,
  Divider,
  InboxItem,
  InboxList,
  KeyValueList,
} from '@/pages/admin/AdminUi'
import {
  dotDate,
  LIMITS,
  morningContents,
  morningStatusLabel,
  type MorningContent,
  type MorningStatus,
} from '@/pages/admin/adminData'
import {
  buttonClass,
  emptyTextClass,
  errorTextClass,
  evenColumnsClass,
  fieldLabelClass,
  inboxClass,
  inputClass,
  noteTextClass,
  textareaClass,
  textareaClassFor,
} from '@/pages/admin/adminStyles'
import AdminIcon from '@/pages/admin/AdminIcon'
import { useAdminToast } from '@/pages/admin/adminToast'

type Draft = {
  english: string
  korean: string
  keywords: string
  blank: string
}

function parseMorningPost(text: string): Draft {
  const lines = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
  return {
    english: lines[0] ?? '',
    korean: lines[1] ?? '',
    keywords: lines.slice(2).join('\n'),
    blank: (lines[2] ?? '').split(/[-:]/)[0].trim(),
  }
}

const steps: MorningStatus[] = ['PENDING_REVIEW', 'SCHEDULED', 'PUBLISHED']

const placeholder = [
  'Progress, not perfection, is what matters.',
  '완벽함이 아니라 나아가는 것이 중요하다.',
  'progress - 진전, 발전',
  'perfection - 완벽',
  'matter - 중요하다',
].join('\n')

const toKeywords = (text: string) =>
  text
    .split('\n')
    .map((line) => line.split(/[-:]/)[0].trim())
    .filter(Boolean)

type NewMorningProps = {
  existingDates: string[]
  onBack: () => void
  onCreate: (content: Omit<MorningContent, 'morningId' | 'status'>) => void
}

function NewMorning({ existingDates, onBack, onCreate }: NewMorningProps) {
  const baseId = useId()
  const [date, setDate] = useState('2026-11-11')
  const [raw, setRaw] = useState('')
  const [draft, setDraft] = useState<Draft | null>(null)
  const [confirmReplace, setConfirmReplace] = useState(false)

  const duplicate = existingDates.includes(date)
  const blankOk =
    !draft || !draft.blank || draft.english.toLowerCase().includes(draft.blank.toLowerCase())
  const ready = Boolean(
    date &&
    draft &&
    draft.english.trim() &&
    draft.korean.trim() &&
    toKeywords(draft.keywords).length > 0 &&
    draft.blank.trim() &&
    blankOk,
  )

  const create = () => {
    if (!draft) return
    onCreate({
      date,
      english: draft.english.trim(),
      korean: draft.korean.trim(),
      keywords: toKeywords(draft.keywords),
      blank: draft.blank.trim(),
    })
  }

  const submit = () => {
    if (!ready) return
    if (duplicate) setConfirmReplace(true)
    else create()
  }

  const field = (key: keyof Draft) => `${baseId}-${key}`

  return (
    <div>
      <AdminPageHeader
        title="새 문장 등록"
        description="붙여넣고 분석하면 문장·뜻·핵심 어휘로 나눠 줘요 · 등록하면 검수 대기"
        back={{ label: '오늘의 문장', onClick: onBack }}
      />

      <div className={evenColumnsClass}>
        <AdminSection title="1. 게시물 붙여넣기">
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${baseId}-date`} className={fieldLabelClass}>
                게시 날짜
              </label>
              <input
                id={`${baseId}-date`}
                type="date"
                className={inputClass}
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
              {!date && <p className={errorTextClass}>게시 날짜를 골라 주세요</p>}
              {duplicate && (
                <p className={errorTextClass}>
                  이 날짜에 이미 문장이 있어요. 등록하면 교체할지 물어봐요.
                </p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor={`${baseId}-raw`} className={fieldLabelClass}>
                게시물 내용
              </label>
              <textarea
                id={`${baseId}-raw`}
                className={textareaClassFor('min-h-50')}
                maxLength={LIMITS.body}
                value={raw}
                onChange={(event) => setRaw(event.target.value)}
                placeholder={placeholder}
              />
              <p className={noteTextClass}>
                링크나 파일로는 가져오지 않아요. 외부 게시물은 저작권·이용 허락을 확인해 주세요.
              </p>
            </div>
            <div>
              <button
                type="button"
                className={buttonClass('secondary')}
                disabled={!raw.trim()}
                onClick={() => setDraft(parseMorningPost(raw))}
              >
                분석하기
              </button>
            </div>
          </div>
        </AdminSection>

        <AdminSection title="2. 확인하고 고치기">
          {!draft ? (
            <p className={emptyTextClass}>
              왼쪽에 붙여넣고 분석하기를 누르면 여기에 나눠서 보여줘요
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {(
                [
                  ['english', '영어 문장'],
                  ['korean', '뜻'],
                ] as const
              ).map(([key, label]) => (
                <div key={key} className="flex flex-col gap-1.5">
                  <label htmlFor={field(key)} className={fieldLabelClass}>
                    {label}
                  </label>
                  <input
                    id={field(key)}
                    maxLength={LIMITS.shortText * 2}
                    className={inputClass}
                    value={draft[key]}
                    onChange={(event) => setDraft({ ...draft, [key]: event.target.value })}
                  />
                </div>
              ))}
              <div className="flex flex-col gap-1.5">
                <label htmlFor={field('keywords')} className={fieldLabelClass}>
                  핵심 어휘 (줄마다 “단어 - 뜻”)
                </label>
                <textarea
                  id={field('keywords')}
                  className={textareaClass}
                  value={draft.keywords}
                  onChange={(event) => setDraft({ ...draft, keywords: event.target.value })}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor={field('blank')} className={fieldLabelClass}>
                  빈칸 채우기 정답
                </label>
                <input
                  id={field('blank')}
                  maxLength={LIMITS.word}
                  className={inputClass}
                  value={draft.blank}
                  onChange={(event) => setDraft({ ...draft, blank: event.target.value })}
                />
                {!blankOk && <p className={errorTextClass}>빈칸 정답이 문장 안에 없어요</p>}
              </div>
              <div>
                <button
                  type="button"
                  className={buttonClass('primary')}
                  disabled={!ready}
                  onClick={submit}
                >
                  등록 (검수 대기)
                </button>
              </div>
            </div>
          )}
        </AdminSection>
      </div>

      {confirmReplace && (
        <AdminDialog
          title={`${dotDate(date)} 문장을 바꿀까요?`}
          description="이 날짜에 등록된 문장이 새 문장으로 바뀌고, 다시 검수 대기가 돼요."
          confirmLabel="바꾸기"
          onClose={() => setConfirmReplace(false)}
          onConfirm={() => {
            setConfirmReplace(false)
            create()
          }}
        />
      )}
    </div>
  )
}

export default function AdminMorningPage() {
  const showToast = useAdminToast()
  const [items, setItems] = useState(morningContents)
  const [mode, setMode] = useState<'list' | 'new'>('list')
  const [selectedId, setSelectedId] = useState(morningContents[0].morningId)

  const selected = items.find((item) => item.morningId === selectedId)

  const setStatus = (id: string, status: MorningStatus) =>
    setItems((prev) => prev.map((item) => (item.morningId === id ? { ...item, status } : item)))

  if (mode === 'new') {
    return (
      <NewMorning
        existingDates={items.map((item) => item.date)}
        onBack={() => setMode('list')}
        onCreate={(content) => {
          const created: MorningContent = {
            ...content,
            morningId: `new-${Date.now()}`,
            status: 'PENDING_REVIEW',
          }

          setItems((prev) =>
            [created, ...prev.filter((item) => item.date !== content.date)].sort((a, b) =>
              b.date.localeCompare(a.date),
            ),
          )
          setSelectedId(created.morningId)
          setMode('list')
          showToast('검수 대기로 등록했어요')
        }}
      />
    )
  }

  return (
    <div>
      <AdminPageHeader
        title="오늘의 문장"
        description="등록 → 검수 → 게시 예약 → 지정한 날 06:00 자동 게시"
        actions={
          <button
            type="button"
            className={buttonClass('primary', 'sm')}
            onClick={() => setMode('new')}
          >
            <AdminIcon name="plus" size={16} />새 문장
          </button>
        }
      />

      <div className={inboxClass}>
        <InboxList label="오늘의 문장 목록">
          {items.map((item) => (
            <InboxItem
              key={item.morningId}
              selected={item.morningId === selectedId}
              onSelect={() => setSelectedId(item.morningId)}
              pendingLabel={item.status === 'PENDING_REVIEW' ? '검수 필요' : undefined}
              category={<span className="tabular-nums">{dotDate(item.date)}</span>}
              when={morningStatusLabel[item.status]}
              title={item.english}
            />
          ))}
        </InboxList>

        {selected && (
          <DetailPanel
            label="문장 상세"
            eyebrow={<span className="tabular-nums">{dotDate(selected.date)} 06:00 게시</span>}
            title={selected.english}
            tag={
              <AdminTag tone={selected.status === 'SCHEDULED' ? 'accent' : 'default'}>
                {morningStatusLabel[selected.status]}
              </AdminTag>
            }
          >
            <ol aria-label="진행 단계" className="flex gap-1">
              {steps.map((step, index) => {
                const done = steps.indexOf(selected.status) >= index
                return (
                  <li
                    key={step}
                    aria-current={step === selected.status ? 'step' : undefined}
                    className={`flex min-w-0 flex-1 items-center gap-1.5 border-t-2 pt-2 text-[13px] whitespace-nowrap ${
                      done
                        ? 'border-content text-content font-medium'
                        : 'border-background-disabled text-content-muted'
                    }`}
                  >
                    <span className="tabular-nums">{index + 1}</span>
                    {morningStatusLabel[step]}
                  </li>
                )
              })}
            </ol>

            <KeyValueList
              items={[
                { label: '뜻', value: selected.korean },
                { label: '핵심 어휘', value: selected.keywords.join(' · ') },
                ...(selected.blank ? [{ label: '빈칸 정답', value: selected.blank }] : []),
                { label: '퀴즈', value: '빈칸 1 · 뜻 1 · 질문형 1' },
                {
                  label: '참여',
                  value: (
                    <span className="tabular-nums">
                      {selected.status === 'PUBLISHED' ? '213명 · 평균 2.4/3' : '-'}
                    </span>
                  ),
                },
              ]}
            />

            <Divider />

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              {selected.status === 'PENDING_REVIEW' && (
                <button
                  type="button"
                  className={buttonClass('primary', 'sm')}
                  onClick={() => {
                    setStatus(selected.morningId, 'SCHEDULED')
                    showToast('게시 예약했어요')
                  }}
                >
                  검수 완료 · 게시 예약
                </button>
              )}
              {selected.status === 'SCHEDULED' && (
                <button
                  type="button"
                  className={buttonClass('secondary', 'sm')}
                  onClick={() => {
                    setStatus(selected.morningId, 'PENDING_REVIEW')
                    showToast('게시 예약을 취소했어요')
                  }}
                >
                  예약 취소
                </button>
              )}
              <button
                type="button"
                className={buttonClass('secondary', 'sm')}
                onClick={() => showToast('수정 화면은 등록 화면과 같아요')}
              >
                <AdminIcon name="edit" size={16} />
                수정
              </button>
            </div>
            {selected.status === 'PUBLISHED' && (
              <p className={noteTextClass}>게시 후 수정해도 이미 푼 사용자 기록은 그대로예요</p>
            )}
          </DetailPanel>
        )}
      </div>
    </div>
  )
}
