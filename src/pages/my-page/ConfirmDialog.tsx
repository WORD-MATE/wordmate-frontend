import { useId, useRef } from 'react'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'

type ConfirmDialogProps = {
  title: string
  description: string
  confirmLabel: string
  destructive?: boolean
  error?: string | null
  pending?: boolean
  onClose: () => void
  onConfirm: () => void
}

export default function ConfirmDialog({
  title,
  description,
  confirmLabel,
  destructive = false,
  error = null,
  pending = false,
  onClose,
  onConfirm,
}: ConfirmDialogProps) {
  const cancelRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useDialogBehavior(onClose, cancelRef)
  const baseId = useId()
  const titleId = `${baseId}-title`
  const descriptionId = `${baseId}-description`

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
        aria-describedby={descriptionId}
        ref={dialogRef}
        tabIndex={-1}
        className="bg-background flex max-h-full w-full max-w-[480px] flex-col overflow-y-auto rounded-lg p-7"
      >
        <h2
          id={titleId}
          className="text-content text-[19px] leading-[28.5px] font-extrabold tracking-[-0.15px]"
        >
          {title}
        </h2>

        <p
          id={descriptionId}
          className="text-content-secondary pt-1.5 text-[15px] leading-[22.5px] tracking-[-0.15px]"
        >
          {description}
        </p>

        {error !== null && (
          <p role="status" className="text-error pt-3 text-sm leading-[21px]">
            {error}
          </p>
        )}

        <div className="flex gap-2 pt-6">
          <button
            type="button"
            ref={cancelRef}
            onClick={onClose}
            className="bg-background-subtle text-content hover:bg-background-disabled flex h-12 flex-1 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
          >
            취소
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={pending}
            className={`flex h-12 flex-1 items-center justify-center rounded-md px-5 text-[15px] leading-[22.5px] font-bold disabled:opacity-60 ${
              destructive
                ? 'bg-error hover:bg-error/90 text-white'
                : 'bg-brand text-content-on-accent hover:bg-brand-strong'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
