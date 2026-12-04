import { useId, useRef, useState, type FormEvent } from 'react'
import { CheckIcon } from '@/components/icons/WordmateIcons'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'
import { REPORT_DETAIL_MAX_LENGTH, reportReasons } from '@/pages/battle/reportData'

type ReportDialogProps = {
  playerName: string
  onClose: () => void
  onSubmit: (report: { reasonId: string; detail: string }) => void
}

export default function ReportDialog({ playerName, onClose, onSubmit }: ReportDialogProps) {
  const [reasonId, setReasonId] = useState('')
  const [detail, setDetail] = useState('')
  const firstReasonRef = useRef<HTMLInputElement>(null)
  const dialogRef = useDialogBehavior(onClose, firstReasonRef)
  const baseId = useId()
  const titleId = `${baseId}-title`
  const descriptionId = `${baseId}-description`
  const detailId = `${baseId}-detail`

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!reasonId) return
    onSubmit({ reasonId, detail: detail.trim() })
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
        aria-describedby={descriptionId}
        ref={dialogRef}
        tabIndex={-1}
        className="bg-background flex max-h-full w-full max-w-[480px] flex-col overflow-y-auto rounded-lg p-7"
      >
        <h2
          id={titleId}
          className="text-content text-[19px] leading-[28.5px] font-extrabold tracking-[-0.15px]"
        >
          {playerName}님을 신고할까요?
        </h2>

        <form onSubmit={submit}>
          <p
            id={descriptionId}
            className="text-content-secondary pt-1.5 text-[15px] leading-[22.5px] tracking-[-0.15px]"
          >
            신고 사유를 골라 주세요. 신고한 사람은 상대에게 알려지지 않아요.
          </p>

          <fieldset className="flex flex-col gap-1.5 pt-3">
            <legend className="sr-only">신고 사유</legend>

            {reportReasons.map((reason, index) => (
              <label
                key={reason.id}
                className="group bg-background-card has-[:checked]:bg-background-disabled has-[:focus-visible]:ring-content flex cursor-pointer items-center gap-3 rounded-md px-3.5 py-3 has-[:focus-visible]:ring-2"
              >
                <input
                  ref={index === 0 ? firstReasonRef : undefined}
                  type="radio"
                  name="report-reason"
                  value={reason.id}
                  checked={reasonId === reason.id}
                  onChange={() => setReasonId(reason.id)}
                  className="sr-only"
                />
                <span className="border-border-input group-has-[:checked]:border-brand group-has-[:checked]:bg-brand flex size-[22px] shrink-0 items-center justify-center rounded-full border-[1.5px]">
                  <span className="opacity-0 group-has-[:checked]:opacity-100">
                    <CheckIcon />
                  </span>
                </span>
                <span className="text-content text-sm leading-[21px] font-semibold">
                  {reason.label}
                </span>
              </label>
            ))}
          </fieldset>

          <div className="pt-3">
            <label htmlFor={detailId} className="sr-only">
              자세한 내용 (선택)
            </label>
            <textarea
              id={detailId}
              value={detail}
              maxLength={REPORT_DETAIL_MAX_LENGTH}
              onChange={(event) => setDetail(event.target.value)}
              placeholder="자세한 내용 (선택)"
              className="bg-background-subtle text-content placeholder:text-content-muted focus-visible:ring-content h-[106px] w-full resize-none rounded-md p-3.5 text-[15px] leading-[25.5px] outline-none focus-visible:ring-2"
            />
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
              disabled={!reasonId}
              className="bg-error enabled:hover:bg-error/90 h-12 flex-1 rounded-md px-5 text-[15px] leading-[22.5px] font-bold text-white disabled:cursor-not-allowed disabled:opacity-35"
            >
              신고하기
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
