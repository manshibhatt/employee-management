import { jsonBody, request } from './client'

export const leavesApi = {
  list: (employeeId) => request(employeeId ? `/leaves?employeeId=${employeeId}` : '/leaves'),
  types: () => request('/leaves/types'),
  submit: (leaveRequest) => request('/leaves', jsonBody('POST', leaveRequest)),
  decide: (id, status, note = '') => request(`/leaves/${id}/decision`, jsonBody('PATCH', { status, note })),
}
