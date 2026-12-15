import { useId, useRef, useState, type FormEvent } from 'react'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'

const MAX_LENGTH = 30

type NewWordPackDialogProps = {
  pending?: boolean
  error?: boolean
  onClose: () => void
  onCreate: (name: string) => void
}

export default function NewWordPackDialog({
  pending = false,
  error = false,
  onClose,
  onCreate,
}: NewWordPackDialogProps) {
  const [name, setName] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useDialogBehavior(onClose, inputRef)
  const baseId = useId()
  const titleId = `${baseId}-title`
  const nameId = `${baseId}-name`
  const counterId = `${baseId}-counter`

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmedName = name.trim()
    if (trimmedName) onCreate(trimmedName)
  }

  return (
    <div
      className="bg-overlay/45 fixed inset-0 z-40 flex items-center justify-center p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={dialogRef}
        tabIndex={-1}
        className="bg-background flex w-full max-w-[480px] flex-col rounded-lg p-7"
      >
        <h2
          id={titleId}
          className="text-content text-[19px] leading-[28.5px] font-extrabold tracking-[-0.15px]"
        >
          새 단어팩
        </h2>

        <form onSubmit={submit}>
          <div className="flex flex-col gap-2 pt-4">
            <label
              htmlFor={nameId}
              className="text-content-secondary text-[13px] leading-[19.5px] font-semibold tracking-[-0.15px]"
            >
              이름
            </label>
            <input
              ref={inputRef}
              id={nameId}
              value={name}
              maxLength={MAX_LENGTH}
              aria-describedby={counterId}
              onChange={(event) => setName(event.target.value)}
              placeholder="예: 기말고사 대비"
              className="bg-background-subtle text-content placeholder:text-content-muted focus-visible:ring-content h-[50px] rounded-md px-3.5 text-[15px] outline-none focus-visible:ring-2"
            />
            <p
              id={counterId}
              className="text-content-muted text-xs leading-[18px] tracking-[-0.15px]"
            >
              {name.length}/{MAX_LENGTH}
            </p>
            {error && (
              <p role="status" className="text-error text-[13px] leading-[19.5px]">
                단어팩을 만들지 못했어요. 다시 시도해 주세요.
              </p>
            )}
          </div>

          <div className="flex gap-2 pt-6">
            <button
              type="button"
              onClick={onClose}
              className="bg-background-subtle text-content hover:bg-background-disabled h-12 flex-1 rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={pending || name.trim().length === 0}
              className="bg-brand text-content-on-accent enabled:hover:bg-brand-strong disabled:bg-background-disabled disabled:text-content-muted h-12 flex-1 rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
            >
              {pending ? '만드는 중' : '만들기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
