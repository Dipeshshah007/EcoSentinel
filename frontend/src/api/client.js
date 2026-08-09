import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 45000, // agent pipeline can take a few seconds (multiple live data calls)
})

export const Locations = {
  list: () => api.get('/locations').then(r => r.data),
  create: (payload) => api.post('/locations', payload).then(r => r.data),
  remove: (id) => api.delete(`/locations/${id}`),
  toggleWatch: (id) => api.patch(`/locations/${id}/toggle-watch`).then(r => r.data),
}

export const Risks = {
  analyze: (locationId) => api.post(`/risks/analyze/${locationId}`).then(r => r.data),
  analyzeAll: () => api.post('/risks/analyze-all').then(r => r.data),
  history: (locationId, limit = 50) => api.get(`/risks/location/${locationId}`, { params: { limit } }).then(r => r.data),
  latest: (locationId) => api.get(`/risks/location/${locationId}/latest`).then(r => r.data),
  summary: () => api.get('/risks/summary').then(r => r.data),
}

export const Alerts = {
  list: (unacknowledgedOnly = false) => api.get('/alerts', { params: { unacknowledged_only: unacknowledgedOnly } }).then(r => r.data),
  acknowledge: (id) => api.patch(`/alerts/${id}/acknowledge`).then(r => r.data),
}

export default api
