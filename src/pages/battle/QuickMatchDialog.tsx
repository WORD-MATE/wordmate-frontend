import { useId } from 'react'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'

export const QUICK_MATCH_TIMEOUT_SECONDS = 60

type QuickMatchDialogProps = {
  onClose: () => void
}

export default function QuickMatchDialog({ onClose }: QuickMatchDialogProps) {
  const titleId = useId()
  const dialogRef = useDialogBehavior(onClose)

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
          빠른 매칭
        </h2>

        <p className="text-content-muted pt-4 text-center text-[13px] leading-[19.5px] tracking-[-0.15px]">
          빠른 매칭은 아직 준비 중이에요. 초대 코드로 대결해 주세요.
        </p>

        <div className="pt-6">
          <button
            type="button"
            onClick={onClose}
            className="bg-background-subtle text-content hover:bg-background-disabled h-12 w-full rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  )
}
