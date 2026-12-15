import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ChevronDown18Icon } from '@/components/icons/WordmateIcons'
import {
  INQUIRY_BODY_MAX_LENGTH,
  INQUIRY_BODY_MIN_LENGTH,
  inquiryTypeLabel,
  inquiryTypeOptions,
  type InquiryType,
} from '@/pages/my-page/supportData'

type InquiryFormProps = {
  onCancel: () => void
  onSubmit: (inquiry: { type: InquiryType; title: string; body: string }) => void
  pending?: boolean
  error?: string | null
}

export default function InquiryForm({
  onCancel,
  onSubmit,
  pending = false,
  error = null,
}: InquiryFormProps) {
  const [type, setType] = useState<InquiryType | null>(null)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [typeOpen, setTypeOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const typeRef = useRef<HTMLDivElement>(null)
  const baseId = useId()
  const typeId = `${baseId}-type`
  const listId = `${baseId}-type-list`
  const optionId = (index: number) => `${baseId}-type-option-${index}`
  const titleId = `${baseId}-title`
  const bodyId = `${baseId}-body`

  useEffect(() => {
    if (!typeOpen) return

    const handlePointerDown = (event: PointerEvent) => {
      if (!typeRef.current?.contains(event.target as Node)) setTypeOpen(false)
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [typeOpen])

  const openList = () => {
    const selected = inquiryTypeOptions.findIndex((option) => option.id === type)
    setActiveIndex(selected === -1 ? 0 : selected)
    setTypeOpen(true)
  }

  const choose = (index: number) => {
    setType(inquiryTypeOptions[index].id)
    setActiveIndex(index)
    setTypeOpen(false)
  }

  const handleTypeKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Escape') {
      setTypeOpen(false)
      return
    }

    if (!typeOpen) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter') {
        event.preventDefault()
        openList()
      }
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((prev) => Math.min(inquiryTypeOptions.length - 1, prev + 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((prev) => Math.max(0, prev - 1))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(inquiryTypeOptions.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      choose(activeIndex)
    }
  }

  const canSubmit =
    type !== null && title.trim().length > 0 && body.trim().length >= INQUIRY_BODY_MIN_LENGTH

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit || type === null) return
    onSubmit({ type, title: title.trim(), body: body.trim() })
  }

  return (
    <form
      onSubmit={submit}
      aria-label="문의 작성"
      className="bg-background-card flex flex-col gap-4 rounded-lg p-5"
    >
      <div ref={typeRef} className="relative flex flex-col gap-1.5">
        <span id={typeId} className="text-content text-[13px] leading-[19.5px] font-semibold">
          문의 유형
        </span>

        <button
          type="button"
          role="combobox"
          aria-haspopup="listbox"
          aria-expanded={typeOpen}
          aria-controls={listId}
          aria-labelledby={typeId}
          aria-activedescendant={typeOpen ? optionId(activeIndex) : undefined}
          onKeyDown={handleTypeKeyDown}
          onClick={() => (typeOpen ? setTypeOpen(false) : openList())}
          className="bg-background-subtle focus-visible:ring-content flex h-[46px] w-full items-center justify-between gap-3 rounded-md px-3.5 text-left text-[15px] outline-none focus-visible:ring-2"
        >
          <span className={type === null ? 'text-content-muted' : 'text-content'}>
            {type === null ? '선택해 주세요' : inquiryTypeLabel[type]}
          </span>
          <span className={typeOpen ? 'rotate-180' : ''}>
            <ChevronDown18Icon />
          </span>
        </button>

        {typeOpen && (
          <div
            id={listId}
            role="listbox"
            aria-labelledby={typeId}
            className="bg-background border-border-default absolute top-full right-0 left-0 z-10 mt-1 flex flex-col overflow-hidden rounded-md border shadow-[0px_8px_16px_rgba(0,0,0,0.12)]"
          >
            {inquiryTypeOptions.map((option, index) => (
              <div
                key={option.id}
                id={optionId(index)}
                role="option"
                aria-selected={type === option.id}
                onPointerDown={(event) => {
                  event.preventDefault()
                  choose(index)
                }}
                onPointerEnter={() => setActiveIndex(index)}
                className={`flex h-[42px] cursor-pointer items-center px-3.5 text-[15px] ${
                  index === activeIndex ? 'bg-background-subtle' : ''
                } ${type === option.id ? 'text-content font-semibold' : 'text-content'}`}
              >
                {option.label}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={titleId}
          className="text-content text-[13px] leading-[19.5px] font-semibold"
        >
          제목
        </label>
        <input
          id={titleId}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="어떤 문제인지 짧게 적어 주세요"
          className="bg-background-subtle text-content placeholder:text-content-muted focus-visible:ring-content h-[46px] rounded-md px-3.5 text-[15px] outline-none focus-visible:ring-2"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor={bodyId} className="text-content text-[13px] leading-[19.5px] font-semibold">
          내용
        </label>
        <textarea
          id={bodyId}
          value={body}
          maxLength={INQUIRY_BODY_MAX_LENGTH}
          onChange={(event) => setBody(event.target.value)}
          placeholder="언제, 어느 화면에서, 어떤 기기로 썼는지 적어 주면 더 빨리 도와드릴 수 있어요"
          className="bg-background-subtle text-content placeholder:text-content-muted focus-visible:ring-content min-h-[120px] resize-y rounded-md px-3.5 py-3 text-[15px] leading-[23.8px] outline-none focus-visible:ring-2"
        />
        <p className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]">
          {body.length} / {INQUIRY_BODY_MAX_LENGTH} · {INQUIRY_BODY_MIN_LENGTH}자 이상
        </p>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="text-content-secondary hover:text-content flex h-9 items-center justify-center rounded-sm px-3 text-[13px] leading-[19.5px] font-bold"
        >
          취소
        </button>
        <button
          type="submit"
          disabled={!canSubmit || pending}
          className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-9 items-center justify-center rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold disabled:opacity-35"
        >
          {pending ? '보내는 중' : '보내기'}
        </button>
      </div>

      {error !== null && (
        <p role="status" className="text-alert text-[13px] leading-[19.5px]">
          {error}
        </p>
      )}
    </form>
  )
}
