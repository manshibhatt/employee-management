export const ROLES = {
  ADMIN: 'ROLE_ADMIN',
  LEAVE_APPROVER: 'ROLE_LEAVE_APPROVER',
  USER: 'ROLE_USER',
}

export const isAdminRole = (role) => role === ROLES.ADMIN
export const isApproverRole = (role) => role === ROLES.ADMIN || role === ROLES.LEAVE_APPROVER
