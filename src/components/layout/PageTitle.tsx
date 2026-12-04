import { Link } from 'react-router-dom'
import { ArrowLeftIcon } from '@/components/icons/WordmateIcons'

type PageTitleProps = {
  title: string
  backTo: string
  backLabel: string
}

export default function PageTitle({ title, backTo, backLabel }: PageTitleProps) {
  return (
    <div className="flex items-center gap-1 pb-6">
      <Link
        to={backTo}
        aria-label={backLabel}
        className="hover:bg-background-subtle -ml-2 flex size-10 shrink-0 items-center justify-center rounded-md"
      >
        <ArrowLeftIcon />
      </Link>
      <h1 className="text-content text-[28px] leading-[42px] font-extrabold tracking-[-0.84px]">
        {title}
      </h1>
    </div>
  )
}
