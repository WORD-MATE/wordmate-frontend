import { useId, useRef, useState, type KeyboardEvent } from 'react'
import { createPack, getPackCategories, getPacks } from '@/api/packs'
import FilterChip from '@/components/controls/FilterChip'
import { PlusIcon, SearchIcon } from '@/components/icons/WordmateIcons'
import { useApiMutation } from '@/hooks/useApiMutation'
import { useApiQuery } from '@/hooks/useApiQuery'
import NewWordPackDialog from '@/pages/word-packs/NewWordPackDialog'
import WordPackCard from '@/pages/word-packs/WordPackCard'
import { ALL_CATEGORY, toWordPack } from '@/pages/word-packs/wordPacksData'

const tabs = [
  { id: 'default', label: '기본 단어팩' },
  { id: 'mine', label: '내 단어팩' },
] as const

type TabId = (typeof tabs)[number]['id']

const PAGE_SIZE = 50

export default function WordPacksPage() {
  const [tab, setTab] = useState<TabId>('default')
  const [categoryId, setCategoryId] = useState<string>(ALL_CATEGORY)
  const [keyword, setKeyword] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)

  const baseId = useId()
  const panelId = `${baseId}-panel`
  const tabElementId = (id: TabId) => `${baseId}-tab-${id}`
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({})

  const categoriesQuery = useApiQuery('packs/categories', getPackCategories)
  const trimmedKeyword = keyword.trim()
  const packsQuery = useApiQuery(`packs/${tab}/${categoryId}/${trimmedKeyword}`, () =>
    getPacks({
      type: tab === 'default' ? 'DEFAULT' : 'MINE',
      categoryId: tab === 'default' && categoryId !== ALL_CATEGORY ? categoryId : undefined,
      q: trimmedKeyword === '' ? undefined : trimmedKeyword,
      size: PAGE_SIZE,
    }),
  )

  const createMutation = useApiMutation(createPack)

  const selectTab = (next: TabId) => {
    setTab(next)
    setKeyword('')
  }

  const moveTabFocus = (event: KeyboardEvent<HTMLButtonElement>) => {
    const current = tabs.findIndex((item) => item.id === tab)
    const nextIndex =
      event.key === 'ArrowRight'
        ? (current + 1) % tabs.length
        : event.key === 'ArrowLeft'
          ? (current - 1 + tabs.length) % tabs.length
          : event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? tabs.length - 1
              : null
    if (nextIndex === null) return

    event.preventDefault()
    const nextTab = tabs[nextIndex].id
    selectTab(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  const submitNewPack = async (name: string) => {
    const created = await createMutation.run({ name })
    if (!created) return

    setDialogOpen(false)
    setKeyword('')
    if (tab === 'mine') packsQuery.reload()
    else setTab('mine')
  }

  const categories = [{ categoryId: ALL_CATEGORY, name: '전체' }, ...(categoriesQuery.data ?? [])]
  const packs = (packsQuery.data?.items ?? []).map(toWordPack)

  return (
    <>
      <div className="mx-auto flex w-full max-w-[1160px] flex-col">
        <h1 className="sr-only">단어팩</h1>

        <div
          role="tablist"
          aria-label="단어팩 종류"
          className="bg-background-subtle flex w-fit gap-0.5 rounded-md p-[3px]"
        >
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              id={tabElementId(id)}
              ref={(element) => {
                tabRefs.current[id] = element
              }}
              type="button"
              role="tab"
              aria-selected={tab === id}
              aria-controls={panelId}
              tabIndex={tab === id ? 0 : -1}
              onClick={() => selectTab(id)}
              onKeyDown={moveTabFocus}
              className={`flex h-8 items-center justify-center rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold ${
                tab === id
                  ? 'bg-background text-content drop-shadow-[0px_1px_1px_rgba(0,0,0,0.25)]'
                  : 'text-content-muted'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div id={panelId} role="tabpanel" aria-labelledby={tabElementId(tab)} tabIndex={-1}>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-5">
            <div className="bg-background-subtle focus-within:ring-content flex h-[50px] w-full max-w-[320px] items-center gap-3 rounded-md px-3.5 focus-within:ring-2">
              <SearchIcon />
              <input
                type="search"
                value={keyword}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="단어팩 이름으로 검색"
                aria-label="단어팩 이름으로 검색"
                className="text-content placeholder:text-content-muted min-w-0 flex-1 bg-transparent text-[15px] outline-none"
              />
            </div>

            {tab === 'default' ? (
              <div role="group" aria-label="카테고리" className="flex flex-wrap gap-1.5">
                {categories.map((item) => (
                  <FilterChip
                    key={item.categoryId}
                    selected={categoryId === item.categoryId}
                    onClick={() => setCategoryId(item.categoryId)}
                  >
                    {item.name}
                  </FilterChip>
                ))}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="bg-brand text-content-on-accent hover:bg-brand-strong flex h-9 items-center justify-center gap-2 rounded-sm px-3.5 text-[13px] leading-[19.5px] font-bold"
              >
                <PlusIcon />새 단어팩
              </button>
            )}
          </div>

          <div className="pt-5">
            {packsQuery.loading ? (
              <p role="status" className="text-content-muted py-20 text-center text-sm">
                단어팩을 불러오고 있어요
              </p>
            ) : packsQuery.error ? (
              <div className="flex flex-col items-center gap-3 py-20">
                <p role="status" className="text-content-muted text-center text-sm">
                  단어팩을 불러오지 못했어요
                </p>
                <button
                  type="button"
                  onClick={packsQuery.reload}
                  className="bg-background-subtle text-content hover:bg-background-disabled h-10 rounded-md px-4 text-sm font-bold"
                >
                  다시 시도
                </button>
              </div>
            ) : packs.length === 0 ? (
              <p role="status" className="text-content-muted py-20 text-center text-sm">
                조건에 맞는 단어팩이 없어요
              </p>
            ) : (
              <div className="desktop:grid-cols-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {packs.map((pack) => (
                  <WordPackCard key={pack.id} pack={pack} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {dialogOpen && (
        <NewWordPackDialog
          pending={createMutation.pending}
          error={createMutation.error !== null}
          onClose={() => setDialogOpen(false)}
          onCreate={submitNewPack}
        />
      )}
    </>
  )
}
