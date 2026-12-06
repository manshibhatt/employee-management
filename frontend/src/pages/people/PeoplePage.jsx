import { useMemo, useState } from 'react'
import {
  BriefcaseBusiness,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  Users,
} from 'lucide-react'
import EmptyIcon from '../../components/ui/EmptyIcon'
import SortHead from '../../components/ui/SortHead'
import Spinner from '../../components/ui/Spinner'
import SummaryCard from '../../components/ui/SummaryCard'
import { AVATAR_PALETTE, currency, initials } from '../../utils/format'

const PAGE_SIZE = 8

function averageSalary(employees) {
  if (!employees.length) return '$0'
  return currency(employees.reduce((sum, person) => sum + (Number(person.salary) || 0), 0) / employees.length)
}

function DepartmentStrip({ employeesCount, departments, filter, onFilter, canAdd, onAddDepartment }) {
  return (
    <div className="department-strip">
      <div className="department-label">TEAMS</div>
      <button onClick={() => onFilter('all')} className={`department-chip ${filter === 'all' ? 'selected' : ''}`}>
        <span className="dept-icon all-icon">
          <Users size={14} />
        </span>
        <span>All people</span>
        <span className="chip-count">{employeesCount}</span>
      </button>
      {departments.map((dept, i) => (
        <button
          key={dept.id}
          onClick={() => onFilter(String(dept.id))}
          className={`department-chip ${filter === String(dept.id) ? 'selected' : ''}`}
        >
          <span className={`dept-icon dept-${i % 4}`}>
            <Building2 size={14} />
          </span>
          <span>{dept.name}</span>
          <span className="chip-count">{dept.count}</span>
        </button>
      ))}
      {canAdd && (
        <button className="add-team" onClick={onAddDepartment}>
          <Plus size={14} /> Add team
        </button>
      )}
    </div>
  )
}

function EmployeeRow({
  person,
  colorIndex,
  departmentName,
  canManage,
  menuOpen,
  onToggleMenu,
  onOpen,
  onEdit,
  onDelete,
}) {
  return (
    <tr>
      <td>
        <input type="checkbox" aria-label={`Select ${person.firstName}`} />
      </td>
      <td>
        <div className="person-cell">
          <div className={`person-avatar ${AVATAR_PALETTE[colorIndex % AVATAR_PALETTE.length]}`}>
            {initials(person.firstName, person.lastName)}
          </div>
          <div className="person-info">
            <button className="person-name-link" onClick={onOpen}>
              <b>
                {person.firstName} {person.lastName}
              </b>
            </button>
            <small>Employee · #{String(person.id).padStart(4, '0')}</small>
          </div>
        </div>
      </td>
      <td>
        <span className="department-pill">
          <span className="small-dept-dot" />
          {departmentName}
        </span>
      </td>
      <td className="email-cell">{person.email}</td>
      <td className="salary-cell">{currency(person.salary)}</td>
      <td className="row-actions">
        {canManage && (
          <>
            <button className="row-more" aria-label="Employee options" onClick={onToggleMenu}>
              <MoreHorizontal size={19} />
            </button>
            {menuOpen && (
              <div className="row-menu">
                <button onClick={onEdit}>Edit details</button>
                <button className="danger-action" onClick={onDelete}>
                  Remove employee
                </button>
              </div>
            )}
          </>
        )}
      </td>
    </tr>
  )
}

