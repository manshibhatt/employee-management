import { useCallback, useEffect, useMemo, useState } from 'react'
import { authApi } from '../api/auth'
import { attendanceApi } from '../api/attendance'
import { SESSION_EXPIRED_MESSAGE } from '../api/client'
import { departmentsApi } from '../api/departments'
import { employeesApi } from '../api/employees'
import { leavesApi } from '../api/leaves'
import PageFooter from '../components/layout/PageFooter'
import PageHeading from '../components/layout/PageHeading'
import Sidebar from '../components/layout/Sidebar'
import Topbar from '../components/layout/Topbar'
import DepartmentModal from '../components/modals/DepartmentModal'
import EmployeeModal from '../components/modals/EmployeeModal'
import ErrorBanner from '../components/ui/ErrorBanner'
import Toast from '../components/ui/Toast'
import { ROLES, isAdminRole, isApproverRole } from '../constants/roles'
import { LIST_VIEWS, VIEWS } from '../constants/views'
import { useToast } from '../hooks/useToast'
import { asArray, localDate } from '../utils/format'
import AccountsPage from './accounts/AccountsPage'
import AttendancePage from './attendance/AttendancePage'
import DepartmentsPage from './departments/DepartmentsPage'
import EmployeeDetailPage from './employee/EmployeeDetailPage'
import UnlinkedProfilePage from './employee/UnlinkedProfilePage'
import LeavesPage from './leaves/LeavesPage'
import PeoplePage from './people/PeoplePage'

const NO_EMPLOYEE_PROFILE = 'No employee profile'

