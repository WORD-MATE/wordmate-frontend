import { useEffect, useId, useRef, useState } from 'react'
import { useDialogBehavior } from '@/hooks/useDialogBehavior'

export const QUICK_MATCH_TIMEOUT_SECONDS = 60

type QuickMatchDialogProps = {
  onClose: () => void
}

export default function QuickMatchDialog({ onClose }: QuickMatchDialogProps) {
  const titleId = useId()
  const [seconds] = useState(1)
  const [failed, setFailed] = useState(false)
  const closedRef = useRef(false)

  const stop = () => {
    closedRef.current = true
    onClose()
  }

  const dialogRef = useDialogBehavior(stop)

  useEffect(() => {
    closedRef.current = false
    // 매칭 결과 폴링/소켓이 없으므로 큐 진입을 차단
    setFailed(true)

    return () => {
      closedRef.current = true
    }
  }, [])

  useEffect(() => {
    if (seconds < QUICK_MATCH_TIMEOUT_SECONDS || closedRef.current) return
    stop()
  }, [seconds, stop])

  return (
    <div
      className="bg-overlay/45 fixed inset-0 z-40 flex items-center justify-center p-4"
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) stop()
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
          상대를 찾고 있어요
        </h2>

        <div className="flex flex-col items-center gap-2 pt-[26px]">
          <div className="relative flex size-24 items-center justify-center">
            <span
              aria-hidden="true"
              className="border-background-subtle border-t-brand absolute inset-0 animate-spin rounded-full border-4 motion-reduce:animate-none"
            />
            <span
              aria-hidden="true"
              data-testid="quick-match-seconds"
              className="text-content text-[26px] leading-[39px] font-extrabold tracking-[-0.15px]"
            >
              {seconds}
            </span>
          </div>

          <p className="text-content-muted text-center text-[13px] leading-[19.5px] tracking-[-0.15px]">
            {failed
              ? '빠른 매칭은 아직 준비 중이에요. 초대 코드로 대결해 주세요.'
              : `${QUICK_MATCH_TIMEOUT_SECONDS}초 안에 상대가 없으면 자동으로 취소돼요`}
          </p>
        </div>

        <div className="pt-6">
          <button
            type="button"
            onClick={stop}
            className="bg-background-subtle text-content hover:bg-background-disabled h-12 w-full rounded-md px-5 text-[15px] leading-[22.5px] font-bold"
          >
            매칭 취소
          </button>
        </div>
      </div>
    </div>
  )
}