export default function PeoplePage({
  employees,
  departments,
  departmentsWithCounts,
  departmentName,
  departmentFilter,
  setDepartmentFilter,
  loading,
  isApprover,
  onOpenEmployee,
  onAddEmployee,
  onEditEmployee,
  onDeleteEmployee,
  onAddDepartment,
}) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ key: 'firstName', direction: 'asc' })
  const [page, setPage] = useState(1)
  const [menuId, setMenuId] = useState(null)

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase()
    const nameOf = (person) => departments.find((d) => d.id === person.departmentId)?.name || ''
    const sortValue = (person) => (sort.key === 'department' ? nameOf(person) : person[sort.key] || '')

    return employees
      .filter((person) => {
        const haystack = `${person.firstName} ${person.lastName} ${person.email} ${nameOf(person)}`.toLowerCase()
        const matchesQuery = !needle || haystack.includes(needle)
        const matchesDepartment = departmentFilter === 'all' || String(person.departmentId || '') === departmentFilter
        return matchesQuery && matchesDepartment
      })
      .sort(
        (a, b) =>
          String(sortValue(a)).localeCompare(String(sortValue(b)), undefined, { numeric: true }) *
          (sort.direction === 'asc' ? 1 : -1),
      )
  }, [employees, departments, query, departmentFilter, sort])

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
  const filtersActive = query || departmentFilter !== 'all'

  function filterByDepartment(value) {
    setDepartmentFilter(value)
    setPage(1)
  }

  function resetFilters() {
    setDepartmentFilter('all')
    setQuery('')
  }

  function handleDelete(person) {
    setMenuId(null)
    onDeleteEmployee(person)
  }

  return (
    <>
      <section className="summary-grid">
        <SummaryCard
          icon={<Users size={17} />}
          label="Total people"
          value={employees.length}
          foot="Across your organization"
          tone="violet"
        />
        <SummaryCard
          icon={<Building2 size={17} />}
          label="Departments"
          value={departments.length}
          foot="Teams working together"
          tone="amber"
        />
        <SummaryCard
          icon={<BriefcaseBusiness size={17} />}
          label="Avg. salary"
          value={averageSalary(employees)}
          foot="Across all employees"
          tone="green"
        />
      </section>

      <section className="team-section">
        <div className="section-heading">
          <div>
            <div className="section-title-row">
              <h2>Your people</h2>
              <span className="subtle-count">{filtered.length} members</span>
            </div>
            <p>Everyone who makes your team great.</p>
          </div>
          <button className="filter-button">
            <span className="status-dot" /> All members <ChevronDown size={15} />
          </button>
        </div>

        <DepartmentStrip
          employeesCount={employees.length}
          departments={departmentsWithCounts}
          filter={departmentFilter}
          onFilter={filterByDepartment}
          canAdd={isApprover}
          onAddDepartment={onAddDepartment}
        />

        <div className="table-toolbar">
          <div className="search-field">
            <Search size={16} />
            <input
              value={query}
              placeholder="Search people..."
              onChange={(e) => {
                setQuery(e.target.value)
                setPage(1)
              }}
            />
            <kbd>⌘ K</kbd>
          </div>
          <button className="toolbar-filter" onClick={resetFilters}>
            <Settings2 size={15} /> Filters{filtersActive && <span className="filter-active" />}
          </button>
          <button className="toolbar-more" aria-label="More options">
            <MoreHorizontal size={18} />
          </button>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>
                  <input type="checkbox" aria-label="Select all people" />
                </th>
                <SortHead label="NAME" sortKey="firstName" sort={sort} setSort={setSort} />
                <SortHead label="DEPARTMENT" sortKey="department" sort={sort} setSort={setSort} />
                <SortHead label="EMAIL ADDRESS" sortKey="email" sort={sort} setSort={setSort} />
                <SortHead label="SALARY" sortKey="salary" sort={sort} setSort={setSort} />
                <th className="actions-head" />
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    <Spinner /> Loading your people...
                  </td>
                </tr>
              ) : (
                visible.map((person, index) => (
                  <EmployeeRow
                    key={person.id}
                    person={person}
                    colorIndex={index + (page - 1) * PAGE_SIZE}
                    departmentName={departmentName(person.departmentId)}
                    canManage={isApprover}
                    menuOpen={menuId === person.id}
                    onToggleMenu={() => setMenuId(menuId === person.id ? null : person.id)}
                    onOpen={() => onOpenEmployee(person)}
                    onEdit={() => {
                      onEditEmployee(person)
                      setMenuId(null)
                    }}
                    onDelete={() => handleDelete(person)}
                  />
                ))
              )}
              {!loading && visible.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    <EmptyIcon icon={Users} />
                    <b>{employees.length ? 'No people found' : 'Your team starts here'}</b>
                    <span>
                      {employees.length ? 'Try a different name or team.' : 'Add your first employee to get started.'}
                    </span>
                    {!employees.length && (
                      <button className="primary-button compact-button" onClick={onAddEmployee}>
                        <Plus size={15} /> Add employee
                      </button>
                    )}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>
            Showing{' '}
            <b>
              {filtered.length ? (page - 1) * PAGE_SIZE + 1 : 0}–{Math.min(page * PAGE_SIZE, filtered.length)}
            </b>{' '}
            of <b>{filtered.length}</b> people
          </span>
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page">
              <ChevronLeft size={16} />
            </button>
            <span>
              Page <b>{page}</b> of <b>{pageCount}</b>
            </span>
            <button disabled={page >= pageCount} onClick={() => setPage(page + 1)} aria-label="Next page">
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </>
  )
}