export default function Dashboard({ theme, setTheme, onSignOut }) {
  // Workspace data
  const [currentUser, setCurrentUser] = useState(null)
  const [employees, setEmployees] = useState([])
  const [departments, setDepartments] = useState([])
  const [accounts, setAccounts] = useState([])
  const [employeeLogins, setEmployeeLogins] = useState([])
  const [accountsIssue, setAccountsIssue] = useState('')
  const [accountSavingId, setAccountSavingId] = useState(null)
  const [selectedEmployee, setSelectedEmployee] = useState(null)
  const [employeeInfo, setEmployeeInfo] = useState(null)
  const [leaveRequests, setLeaveRequests] = useState([])
  const [leaveTypes, setLeaveTypes] = useState([])
  const [attendanceRows, setAttendanceRows] = useState([])
  const [attendanceDate, setAttendanceDate] = useState(localDate)

  // UI state
  const [activeView, setActiveView] = useState(VIEWS.PEOPLE)
  const [departmentFilter, setDepartmentFilter] = useState('all')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [modal, setModal] = useState(null)
  const [mobileNav, setMobileNav] = useState(false)
  const { notice, notify } = useToast()

  const isApprover = isApproverRole(currentUser?.role)
  const isAdmin = isAdminRole(currentUser?.role)

  const departmentName = useCallback(
    (id) => departments.find((item) => item.id === id)?.name || 'Unassigned',
    [departments],
  )

  const departmentsWithCounts = useMemo(
    () =>
      departments.map((department) => ({
        ...department,
        count: employees.filter((person) => person.departmentId === department.id).length,
      })),
    [departments, employees],
  )

  /* ---------- Data loading ---------- */

  const loadData = useCallback(async () => {
    setLoading(true)
    setError('')
    try {
      const profile = await authApi.me()
      setCurrentUser(profile)
      const approver = isApproverRole(profile.role)

      const [people, teams] = approver
        ? await Promise.all([employeesApi.list(), departmentsApi.list()])
        : [
            await employeesApi.mine().catch((e) => {
              if (e.message.includes(NO_EMPLOYEE_PROFILE)) return null
              throw e
            }),
            [],
          ]
      const employeeRows = Array.isArray(people) ? people : people ? [people] : []
      setEmployees(approver ? employeeRows : employeeRows.filter((person) => person.id === profile.employeeId))
      setDepartments(asArray(teams))

      if (approver) {
        setActiveView(VIEWS.PEOPLE)
        setAccountsIssue('')
        setEmployeeLogins(await authApi.listEmployeeLogins().then(asArray, () => []))
        if (isAdminRole(profile.role)) {
          try {
            setAccounts(asArray(await authApi.listUsers()))
          } catch (e) {
            setAccounts([])
            setAccountsIssue(`Could not load user accounts: ${e.message}`)
          }
        } else setAccounts([])
      } else {
        setEmployeeLogins([])
        setAccounts([])
        setAccountsIssue('')
        const ownEmployee = employeeRows.find((person) => person.id === profile.employeeId)
        if (ownEmployee) {
          setSelectedEmployee({ ...ownEmployee, departmentName: ownEmployee.departmentName || 'Unassigned' })
          setActiveView(VIEWS.MY_PROFILE)
        } else {
          setSelectedEmployee(null)
          setActiveView(VIEWS.LEAVES)
        }
      }
    } catch (e) {
      if (e.message === SESSION_EXPIRED_MESSAGE) onSignOut()
      else setError(`${e.message}. Make sure the Spring Boot backend is running on port 8080.`)
    } finally {
      setLoading(false)
    }
  }, [onSignOut])

  useEffect(() => {
    loadData()
  }, [loadData])

  // Employee profile + their leave history
  useEffect(() => {
    if (![VIEWS.EMPLOYEE, VIEWS.MY_PROFILE].includes(activeView) || !selectedEmployee) return
    Promise.all([employeesApi.getInfo(selectedEmployee.id), leavesApi.list(selectedEmployee.id)])
      .then(([info, requests]) => {
        setEmployeeInfo(info)
        setLeaveRequests(requests)
      })
      .catch((e) => setError(e.message))
  }, [activeView, selectedEmployee])

  // Leave requests + leave types
  useEffect(() => {
    if (activeView !== VIEWS.LEAVES) return
    const canSeeLeaves = isApproverRole(currentUser?.role) || currentUser?.employeeId
    Promise.all([canSeeLeaves ? leavesApi.list() : Promise.resolve([]), leavesApi.types()])
      .then(([requests, types]) => {
        setLeaveRequests(requests)
        setLeaveTypes(types)
      })
      .catch((e) => setError(e.message))
  }, [activeView, currentUser])

  // Attendance rows for the selected day (approvers) or own history (employees)
  useEffect(() => {
    if (activeView !== VIEWS.ATTENDANCE || !currentUser) return
    let load = null
    if (isApproverRole(currentUser.role)) load = () => attendanceApi.byDate(attendanceDate)
    else if (currentUser.employeeId) load = () => attendanceApi.byEmployee(currentUser.employeeId)
    if (!load) {
      setAttendanceRows([])
      return
    }
    load()
      .then((rows) => setAttendanceRows(asArray(rows)))
      .catch((e) => setError(e.message))
  }, [activeView, currentUser, attendanceDate])

  /* ---------- Accounts ---------- */

  async function refreshAccounts() {
    try {
      setAccounts(asArray(await authApi.listUsers()))
      setAccountsIssue('')
    } catch (e) {
      setAccountsIssue(`Could not load user accounts: ${e.message}`)
    }
  }

  async function changeAccountRole(account, role) {
    setAccountSavingId(account.id)
    setError('')
    try {
      const updated = await authApi.updateRole(account.id, role)
      setAccounts((current) => current.map((item) => (item.id === updated.id ? updated : item)))
      notify(`${account.username} is now ${role === ROLES.LEAVE_APPROVER ? 'a leave approver' : 'an employee'}`)
    } catch (e) {
      setError(e.message)
    } finally {
      setAccountSavingId(null)
    }
  }

  /* ---------- Employees & departments ---------- */

  async function saveEmployee(form) {
    const payload = {
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      salary: form.salary ? Number(form.salary) : null,
      departmentId: form.departmentId ? Number(form.departmentId) : null,
      userId: form.userId ? Number(form.userId) : null,
    }
    const editing = modal?.employee
    if (editing) await employeesApi.update(editing.id, payload)
    else await employeesApi.create(payload)
    setModal(null)
    await loadData()
    notify(editing ? 'Employee details updated' : 'Employee added to your team')
  }

  async function deleteEmployee(person) {
    if (!window.confirm(`Remove ${person.firstName} ${person.lastName} from the team?`)) return
    try {
      await employeesApi.remove(person.id)
      await loadData()
      notify('Employee removed')
    } catch (e) {
      setError(e.message)
    }
  }

  async function saveDepartment(name) {
    await departmentsApi.create(name.trim())
    setModal(null)
    await loadData()
    notify(`${name.trim()} department created`)
  }

  async function saveEmployeeInfo(info) {
    const saved = await employeesApi.updateInfo(selectedEmployee.id, info)
    setEmployeeInfo(saved)
    notify('Employee profile updated')
  }

  /* ---------- Leaves ---------- */

  async function submitLeave(leaveRequest) {
    await leavesApi.submit(leaveRequest)
    setLeaveRequests(await leavesApi.list())
    notify('Leave request submitted for approval')
  }

  async function decideLeave(id, status, note = '') {
    const updated = await leavesApi.decide(id, status, note)
    setLeaveRequests((current) => current.map((request) => (request.id === id ? updated : request)))
    notify(`Leave request ${status.toLowerCase()}`)
  }

  /* ---------- Navigation ---------- */

  function showEmployee(person, view) {
    setSelectedEmployee(person ? { ...person, departmentName: departmentName(person.departmentId) } : null)
    setEmployeeInfo(null)
    setLeaveRequests([])
    setActiveView(view)
  }

  function openMyProfile() {
    const ownEmployee = employees.find((person) => Number(person.id) === Number(currentUser?.employeeId))
    showEmployee(ownEmployee, VIEWS.MY_PROFILE)
  }

  function navigate(view) {
    setMobileNav(false)
    if (view === VIEWS.MY_PROFILE) return openMyProfile()
    if (view === VIEWS.PEOPLE) setDepartmentFilter('all')
    if (view === VIEWS.ACCOUNTS) refreshAccounts()
    setActiveView(view)
  }

  function viewDepartmentPeople(departmentId) {
    setDepartmentFilter(String(departmentId))
    setActiveView(VIEWS.PEOPLE)
  }

  const openAddEmployee = () => setModal({ employee: null })
  const openAddDepartment = () => setModal({ department: true })

  /* ---------- Rendering ---------- */

  const breadcrumbTitle = {
    [VIEWS.PEOPLE]: 'People',
    [VIEWS.DEPARTMENTS]: 'Departments',
    [VIEWS.ACCOUNTS]: 'Accounts',
    [VIEWS.EMPLOYEE]: selectedEmployee?.firstName,
    [VIEWS.MY_PROFILE]: 'My profile',
    [VIEWS.ATTENDANCE]: 'Attendance',
    [VIEWS.LEAVES]: 'Leave',
  }[activeView]

  function renderHeading() {
    if (!LIST_VIEWS.includes(activeView)) return null
    const headings = {
      [VIEWS.PEOPLE]: {
        title: 'People',
        count: employees.length,
        subtitle:
          departmentFilter === 'all'
            ? 'Manage your people, all in one place.'
            : `Employees in ${departmentName(Number(departmentFilter))}.`,
        actionLabel: 'Add employee',
        onAction: openAddEmployee,
      },
      [VIEWS.DEPARTMENTS]: {
        title: 'Departments',
        count: departments.length,
        subtitle: 'Organize your people into teams.',
        actionLabel: 'Add department',
        onAction: openAddDepartment,
      },
      [VIEWS.ACCOUNTS]: {
        title: 'Accounts',
        count: accounts.length,
        subtitle: 'Review new sign-ups and manage account roles.',
      },
    }
    const { actionLabel, ...heading } = headings[activeView]
    return <PageHeading {...heading} actionLabel={isApprover ? actionLabel : undefined} />
  }

  function renderView() {
    switch (activeView) {
      case VIEWS.PEOPLE:
        return (
          <PeoplePage
            employees={employees}
            departments={departments}
            departmentsWithCounts={departmentsWithCounts}
            departmentName={departmentName}
            departmentFilter={departmentFilter}
            setDepartmentFilter={setDepartmentFilter}
            loading={loading}
            isApprover={isApprover}
            onOpenEmployee={(person) => showEmployee(person, VIEWS.EMPLOYEE)}
            onAddEmployee={openAddEmployee}
            onEditEmployee={(person) => setModal({ employee: person })}
            onDeleteEmployee={deleteEmployee}
            onAddDepartment={openAddDepartment}
          />
        )
      case VIEWS.ACCOUNTS:
        return (
          <AccountsPage
            accounts={accounts}
            accountsIssue={accountsIssue}
            currentUser={currentUser}
            savingId={accountSavingId}
            onRefresh={refreshAccounts}
            onChangeRole={changeAccountRole}
          />
        )
      case VIEWS.DEPARTMENTS:
        return (
          <DepartmentsPage
            departmentsWithCounts={departmentsWithCounts}
            employees={employees}
            loading={loading}
            isApprover={isApprover}
            onViewPeople={viewDepartmentPeople}
            onAddDepartment={openAddDepartment}
          />
        )
      case VIEWS.MY_PROFILE:
        if (!selectedEmployee) return <UnlinkedProfilePage username={currentUser?.username} role={currentUser?.role} />
        return (
          <EmployeeDetailPage
            employee={selectedEmployee}
            info={employeeInfo}
            leaves={leaveRequests}
            approver={isApprover}
            myProfile
            onBack={() => setActiveView(isApprover ? VIEWS.PEOPLE : VIEWS.LEAVES)}
            onSave={saveEmployeeInfo}
            onApprove={decideLeave}
          />
        )
      case VIEWS.EMPLOYEE:
        return (
          <EmployeeDetailPage
            employee={selectedEmployee}
            info={employeeInfo}
            leaves={leaveRequests}
            approver={isApprover}
            onBack={() => setActiveView(VIEWS.PEOPLE)}
            onSave={saveEmployeeInfo}
            onApprove={decideLeave}
          />
        )
      case VIEWS.ATTENDANCE:
        return (
          <AttendancePage
            rows={attendanceRows}
            setRows={setAttendanceRows}
            employees={employees}
            date={attendanceDate}
            setDate={setAttendanceDate}
            user={currentUser}
            notify={notify}
          />
        )
      default:
        return (
          <LeavesPage
            requests={leaveRequests}
            types={leaveTypes}
            approver={isApprover}
            employeeLinked={Boolean(currentUser?.employeeId)}
            onSubmit={submitLeave}
            onDecide={decideLeave}
          />
        )
    }
  }

  return (
    <div className="app-shell">
      <Sidebar
        open={mobileNav}
        onClose={() => setMobileNav(false)}
        activeView={activeView}
        onNavigate={navigate}
        onSignOut={onSignOut}
        currentUser={currentUser}
        isApprover={isApprover}
        isAdmin={isAdmin}
        counts={{ employees: employees.length, departments: departments.length, accounts: accounts.length }}
      />
      {mobileNav && <button aria-label="Close menu" className="scrim" onClick={() => setMobileNav(false)} />}

      <main className="main-area">
        <Topbar
          title={breadcrumbTitle}
          username={currentUser?.username}
          theme={theme}
          setTheme={setTheme}
          onOpenMenu={() => setMobileNav(true)}
        />
        <div className="page-content">
          {renderHeading()}
          <ErrorBanner message={error} onDismiss={() => setError('')} />
          {renderView()}
          <PageFooter />
        </div>
      </main>

      {modal?.department ? (
        <DepartmentModal onClose={() => setModal(null)} onSave={saveDepartment} />
      ) : (
        modal && (
          <EmployeeModal
            employee={modal.employee}
            departments={departments}
            users={employeeLogins}
            accountsIssue={accountsIssue}
            onClose={() => setModal(null)}
            onSave={saveEmployee}
          />
        )
      )}
      <Toast message={notice} />
    </div>
  )
}
