import { Graduated16Icon, TrashIcon } from '@/components/icons/WordmateIcons'

type SelectionToolbarProps = {
  count: number
  onGraduate: () => void
  onDelete: () => void
}

export default function SelectionToolbar({ count, onGraduate, onDelete }: SelectionToolbarProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-20 z-30 flex justify-center px-5 sm:bottom-10">
      <div
        role="toolbar"
        aria-label="선택한 오답"
        className="bg-background-disabled border-border-input pointer-events-auto flex items-center gap-1.5 rounded-lg border py-2 pr-2 pl-4 shadow-[0px_12px_16px_rgba(0,0,0,0.35)]"
      >
        <p className="text-content pr-1.5 text-sm leading-[21px] font-bold tracking-[-0.15px]">
          {count}개 선택
        </p>

        <button
          type="button"
          onClick={onGraduate}
          className="bg-background-subtle text-content hover:bg-background-card flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
        >
          <Graduated16Icon />
          졸업
        </button>

        <button
          type="button"
          onClick={onDelete}
          className="bg-error hover:bg-error/90 flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold text-white"
        >
          <TrashIcon />
          삭제
        </button>
      </div>
    </div>
  )
}
