import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@/components/icons/WordmateIcons'
import { paths } from '@/routes/paths'

type SoloRunLayoutProps = {
  title: string
  children: ReactNode
}

export default function SoloRunLayout({ title, children }: SoloRunLayoutProps) {
  return (
    <div className="bg-background min-h-dvh">
      <header className="flex h-18 items-center gap-1 px-5 sm:px-8">
        <Link
          to={paths.battle}
          aria-label="대결로 돌아가기"
          className="hover:bg-background-subtle flex size-10 shrink-0 items-center justify-center rounded-md"
        >
          <ArrowLeftIcon />
        </Link>
        <h1 className="text-content text-[15px] leading-[22.5px] font-bold tracking-[-0.15px]">
          {title}
        </h1>
      </header>

      <div className="mx-auto flex w-full max-w-[652px] flex-col px-5 pb-16">{children}</div>
    </div>
  )
}
