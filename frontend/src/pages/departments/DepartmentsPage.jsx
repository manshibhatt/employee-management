import { Building2, ChevronRight, Plus } from 'lucide-react'
import EmptyIcon from '../../components/ui/EmptyIcon'
import Spinner from '../../components/ui/Spinner'
import { AVATAR_PALETTE, initials } from '../../utils/format'

const MAX_AVATARS = 5

function DepartmentCard({ department, colorIndex, members, onViewPeople }) {
  return (
    <article className="department-card">
      <div className="department-card-top">
        <span className={`dept-icon dept-${colorIndex % 4}`}>
          <Building2 size={17} />
        </span>
        <span className="dept-id">DEPARTMENT {String(department.id).padStart(2, '0')}</span>
      </div>
      <h3>{department.name}</h3>
      <p>
        {department.count} {department.count === 1 ? 'team member' : 'team members'}
      </p>
      <div className="department-members">
        {members.length ? (
          members.slice(0, MAX_AVATARS).map((person, j) => (
            <span
              title={`${person.firstName} ${person.lastName}`}
              className={`person-avatar ${AVATAR_PALETTE[j % AVATAR_PALETTE.length]}`}
              key={person.id}
            >
              {initials(person.firstName, person.lastName)}
            </span>
          ))
        ) : (
          <span className="no-members">No members assigned yet</span>
        )}
        {members.length > MAX_AVATARS && <span className="more-members">+{members.length - MAX_AVATARS}</span>}
      </div>
      <button className="department-people-link" onClick={onViewPeople}>
        {members.length ? 'View employees' : 'View department'} <ChevronRight size={14} />
      </button>
    </article>
  )
}

export default function DepartmentsPage({
  departmentsWithCounts,
  employees,
  loading,
  isApprover,
  onViewPeople,
  onAddDepartment,
}) {
  let content
  if (loading) {
    content = (
      <div className="department-loading">
        <Spinner /> Loading departments…
      </div>
    )
  } else if (departmentsWithCounts.length) {
    content = (
      <div className="department-cards">
        {departmentsWithCounts.map((dept, i) => (
          <DepartmentCard
            key={dept.id}
            department={dept}
            colorIndex={i}
            members={employees.filter((person) => person.departmentId === dept.id)}
            onViewPeople={() => onViewPeople(dept.id)}
          />
        ))}
      </div>
    )
  } else {
    content = (
      <div className="department-empty">
        <EmptyIcon icon={Building2} />
        <b>No departments yet</b>
        <span>Create a department to organize your employees into teams.</span>
        {isApprover && (
          <button className="primary-button compact-button" onClick={onAddDepartment}>
            <Plus size={15} /> Add department
          </button>
        )}
      </div>
    )
  }

  return (
    <section className="department-view">
      <div className="section-heading">
        <div>
          <div className="section-title-row">
            <h2>All departments</h2>
            <span className="subtle-count">{departmentsWithCounts.length} teams</span>
          </div>
          <p>Teams and the people in each one.</p>
        </div>
      </div>
      {content}
    </section>
  )
}
