import { jsonBody, request } from './client'

export const employeesApi = {
  list: () => request('/employees'),
  mine: () => request('/employees/mine'),
  create: (employee) => request('/employees', jsonBody('POST', employee)),
  update: (id, employee) => request(`/employees/${id}`, jsonBody('PUT', employee)),
  remove: (id) => request(`/employees/${id}`, { method: 'DELETE' }),
  getInfo: (id) => request(`/employees/${id}/info`),
  updateInfo: (id, info) => request(`/employees/${id}/info`, jsonBody('PUT', info)),
}
