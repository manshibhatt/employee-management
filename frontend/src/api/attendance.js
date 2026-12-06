import { request } from './client'

export const attendanceApi = {
  byDate: (date) => request(`/attendance/date/${date}`),
  byEmployee: (employeeId) => request(`/attendance/employee/${employeeId}`),
  checkIn: (employeeId) => request(`/attendance/check-in/${employeeId}`, { method: 'POST' }),
  checkOut: (employeeId) => request(`/attendance/check-out/${employeeId}`, { method: 'PUT' }),
}
