const buttonBase =
  'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md font-bold whitespace-nowrap transition-colors focus-visible:ring-content outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-35'

const buttonSize = {
  lg: 'h-12 px-5 text-[15px] leading-[22.5px]',
  md: 'h-11 px-4 text-sm leading-[21px]',
  field: 'h-10 px-4 text-sm leading-[21px]',
  sm: 'h-9 px-3 text-[13px] leading-[19.5px]',
} as const

const buttonVariant = {
  primary: 'bg-brand text-content-on-accent enabled:hover:bg-brand-strong',
  secondary: 'bg-background-subtle text-content enabled:hover:bg-background-disabled',
  danger: 'bg-error text-white enabled:hover:bg-error/90',
  ghost: 'text-content-secondary enabled:hover:bg-background-subtle enabled:hover:text-content',
} as const

export type ButtonVariant = keyof typeof buttonVariant
export type ButtonSize = keyof typeof buttonSize

export const buttonClass = (variant: ButtonVariant = 'secondary', size: ButtonSize = 'md') =>
  `${buttonBase} ${buttonSize[size]} ${buttonVariant[variant]}`

const fieldBase =
  'bg-background-subtle text-content placeholder:text-content-muted focus-visible:ring-content min-w-0 rounded-md text-sm outline-none focus-visible:ring-2'

const inputHeight = {
  md: 'h-11',
  field: 'h-10',
  toolbar: 'h-[38px]',
} as const

export type InputSize = keyof typeof inputHeight

export const inputClassFor = (size: InputSize = 'md', padding = 'px-3.5', width = 'w-full') =>
  `${fieldBase} ${inputHeight[size]} ${padding} ${width}`

export const inputClass = inputClassFor()

export const textareaClassFor = (minHeight = 'min-h-28') =>
  `${fieldBase} ${minHeight} w-full resize-y px-3.5 py-3 leading-[22.4px]`

export const textareaClass = textareaClassFor()

export const fieldLabelClass = 'text-content text-[13px] leading-[19.5px] font-semibold'

export const errorTextClass = 'text-error text-[13px] leading-[19.5px]'

export const noteTextClass = 'text-content-muted text-[13px] leading-[19.5px]'

export const emptyTextClass = 'text-content-muted py-6 text-sm'

export const columnsClass =
  'grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_clamp(320px,24vw,440px)] lg:gap-12'

export const evenColumnsClass = 'grid items-start gap-10 lg:grid-cols-2 lg:gap-12'

export const stackClass = 'flex min-w-0 flex-col gap-10'

export const inboxClass =
  'grid items-start gap-10 min-[900px]:grid-cols-[320px_minmax(0,1fr)] min-[900px]:gap-12'

export const textLinkClass =
  'text-content-muted hover:bg-background-subtle hover:text-content -mx-1.5 -my-1 inline-flex items-center gap-0.5 rounded-sm px-1.5 py-1 text-[13px] leading-[19.5px] font-medium whitespace-nowrap'
