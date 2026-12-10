import { useId, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdminIcon from '@/pages/admin/AdminIcon'
import SegmentedTabs from '@/components/controls/SegmentedTabs'
import {
  AdminTable,
  AdminTableBody,
  AdminTableHead,
  AdminTableRow,
  Cell,
  HeadCell,
} from '@/pages/admin/AdminTable'
import { AdminPageHeader, AdminSection, AdminTag } from '@/pages/admin/AdminUi'
import {
  accountStatusLabel,
  adminUsers,
  dotDate,
  userAffiliation,
  type AccountStatus,
} from '@/pages/admin/adminData'
import { emptyTextClass, inputClassFor, noteTextClass } from '@/pages/admin/adminStyles'
import { adminUserDetailPath } from '@/routes/paths'

type RoleFilter = 'ALL' | 'STUDENT' | 'TEACHER' | 'ADMIN'
type StatusFilter = 'ALL' | AccountStatus

const roleOptions: { id: RoleFilter; label: string }[] = [
  { id: 'ALL', label: '전체' },
  { id: 'STUDENT', label: '학생' },
  { id: 'TEACHER', label: '교사' },
  { id: 'ADMIN', label: '관리자' },
]

const statusOptions: { id: StatusFilter; label: string }[] = [
  { id: 'ALL', label: '모든 상태' },
  { id: 'ACTIVE', label: '정상' },
  { id: 'SUSPENDED', label: '이용 정지' },
  { id: 'WITHDRAWN', label: '탈퇴' },
]

export default function AdminUsersPage() {
  const navigate = useNavigate()
  const searchId = useId()
  const [query, setQuery] = useState('')
  const [role, setRole] = useState<RoleFilter>('ALL')
  const [status, setStatus] = useState<StatusFilter>('ALL')

  const users = useMemo(() => {
    const keyword = query.trim()
    return adminUsers.filter(
      (user) =>
        (!keyword || user.name.includes(keyword) || (user.studentNumber ?? '').includes(keyword)) &&
        (role === 'ALL' || (role === 'ADMIN' ? user.isAdmin : user.role === role)) &&
        (status === 'ALL' || user.status === status),
    )
  }, [query, role, status])

  return (
    <div>
      <AdminPageHeader
        title="사용자 관리"
        description="이름·학년·반은 DataGSM에서 받아 와 여기서 고칠 수 없어요"
      />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="relative max-w-[360px] flex-[1_1_240px]">
          <label htmlFor={searchId} className="sr-only">
            이름 또는 학번 검색
          </label>
          <AdminIcon
            name="search"
            size={18}
            className="text-content-muted pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2"
          />
          <input
            id={searchId}
            type="search"
            maxLength={50}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="이름 또는 학번"
            className={inputClassFor('toolbar', 'pr-3.5 pl-10')}
          />
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2">
          <SegmentedTabs label="역할" options={roleOptions} value={role} onChange={setRole} />
          <div className="relative">
            <select
              aria-label="계정 상태"
              value={status}
              onChange={(event) => setStatus(event.target.value as StatusFilter)}
              className={`${inputClassFor('toolbar', 'pr-9 pl-3.5', 'w-[136px]')} cursor-pointer appearance-none`}
            >
              {statusOptions.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
            <AdminIcon
              name="chevronDown"
              size={16}
              className="text-content-muted pointer-events-none absolute top-1/2 right-3 -translate-y-1/2"
            />
          </div>
        </div>
      </div>

      <AdminSection flush>
        <AdminTable label="사용자 목록">
          <AdminTableHead>
            <HeadCell>이름</HeadCell>
            <HeadCell>학번</HeadCell>
            <HeadCell>소속</HeadCell>
            <HeadCell>상태</HeadCell>
            <HeadCell numeric>누적 XP</HeadCell>
            <HeadCell numeric>신고</HeadCell>
            <HeadCell numeric>가입일</HeadCell>
          </AdminTableHead>
          <AdminTableBody>
            {users.map((user) => (
              <AdminTableRow
                key={user.userId}
                onOpen={() => navigate(adminUserDetailPath(user.userId))}
              >
                <Cell>
                  <span className="flex flex-wrap items-center gap-1.5">
                    <Link
                      to={adminUserDetailPath(user.userId)}
                      onClick={(event) => event.stopPropagation()}
                      className="font-semibold hover:underline"
                    >
                      {user.name}
                    </Link>
                    {user.role === 'TEACHER' && <AdminTag>교사</AdminTag>}
                    {user.isAdmin && <AdminTag>관리자</AdminTag>}
                  </span>
                </Cell>
                <Cell label="학번" hideOnMobile className="tabular-nums">
                  {user.studentNumber ?? '-'}
                </Cell>
                <Cell label="소속">{userAffiliation(user)}</Cell>
                <Cell label="상태">
                  {user.status === 'ACTIVE' ? (
                    <span className="text-content-secondary">정상</span>
                  ) : (
                    <AdminTag tone={user.status === 'SUSPENDED' ? 'danger' : 'default'}>
                      {accountStatusLabel[user.status]}
                    </AdminTag>
                  )}
                </Cell>
                <Cell label="누적 XP" numeric>
                  {user.role === 'TEACHER' ? '-' : user.totalXp.toLocaleString()}
                </Cell>
                <Cell label="신고" numeric hideOnMobile>
                  {user.reports ? <b className="font-semibold">{user.reports}</b> : '-'}
                </Cell>
                <Cell label="가입일" numeric muted hideOnMobile>
                  {dotDate(user.joinedAt)}
                </Cell>
              </AdminTableRow>
            ))}
          </AdminTableBody>
        </AdminTable>

        {users.length === 0 ? (
          <p className={emptyTextClass}>조건에 맞는 사용자가 없어요</p>
        ) : (
          <p className={`${noteTextClass} py-3 tabular-nums`}>
            {users.length}명 / 전체 {adminUsers.length}명
          </p>
        )}
      </AdminSection>
    </div>
  )
}
