import { jsonBody, request } from './client'

export const authApi = {
  login: (username, password) => request('/auth/login', jsonBody('POST', { username, password })),
  register: (username, password) => request('/auth/register', jsonBody('POST', { username, password })),
  me: () => request('/auth/me'),
  listUsers: () => request('/auth/users'),
  listEmployeeLogins: () => request('/auth/employee-logins'),
  updateRole: (userId, role) => request(`/auth/users/${userId}/role`, jsonBody('PATCH', { role })),
}
