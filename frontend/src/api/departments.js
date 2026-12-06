import { jsonBody, request } from './client'

export const departmentsApi = {
  list: () => request('/departments'),
  create: (name) => request('/departments', jsonBody('POST', { name })),
}
